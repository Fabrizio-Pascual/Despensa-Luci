/** Porcentaje vigente ahora (0 si no hay o ya venció). */
export function activeDiscount(percent?: number | null, until?: string | null) {
  if (!percent || !until || new Date(until).getTime() < Date.now()) return 0
  return Number(percent)
}

// Los totales con descuento se redondean para abajo a este múltiplo
const REDONDEO = 100

export function applyDiscount(amount: number, percent?: number | null) {
  if (!percent) return amount
  const exacto = Math.round(amount * (100 - Number(percent))) / 100
  return Math.floor(exacto / REDONDEO) * REDONDEO || exacto
}

export function formatDiscountDate(until: string) {
  const fecha = new Date(until)
  const timeZone = 'America/Argentina/Cordoba'
  const dia = fecha.toLocaleDateString('es-AR', { day: 'numeric', month: 'numeric', timeZone })
  const hora = fecha.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone })
  return `${dia} a las ${hora}`
}
