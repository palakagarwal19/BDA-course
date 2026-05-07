const BASE = '/api'

export async function fetchRecommendations(userId, k = 10) {
  const res = await fetch(`${BASE}/recommend/${encodeURIComponent(userId)}?k=${k}`)
  return res.json()
}

export async function fetchPopular(k = 12) {
  const res = await fetch(`${BASE}/popular?k=${k}`)
  return res.json()
}

export async function fetchSimilar(productId, k = 8) {
  const res = await fetch(`${BASE}/similar/${encodeURIComponent(productId)}?k=${k}`)
  return res.json()
}

export async function fetchSearch(query, k = 20) {
  const res = await fetch(`${BASE}/search?q=${encodeURIComponent(query)}&k=${k}`)
  return res.json()
}

export async function fetchUsers(limit = 50) {
  const res = await fetch(`${BASE}/users?limit=${limit}`)
  return res.json()
}

export async function fetchCategories() {
  const res = await fetch(`${BASE}/categories`)
  return res.json()
}

export async function fetchByCategory(category, k = 20) {
  const res = await fetch(`${BASE}/category/${encodeURIComponent(category)}?k=${k}`)
  return res.json()
}

export async function fetchProduct(productId) {
  const res = await fetch(`${BASE}/product/${encodeURIComponent(productId)}`)
  return res.json()
}
