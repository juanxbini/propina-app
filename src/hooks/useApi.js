import { useState, useCallback } from 'react'

const BASE_URL = import.meta.env.VITE_N8N_URL

export function useApi() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const request = useCallback(async (path, options = {}) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${BASE_URL}${path}`, {
        headers: { 'Content-Type': 'application/json' },
        ...options,
      })
      if (!res.ok) {
        const msg = await res.text()
        throw new Error(msg || `Error ${res.status}`)
      }
      const text = await res.text()
      return text ? JSON.parse(text) : null
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const getPropinas = useCallback((desde, hasta) =>
    request(`/webhook/propinas?desde=${desde}&hasta=${hasta}`), [request])

  const savePropina = useCallback((data) =>
    request('/webhook/propina', { method: 'POST', body: JSON.stringify(data) }), [request])

  const deletePropina = useCallback((id) =>
    request(`/webhook/propina?id=${id}`, { method: 'DELETE' }), [request])

  const getMetricas = useCallback((desde, hasta) =>
    request(`/webhook/metricas?desde=${desde}&hasta=${hasta}`), [request])

  return { loading, error, getPropinas, savePropina, deletePropina, getMetricas, setError }
}
