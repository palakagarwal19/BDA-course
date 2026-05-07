import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { fetchByCategory } from '../api'
import ProductGrid from '../components/ProductGrid'

export default function CategoryPage() {
  const { name } = useParams()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetchByCategory(name, 24)
      .then(d => setProducts(d.products || []))
      .finally(() => setLoading(false))
  }, [name])

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px 16px' }}>
      <Link to="/" style={{ color: 'var(--orange)', fontSize: '14px', display: 'inline-block', marginBottom: '16px' }}>
        ← Back to Home
      </Link>
      <h1 style={{ fontSize: '24px', marginBottom: '20px' }}>📂 {decodeURIComponent(name)}</h1>
      <ProductGrid products={products} loading={loading} />
    </div>
  )
}
