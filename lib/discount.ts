/** Porcentaje vigente ahora (0 si no hay o ya venció). */
export function activeDiscount(percent?: number | null, until?: string | null) {
  if (!percent || !until || new Date(until).getTime() < Date.now()) return 0
  return Number(percent)
}

export function applyDiscount(amount: number, percent?: number | null) {
  return Math.round(amount * (100 - Number(percent || 0))) / 100
}

export function formatDiscountDate(until: string) {
  return new Date(until).toLocaleDateString('es-AR', {
    day: 'numeric', month: 'numeric', timeZone: 'America/Argentina/Cordoba',
  })
}
