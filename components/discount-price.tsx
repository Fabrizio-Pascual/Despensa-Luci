'use client'

import { createContext, useContext, ReactNode } from 'react'
import { useStoreStatus } from '@/lib/hooks/useStoreStatus'

const DiscountContext = createContext(0)

// Una sola consulta del descuento para todos los precios de la tienda
export function DiscountProvider({ children }: { children: ReactNode }) {
  const { discountPercent } = useStoreStatus()
  return <DiscountContext.Provider value={discountPercent}>{children}</DiscountContext.Provider>
}

const format = (n: number) =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(n)

export function DiscountPrice({ price }: { price: number }) {
  const percent = useContext(DiscountContext)
  if (!percent) return <>{format(price)}</>

  return (
    <>
      {format(Math.round(price * (100 - percent)) / 100)}{' '}
      <span className="text-xs font-medium text-muted-foreground line-through whitespace-nowrap">{format(price)}</span>{' '}
      <span className="rounded bg-primary px-1 py-0.5 text-[10px] font-bold text-primary-foreground whitespace-nowrap">-{percent}%</span>
    </>
  )
}
