'use client'

import { Tag } from 'lucide-react'
import { useStoreStatus } from '@/lib/hooks/useStoreStatus'
import { formatDiscountDate } from '@/lib/discount'

export function DiscountBanner() {
  const { discountPercent, discountUntil } = useStoreStatus()

  if (!discountPercent || !discountUntil) return null

  return (
    <div className="w-full bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-2 flex items-center justify-center gap-2 text-sm font-semibold text-center">
        <Tag className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{discountPercent}% de descuento en tu compra online hasta el {formatDiscountDate(discountUntil)}</span>
      </div>
    </div>
  )
}
