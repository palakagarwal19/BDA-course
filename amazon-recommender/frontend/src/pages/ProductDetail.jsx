import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { fetchProduct, fetchSimilar } from '../api'
import ProductGrid from '../components/ProductGrid'

function Stars({ rating }) {
  const full = Math.floor(rating)
  const half = rating - full >= 0.5
  return (
    <span style={{ color: 'var(--star)', fontSize: '20px' }}>
      {'★'.repeat(full)}{half ? '½' : ''}{'☆'.repeat(5 - full - (half ? 1 : 0))}
      <span style={{ color: 'var(--muted)', marginLeft: '8px', fontSize: '14px' }}>({rating} / 5)</span>
    </span>
  )
}

export default function ProductDetail() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [similar, setSimilar] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([fetchProduct(id), fetchSimilar(id, 8)])
      .then(([prod, sim]) => {
        setProduct(prod.error ? null : prod)
        setSimilar(sim.similar || [])
      })
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div style={{ textAlign: 'center', padding: '80px', fontSize: '18px' }}>⏳ Loading...</div>
  if (!product) return <div style={{ textAlign: 'center', padding: '80px', color: 'red' }}>Product not found.</div>

  const imgSrc = product.img_link && product.img_link.startsWith('http')
    ? `/api/img?url=${encodeURIComponent(product.img_link)}`
    : null

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px 16px' }}>
      <Link to="/" style={{ color: 'var(--orange)', fontSize: '14px', display: 'inline-block', marginBottom: '16px' }}>
        ← Back to Home
      </Link>

      {/* Product Detail */}
      <div style={{
        background: 'var(--white)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius)',
        padding: '24px',
        display: 'flex',
        gap: '32px',
        flexWrap: 'wrap',
        marginBottom: '32px'
      }}>
        <div style={{
          width: '280px',
          minWidth: '200px',
          background: '#f8f8f8',
          borderRadius: 'var(--radius)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
          minHeight: '280px'
        }}>
          {imgSrc
            ? <img
                src={imgSrc}
                alt={product.product_name}
                style={{ maxWidth: '100%', maxHeight: '260px', objectFit: 'contain' }}
                onError={e => { e.currentTarget.style.display = 'none'; e.currentTarget.nextSibling.style.display = 'block' }}
              />
            : null}
          <span style={{ fontSize: '80px', display: imgSrc ? 'none' : 'block' }}>📦</span>
        </div>

        <div style={{ flex: 1, minWidth: '260px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {product.main_category && (
            <span style={{ fontSize: '12px', color: 'var(--muted)', textTransform: 'uppercase' }}>
              {product.main_category}
            </span>
          )}
          <h1 style={{ fontSize: '22px', lineHeight: '1.4' }}>{product.product_name}</h1>

          {product.avg_rating && <Stars rating={product.avg_rating} />}
          {product.review_count && (
            <p style={{ fontSize: '13px', color: 'var(--muted)' }}>
              {product.review_count.toLocaleString()} ratings
            </p>
          )}

          <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap' }}>
            {product.discounted_price > 0 && (
              <span style={{ fontSize: '28px', fontWeight: 'bold', color: '#B12704' }}>
                ₹{product.discounted_price.toLocaleString()}
              </span>
            )}
            {product.actual_price > 0 && product.actual_price !== product.discounted_price && (
              <span style={{ fontSize: '16px', color: 'var(--muted)', textDecoration: 'line-through' }}>
                ₹{product.actual_price.toLocaleString()}
              </span>
            )}
            {product.discount_percentage > 0 && (
              <span style={{
                background: '#007600',
                color: 'white',
                padding: '2px 8px',
                borderRadius: '4px',
                fontSize: '14px',
                fontWeight: '600'
              }}>
                {product.discount_percentage}% off
              </span>
            )}
          </div>

          {product.product_link && (
            <a href={product.product_link} target="_blank" rel="noopener noreferrer">
              <button style={{
                background: 'var(--orange)',
                padding: '12px 24px',
                borderRadius: '24px',
                fontWeight: 'bold',
                fontSize: '15px',
                marginTop: '8px',
                width: 'fit-content'
              }}>
                View on Amazon ↗
              </button>
            </a>
          )}

          {product.about_product && (
            <div style={{ marginTop: '8px' }}>
              <h3 style={{ fontSize: '15px', marginBottom: '6px' }}>About this product</h3>
              <p style={{ fontSize: '13px', color: 'var(--muted)', lineHeight: '1.6' }}>
                {product.about_product.slice(0, 400)}{product.about_product.length > 400 ? '...' : ''}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Similar Products */}
      {similar.length > 0 && (
        <section>
          <h2 style={{ fontSize: '20px', marginBottom: '16px' }}>🔗 Similar Products</h2>
          <ProductGrid products={similar} loading={false} />
        </section>
      )}
    </div>
  )
}
