import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Recommendations from './pages/Recommendations'
import ProductDetail from './pages/ProductDetail'
import CategoryPage from './pages/CategoryPage'
import SearchPage from './pages/SearchPage'

export default function App() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/recommend" element={<Recommendations />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/category/:name" element={<CategoryPage />} />
          <Route path="/search" element={<SearchPage />} />
        </Routes>
      </main>
      <footer style={{ background: 'var(--mid)', color: '#ccc', textAlign: 'center', padding: '16px', fontSize: '13px' }}>
        Amazon Hybrid Recommendation System — Powered by SVD + TF-IDF
      </footer>
    </div>
  )
}
