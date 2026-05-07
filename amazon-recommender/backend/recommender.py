"""
Hybrid Recommendation Engine
Combines SVD (Collaborative Filtering) + TF-IDF (Content-Based)
alpha * SVD_score + (1-alpha) * content_score
"""

import pandas as pd
import numpy as np
from scipy.sparse.linalg import svds
from scipy.sparse import csr_matrix
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity, linear_kernel
import os

DATA_PATH = os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'amazon.csv')


def load_and_clean(path):
    df = pd.read_csv(path)
    df.dropna(subset=['rating_count'], inplace=True)
    df['discounted_price'] = df['discounted_price'].astype(str).str.replace('₹', '', regex=False).str.replace(',', '', regex=False).astype(float)
    df['actual_price'] = df['actual_price'].astype(str).str.replace('₹', '', regex=False).str.replace(',', '', regex=False).astype(float)
    df['discount_percentage'] = df['discount_percentage'].astype(str).str.replace('%', '', regex=False).astype(float) / 100
    df['rating'] = pd.to_numeric(df['rating'], errors='coerce')
    df['rating_count'] = df['rating_count'].astype(str).str.replace(',', '', regex=False).astype(float)
    df.dropna(subset=['rating'], inplace=True)

    # Parse categories
    df['main_category'] = df['category'].str.split('|').str[0]
    df['sub_category'] = df['category'].str.split('|').str[1]

    # Expand multi-user rows (each row may have comma-separated user_ids)
    rows = []
    for _, row in df.iterrows():
        user_ids = str(row['user_id']).split(',')
        for uid in user_ids:
            uid = uid.strip()
            if uid:
                rows.append({'user_id': uid, 'product_id': row['product_id'], 'rating': row['rating']})
    interactions = pd.DataFrame(rows).drop_duplicates(subset=['user_id', 'product_id'])
    return df, interactions


class HybridRecommender:
    def __init__(self):
        self.df = None
        self.interactions = None
        self.product_stats = None
        self.popular_product_ids = None
        self.predicted_pivot = None
        self.tfidf_matrix = None
        self.content_idx = None
        self.content_idx_rev = None
        self.train_interactions = None
        self.all_products = None
        self._ready = False

    def fit(self, data_path=DATA_PATH):
        print("Loading data...")
        self.df, self.interactions = load_and_clean(data_path)

        # Product stats for popularity
        self.product_stats = (
            self.df.groupby('product_id')
            .agg(avg_rating=('rating', 'mean'),
                 review_count=('rating_count', 'mean'),
                 product_name=('product_name', 'first'),
                 img_link=('img_link', 'first'),
                 product_link=('product_link', 'first'),
                 discounted_price=('discounted_price', 'first'),
                 actual_price=('actual_price', 'first'),
                 discount_percentage=('discount_percentage', 'first'),
                 main_category=('main_category', 'first'),
                 about_product=('about_product', 'first'))
            .reset_index()
        )
        C = self.product_stats['avg_rating'].mean()
        m = self.product_stats['review_count'].quantile(0.60)
        self.product_stats['pop_score'] = (
            (self.product_stats['review_count'] / (self.product_stats['review_count'] + m)) * self.product_stats['avg_rating']
            + (m / (self.product_stats['review_count'] + m)) * C
        )
        top_popular = self.product_stats.sort_values('pop_score', ascending=False).reset_index(drop=True)
        self.popular_product_ids = top_popular['product_id'].tolist()

        # Train/test split (leave-one-out)
        user_item = self.interactions[['user_id', 'product_id']].drop_duplicates()
        multi_review_users = user_item.groupby('user_id').filter(lambda x: len(x) >= 2)
        np.random.seed(42)
        test_rows = (multi_review_users
                     .groupby('user_id')
                     .apply(lambda x: x.sample(1))
                     .reset_index(drop=True))
        test_set = set(zip(test_rows['user_id'], test_rows['product_id']))
        self.train_interactions = user_item[
            ~user_item.set_index(['user_id', 'product_id']).index.isin(test_set)
        ].copy()

        self.all_products = self.train_interactions['product_id'].unique()

        # SVD
        print("Training SVD...")
        svd_df = self.interactions[['user_id', 'product_id', 'rating']].dropna().drop_duplicates(
            subset=['user_id', 'product_id'])
        user_item_pivot = svd_df.pivot_table(
            index='user_id', columns='product_id', values='rating', fill_value=0)
        svd_users = list(user_item_pivot.index)
        svd_products = list(user_item_pivot.columns)
        R = user_item_pivot.values.astype(float)
        user_ratings_mean = R.mean(axis=1)
        R_demeaned = R - user_ratings_mean.reshape(-1, 1)
        k = min(50, min(R.shape) - 1)
        U, sigma, Vt = svds(R_demeaned, k=k)
        R_predicted = np.dot(np.dot(U, np.diag(sigma)), Vt) + user_ratings_mean.reshape(-1, 1)
        self.predicted_pivot = pd.DataFrame(R_predicted, index=svd_users, columns=svd_products)
        print(f"SVD done. Shape: {R.shape}")

        # TF-IDF Content
        print("Building TF-IDF...")
        product_content = self.df.drop_duplicates('product_id').copy()
        product_content['content_soup'] = (
            product_content['product_name'].fillna('') + ' '
            + product_content['main_category'].fillna('') + ' '
            + product_content['sub_category'].fillna('') + ' '
            + product_content['about_product'].fillna('')
        )
        tfidf = TfidfVectorizer(stop_words='english', max_features=5000, ngram_range=(1, 2))
        self.tfidf_matrix = tfidf.fit_transform(product_content['content_soup'])
        content_product_ids = product_content['product_id'].tolist()
        self.content_idx = {pid: i for i, pid in enumerate(content_product_ids)}
        self.content_idx_rev = {i: pid for pid, i in self.content_idx.items()}
        print("TF-IDF done.")

        self._ready = True
        print("Recommender ready.")

    def _popularity_recommender(self, user_id, k=10):
        seen = set(self.train_interactions[self.train_interactions['user_id'] == user_id]['product_id'])
        return [pid for pid in self.popular_product_ids if pid not in seen][:k]

    def hybrid_recommend(self, user_id, k=10, alpha=0.6):
        seen_pids = set(self.train_interactions[self.train_interactions['user_id'] == user_id]['product_id'])
        candidates = [p for p in self.all_products if p not in seen_pids]

        if not candidates:
            return self._enrich(self.popular_product_ids[:k])

        # SVD scores
        svd_scores = {}
        if user_id in self.predicted_pivot.index:
            user_svd = self.predicted_pivot.loc[user_id]
            for pid in candidates:
                svd_scores[pid] = float(user_svd[pid]) if pid in user_svd.index else 0.0
        else:
            for pid in candidates:
                svd_scores[pid] = 0.0

        svd_vals = np.array([svd_scores[p] for p in candidates])
        svd_min, svd_max = svd_vals.min(), svd_vals.max()
        svd_norm = (svd_vals - svd_min) / (svd_max - svd_min + 1e-9)

        # Content scores
        seen_idx_list = [self.content_idx[p] for p in seen_pids if p in self.content_idx]
        if seen_idx_list:
            user_profile = np.asarray(self.tfidf_matrix[seen_idx_list].mean(axis=0))
            cand_indices = [self.content_idx[p] for p in candidates if p in self.content_idx]
            if cand_indices:
                cs = linear_kernel(user_profile, self.tfidf_matrix[cand_indices]).flatten()
                content_norm = (cs - cs.min()) / (cs.max() - cs.min() + 1e-9)
            else:
                content_norm = np.zeros(len(candidates))
        else:
            content_norm = np.zeros(len(candidates))

        hybrid_scores = alpha * svd_norm + (1 - alpha) * content_norm
        ranked_idx = np.argsort(hybrid_scores)[::-1]
        top_pids = [candidates[i] for i in ranked_idx[:k]]
        return self._enrich(top_pids)

    def content_recommend(self, product_id, k=10):
        """Recommend similar products based on content (for product detail page)."""
        if product_id not in self.content_idx:
            return self._enrich(self.popular_product_ids[:k])
        idx = self.content_idx[product_id]
        product_vec = self.tfidf_matrix[idx]
        scores = linear_kernel(product_vec, self.tfidf_matrix).flatten()
        scores[idx] = -1  # exclude self
        top_idx = np.argsort(scores)[::-1][:k]
        top_pids = [self.content_idx_rev[i] for i in top_idx if i in self.content_idx_rev]
        return self._enrich(top_pids)

    def get_popular(self, k=10):
        return self._enrich(self.popular_product_ids[:k])

    def search_products(self, query, k=20):
        query_lower = query.lower()
        mask = (
            self.product_stats['product_name'].str.lower().str.contains(query_lower, na=False) |
            self.product_stats['main_category'].str.lower().str.contains(query_lower, na=False)
        )
        results = self.product_stats[mask].head(k)
        return self._enrich(results['product_id'].tolist())

    def get_users(self, limit=50):
        users = self.train_interactions['user_id'].unique()[:limit].tolist()
        return users

    def get_categories(self):
        cats = self.product_stats['main_category'].dropna().unique().tolist()
        return sorted(cats)

    def get_products_by_category(self, category, k=20):
        mask = self.product_stats['main_category'].str.lower() == category.lower()
        pids = self.product_stats[mask].sort_values('pop_score', ascending=False)['product_id'].head(k).tolist()
        return self._enrich(pids)

    def get_product_detail(self, product_id):
        row = self.product_stats[self.product_stats['product_id'] == product_id]
        if row.empty:
            return None
        r = row.iloc[0]
        return {
            'product_id': r['product_id'],
            'product_name': r['product_name'],
            'img_link': self._clean_img_url(r.get('img_link', '')),
            'product_link': r.get('product_link', ''),
            'discounted_price': r.get('discounted_price', 0),
            'actual_price': r.get('actual_price', 0),
            'discount_percentage': round(r.get('discount_percentage', 0) * 100),
            'avg_rating': round(float(r['avg_rating']), 1),
            'review_count': int(r['review_count']),
            'main_category': r.get('main_category', ''),
            'about_product': r.get('about_product', ''),
        }

    def _clean_img_url(self, url):
        """Convert WEBP CDN URLs to direct image URLs."""
        if not url or not isinstance(url, str):
            return ''
        # Convert: /images/W/WEBP_xxxxx/images/I/filename -> /images/I/filename
        if '/W/WEBP_' in url:
            import re
            m = re.search(r'/images/I/(.+)', url)
            if m:
                return f"https://m.media-amazon.com/images/I/{m.group(1)}"
        return url

    def _enrich(self, product_ids):
        results = []
        for pid in product_ids:
            detail = self.get_product_detail(pid)
            if detail:
                results.append(detail)
        return results
