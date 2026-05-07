import { Link } from 'react-router-dom'

function Stars({ rating }) {
  const full = Math.floor(rating)
  const half = rating - full >= 0.5
  return (
    <span style={{ color: 'var(--star)', fontSize: '14px' }}>
      {'★'.repeat(full)}{half ? '½' : ''}{'☆'.repeat(5 - full - (half ? 1 : 0))}
      <span style={{ color: 'var(--muted)', marginLeft: '4px', fontSize: '12px' }}>({rating})</span>
    </span>
  )
}

export default function ProductCard({ product }) {
  const {
    product_id,
    product_name,
    img_link,
    discounted_price,
    actual_price,
    discount_percentage,
    avg_rating,
    review_count,
    main_category
  } = product

  const imgSrc = img_link && img_link.startsWith('http')
    ? `/api/img?url=${encodeURIComponent(img_link)}`
    : null

  return (
    <Link to={`/product/${encodeURIComponent(product_id)}`}>
      <div style={{
        background: 'var(--white)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius)',
        overflow: 'hidden',
        transition: 'box-shadow 0.2s',
        cursor: 'pointer',
        height: '100%',
        display: 'flex',
        flexDirection: 'column'
      }}
        onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.15)'}
        onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
      >
        <div style={{
          height: '180px',
          background: '#f8f8f8',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden'
        }}>
          {imgSrc
            ? <img
                src={imgSrc}
                alt={product_name}
                style={{ maxHeight: '160px', maxWidth: '100%', objectFit: 'contain' }}
                onError={e => { e.currentTarget.style.display = 'none'; e.currentTarget.nextSibling.style.display = 'block' }}
              />
            : null}
          <span style={{ fontSize: '48px', color: '#ccc', display: imgSrc ? 'none' : 'block' }}>📦</span>
        </div>

        <div style={{ padding: '12px', flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {main_category && (
            <span style={{ fontSize: '11px', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              {main_category}
            </span>
          )}
          <p style={{
            fontSize: '13px',
            fontWeight: '500',
            lineHeight: '1.4',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            flex: 1
          }}>
            {product_name}
          </p>

          {avg_rating && <Stars rating={avg_rating} />}

          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
            {discounted_price > 0 && (
              <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#B12704' }}>
                ₹{discounted_price.toLocaleString()}
              </span>
            )}
            {actual_price > 0 && actual_price !== discounted_price && (
              <span style={{ fontSize: '12px', color: 'var(--muted)', textDecoration: 'line-through' }}>
                ₹{actual_price.toLocaleString()}
              </span>
            )}
            {discount_percentage > 0 && (
              <span style={{ fontSize: '12px', color: '#007600', fontWeight: '600' }}>
                {discount_percentage}% off
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
