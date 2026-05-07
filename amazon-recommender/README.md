# Amazon Hybrid Recommendation System

A full-stack web app using **SVD Collaborative Filtering + TF-IDF Content-Based** hybrid model.

## Quick Start

### 1. Backend (Flask)
```bash
cd amazon-recommender/backend
pip install -r requirements.txt
python app.py
```
Runs on http://localhost:5000 — takes ~30s to train on first start.

### 2. Frontend (React + Vite)
```bash
cd amazon-recommender/frontend
npm install
npm run dev
```
Runs on http://localhost:5173

## Features
- **Home** — Popular products + category browser
- **For You** — Personalized hybrid recommendations per user (adjustable SVD/Content weight)
- **Product Detail** — Full product info + content-based similar products
- **Search** — Full-text product search
- **Categories** — Browse by category

## API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/popular` | Top popular products |
| GET | `/api/recommend/:userId` | Hybrid recommendations |
| GET | `/api/similar/:productId` | Content-based similar products |
| GET | `/api/search?q=query` | Search products |
| GET | `/api/categories` | All categories |
| GET | `/api/category/:name` | Products by category |
| GET | `/api/users` | Sample user IDs |
| GET | `/api/product/:id` | Product detail |
