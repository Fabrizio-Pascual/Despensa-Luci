/** Devuelve una ruta interna segura; cualquier destino externo cae en `fallback`. */
export function safePath(value: unknown, fallback = '/'): string {
  if (typeof value !== 'string' || !value.startsWith('/') || value.length > 500) return fallback
  try {
    const base = 'http://interno.invalid'
    const url = new URL(value, base)
    if (url.origin !== base || url.pathname.startsWith('//')) return fallback
    return url.pathname + url.search + url.hash
  } catch {
    return fallback
  }
}

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * Límite de pedidos en memoria. En Vercel cada instancia lleva su propia cuenta,
 * así que frena ráfagas pero no reemplaza un límite global (Firewall o Redis).
 */
const hits = new Map<string, { n: number; until: number }>()
export function rateLimited(key: string, max: number, windowMs = 60_000): boolean {
  const now = Date.now()
  if (hits.size > 5000) for (const [k, v] of hits) if (v.until < now) hits.delete(k)
  const h = hits.get(key)
  if (!h || h.until < now) {
    hits.set(key, { n: 1, until: now + windowMs })
    return false
  }
  return ++h.n > max
}
