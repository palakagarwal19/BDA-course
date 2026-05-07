import ProductCard from './ProductCard'

export default function ProductGrid({ products, loading, emptyMsg = 'No products found.' }) {
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '60px', fontSize: '18px', color: 'var(--muted)' }}>
        ⏳ Loading...
      </div>
    )
  }

  if (!products || products.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '60px', color: 'var(--muted)', fontSize: '16px' }}>
        {emptyMsg}
      </div>
    )
  }

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
      gap: '16px'
    }}>
      {products.map(p => (
        <ProductCard key={p.product_id} product={p} />
      ))}
    </div>
  )
}
