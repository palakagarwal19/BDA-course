from flask import Flask, jsonify, request, Response
from flask_cors import CORS
from recommender import HybridRecommender
import requests as req_lib

app = Flask(__name__)
CORS(app)

rec = HybridRecommender()
rec.fit()


@app.route('/api/recommend/<user_id>', methods=['GET'])
def recommend(user_id):
    k = int(request.args.get('k', 10))
    alpha = float(request.args.get('alpha', 0.6))
    results = rec.hybrid_recommend(user_id, k=k, alpha=alpha)
    return jsonify({'user_id': user_id, 'recommendations': results})


@app.route('/api/popular', methods=['GET'])
def popular():
    k = int(request.args.get('k', 10))
    results = rec.get_popular(k=k)
    return jsonify({'recommendations': results})


@app.route('/api/similar/<product_id>', methods=['GET'])
def similar(product_id):
    k = int(request.args.get('k', 10))
    results = rec.content_recommend(product_id, k=k)
    return jsonify({'product_id': product_id, 'similar': results})


@app.route('/api/search', methods=['GET'])
def search():
    query = request.args.get('q', '')
    k = int(request.args.get('k', 20))
    if not query:
        return jsonify({'results': []})
    results = rec.search_products(query, k=k)
    return jsonify({'query': query, 'results': results})


@app.route('/api/users', methods=['GET'])
def users():
    limit = int(request.args.get('limit', 50))
    return jsonify({'users': rec.get_users(limit=limit)})


@app.route('/api/categories', methods=['GET'])
def categories():
    return jsonify({'categories': rec.get_categories()})


@app.route('/api/category/<category>', methods=['GET'])
def by_category(category):
    k = int(request.args.get('k', 20))
    results = rec.get_products_by_category(category, k=k)
    return jsonify({'category': category, 'products': results})


@app.route('/api/product/<product_id>', methods=['GET'])
def product_detail(product_id):
    detail = rec.get_product_detail(product_id)
    if not detail:
        return jsonify({'error': 'Product not found'}), 404
    return jsonify(detail)


@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'ready': rec._ready})


@app.route('/api/img', methods=['GET'])
def proxy_image():
    url = request.args.get('url', '')
    if not url or not url.startswith('https://m.media-amazon.com'):
        return '', 400
    try:
        r = req_lib.get(url, headers={
            'User-Agent': 'Mozilla/5.0',
            'Referer': 'https://www.amazon.in/'
        }, timeout=8)
        return Response(r.content, content_type=r.headers.get('Content-Type', 'image/jpeg'))
    except Exception:
        return '', 502


if __name__ == '__main__':
    app.run(debug=False, port=5000)
