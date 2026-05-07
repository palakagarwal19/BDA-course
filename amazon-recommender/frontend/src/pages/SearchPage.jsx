import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { fetchSearch } from '../api'
import ProductGrid from '../components/ProductGrid'

export default function SearchPage() {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!query) return
    setLoading(true)
    fetchSearch(query, 24)
      .then(d => setProducts(d.results || []))
      .finally(() => setLoading(false))
  }, [query])

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px 16px' }}>
      <Link to="/" style={{ color: 'var(--orange)', fontSize: '14px', display: 'inline-block', marginBottom: '16px' }}>
        ← Back to Home
      </Link>
      <h1 style={{ fontSize: '22px', marginBottom: '20px' }}>
        🔍 Search results for: <em>"{query}"</em>
        {!loading && <span style={{ fontSize: '14px', color: 'var(--muted)', fontStyle: 'normal', marginLeft: '8px' }}>({products.length} found)</span>}
      </h1>
      <ProductGrid
        products={products}
        loading={loading}
        emptyMsg={`No products found for "${query}".`}
      />
    </div>
  )
}
