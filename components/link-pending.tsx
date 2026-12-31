'use client'

import { useLinkStatus } from 'next/link'
import { Loader2 } from 'lucide-react'

/**
 * Se pone DENTRO de un <Link>: mientras ese link está navegando, muestra un
 * velo con rueda de carga sobre la tarjeta tocada (categoría, producto…).
 * El contenedor del Link tiene que ser position: relative.
 */
export function LinkPending() {
  const { pending } = useLinkStatus()
  if (!pending) return null
  return (
    <span aria-hidden className="fade-in-fast pointer-events-none absolute inset-0 z-20 grid place-items-center rounded-[inherit] bg-background/60 backdrop-blur-[1px]">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </span>
  )
}
