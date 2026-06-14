/**
 * Unwrap the standard backend envelope:
 *   { success: true, message: '...', data: { <key>: [...] | {...} } }
 *
 * Usage:
 *   unwrap(res, 'categories')  -> res.data.data.categories
 *   unwrap(res)                -> res.data.data  (for single-object responses)
 *
 * Falls back safely so the caller always gets an array or object, never crashes.
 */
export function unwrap(res, key) {
  const data = res?.data?.data ?? res?.data ?? {}
  if (key) {
    // data might be { [key]: [...] } or already the array
    if (Array.isArray(data)) return data
    if (data[key] !== undefined) return data[key]
    return []
  }
  return data
}

/** Unwrap and always return an array */
export function unwrapArray(res, key) {
  const result = unwrap(res, key)
  return Array.isArray(result) ? result : []
}

/** Unwrap pagination alongside the list */
export function unwrapPaged(res, key) {
  const data = res?.data?.data ?? res?.data ?? {}
  const list = Array.isArray(data) ? data : (data[key] ?? [])
  const pagination = data.pagination ?? { page: 1, pages: 1, total: list.length }
  return { list: Array.isArray(list) ? list : [], pagination }
}
