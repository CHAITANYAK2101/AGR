/**
 * Single-line address from saved billing fields — no fixed phrases like "near …".
 * Omits empty parts.
 */
export function formatBillingAddressLine(addr) {
  if (!addr) return ''
  const parts = [addr.house_no, addr.landmark, addr.city, addr.state, addr.pin_code]
    .map((x) => {
      if (x == null) return null
      const s = String(x).trim()
      return s.length ? s : null
    })
    .filter(Boolean)
  return parts.join(', ')
}
