'use client'

import { useEffect, useState } from 'react'
import { Tag } from 'lucide-react'
import { useStoreStatus } from '@/lib/hooks/useStoreStatus'

function tiempoRestante(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000))
  const dias = Math.floor(s / 86400)
  const horas = Math.floor((s % 86400) / 3600)
  const min = Math.floor((s % 3600) / 60)
  const seg = String(s % 60).padStart(2, '0')
  if (dias > 0) return `${dias} ${dias === 1 ? 'día' : 'días'} ${horas} h ${min} min ${seg} s`
  if (horas > 0) return `${horas} h ${min} min ${seg} s`
  return `${min} min ${seg} s`
}

export function DiscountBanner() {
  const { discountPercent, discountUntil } = useStoreStatus()
  const [ahora, setAhora] = useState(() => Date.now())

  useEffect(() => {
    if (!discountPercent) return
    const timer = setInterval(() => setAhora(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [discountPercent])

  if (!discountPercent || !discountUntil) return null

  return (
    <div className="w-full bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-2 flex items-center justify-center gap-2 text-sm font-semibold text-center">
        <Tag className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{discountPercent}% de descuento en tu compra online · termina en{' '}
          <span className="tabular-nums whitespace-nowrap">{tiempoRestante(new Date(discountUntil).getTime() - ahora)}</span>
        </span>
      </div>
    </div>
  )
}
