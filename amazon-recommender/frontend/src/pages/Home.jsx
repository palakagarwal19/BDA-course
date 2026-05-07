import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchPopular, fetchCategories } from '../api'
import ProductGrid from '../components/ProductGrid'

export default function Home() {
  const [popular, setPopular] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([fetchPopular(12), fetchCategories()])
      .then(([pop, cats]) => {
        setPopular(pop.recommendations || [])
        setCategories(cats.categories || [])
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, var(--dark) 0%, var(--mid) 100%)',
        color: 'white',
        padding: '48px 24px',
        textAlign: 'center'
      }}>
        <h1 style={{ fontSize: '32px', marginBottom: '12px' }}>
          🛒 Amazon Hybrid Recommender
        </h1>
        <p style={{ color: '#ccc', fontSize: '16px', maxWidth: '600px', margin: '0 auto 24px' }}>
          Personalized product recommendations powered by SVD Collaborative Filtering + TF-IDF Content-Based filtering.
        </p>
        <Link to="/recommend">
          <button style={{
            background: 'var(--orange)',
            color: 'var(--dark)',
            padding: '12px 32px',
            borderRadius: '24px',
            fontWeight: 'bold',
            fontSize: '16px'
          }}>
            Get My Recommendations →
          </button>
        </Link>
      </div>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px 16px' }}>
        {/* Categories */}
        {categories.length > 0 && (
          <section style={{ marginBottom: '32px' }}>
            <h2 style={{ fontSize: '20px', marginBottom: '12px' }}>Browse Categories</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {categories.map(cat => (
                <Link key={cat} to={`/category/${encodeURIComponent(cat)}`}>
                  <span style={{
                    background: 'var(--white)',
                    border: '1px solid var(--border)',
                    borderRadius: '20px',
                    padding: '6px 14px',
                    fontSize: '13px',
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--orange)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'var(--white)'}
                  >
                    {cat}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Popular */}
        <section>
          <h2 style={{ fontSize: '20px', marginBottom: '16px' }}>🔥 Most Popular Products</h2>
          <ProductGrid products={popular} loading={loading} />
        </section>
      </div>
    </div>
  )
}
