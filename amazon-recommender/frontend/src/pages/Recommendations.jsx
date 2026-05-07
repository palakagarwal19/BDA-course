import { useEffect, useState } from 'react'
import { fetchRecommendations, fetchUsers } from '../api'
import ProductGrid from '../components/ProductGrid'

export default function Recommendations() {
  const [users, setUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState('')
  const [customUser, setCustomUser] = useState('')
  const [alpha, setAlpha] = useState(0.6)
  const [recs, setRecs] = useState([])
  const [loading, setLoading] = useState(false)
  const [fetched, setFetched] = useState(false)

  useEffect(() => {
    fetchUsers(50).then(d => {
      setUsers(d.users || [])
      if (d.users && d.users.length > 0) setSelectedUser(d.users[0])
    })
  }, [])

  const activeUser = customUser.trim() || selectedUser

  const handleFetch = () => {
    if (!activeUser) return
    setLoading(true)
    setFetched(false)
    fetchRecommendations(activeUser, 12, alpha)
      .then(d => {
        setRecs(d.recommendations || [])
        setFetched(true)
      })
      .finally(() => setLoading(false))
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px 16px' }}>
      <h1 style={{ fontSize: '24px', marginBottom: '8px' }}>🎯 Personalized Recommendations</h1>
      <p style={{ color: 'var(--muted)', marginBottom: '24px', fontSize: '14px' }}>
        Hybrid model: <strong>{Math.round(alpha * 100)}% SVD</strong> + <strong>{Math.round((1 - alpha) * 100)}% Content-Based</strong>
      </p>

      <div style={{
        background: 'var(--white)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius)',
        padding: '20px',
        marginBottom: '24px',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '16px',
        alignItems: 'flex-end'
      }}>
        <div style={{ flex: '1', minWidth: '200px' }}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
            Select User
          </label>
          <select
            value={selectedUser}
            onChange={e => { setSelectedUser(e.target.value); setCustomUser('') }}
            style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px', fontSize: '13px' }}
          >
            {users.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>

        <div style={{ flex: '1', minWidth: '200px' }}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
            Or Enter User ID
          </label>
          <input
            value={customUser}
            onChange={e => setCustomUser(e.target.value)}
            placeholder="Custom user ID..."
            style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px', fontSize: '13px' }}
          />
        </div>

        <div style={{ minWidth: '200px' }}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
            SVD Weight (alpha): {alpha}
          </label>
          <input
            type="range" min="0" max="1" step="0.1"
            value={alpha}
            onChange={e => setAlpha(parseFloat(e.target.value))}
            style={{ width: '100%' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--muted)' }}>
            <span>Content Only</span><span>SVD Only</span>
          </div>
        </div>

        <button
          onClick={handleFetch}
          disabled={!activeUser || loading}
          style={{
            background: loading ? '#ccc' : 'var(--orange)',
            color: 'var(--dark)',
            padding: '10px 24px',
            borderRadius: '4px',
            fontWeight: 'bold',
            fontSize: '14px',
            minWidth: '140px'
          }}
        >
          {loading ? 'Loading...' : 'Get Recommendations'}
        </button>
      </div>

      {fetched && (
        <div>
          <h2 style={{ fontSize: '18px', marginBottom: '16px' }}>
            Recommendations for <code style={{ background: '#eee', padding: '2px 6px', borderRadius: '4px', fontSize: '14px' }}>{activeUser}</code>
          </h2>
          <ProductGrid products={recs} loading={loading} emptyMsg="No recommendations found for this user." />
        </div>
      )}

      {!fetched && !loading && (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--muted)' }}>
          Select a user and click "Get Recommendations" to see personalized results.
        </div>
      )}
    </div>
  )
}
