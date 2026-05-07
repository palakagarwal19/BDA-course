import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

export default function Navbar() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const handleSearch = (e) => {
    e.preventDefault()
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <nav style={{
      background: 'var(--dark)',
      padding: '10px 20px',
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      flexWrap: 'wrap'
    }}>
      <Link to="/" style={{ color: 'var(--orange)', fontWeight: 'bold', fontSize: '20px', whiteSpace: 'nowrap' }}>
        🛒 AmazonRec
      </Link>

      <form onSubmit={handleSearch} style={{ flex: 1, display: 'flex', minWidth: '200px' }}>
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search products..."
          style={{
            flex: 1,
            padding: '8px 12px',
            border: '2px solid var(--orange)',
            borderRadius: '4px 0 0 4px',
            fontSize: '14px',
            outline: 'none'
          }}
        />
        <button type="submit" style={{
          background: 'var(--orange)',
          padding: '8px 16px',
          borderRadius: '0 4px 4px 0',
          fontWeight: 'bold',
          fontSize: '14px'
        }}>
          🔍
        </button>
      </form>

      <div style={{ display: 'flex', gap: '16px' }}>
        <Link to="/" style={{ color: 'white', fontSize: '14px' }}>Home</Link>
        <Link to="/recommend" style={{ color: 'white', fontSize: '14px' }}>For You</Link>
      </div>
    </nav>
  )
}
