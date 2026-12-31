import { cn } from '@/lib/utils'

/** Logo del cartel: carrito negro con corazón rosa. En modo oscuro el carrito se ve blanco. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn('text-foreground', className)}>
      <circle cx="8" cy="21" r="1" />
      <circle cx="19" cy="21" r="1" />
      <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
      <path d="M13.5 14.6s-3.3-2.05-3.3-4.35a1.8 1.8 0 0 1 3.3-.98 1.8 1.8 0 0 1 3.3.98c0 2.3-3.3 4.35-3.3 4.35z" fill="oklch(0.57 0.215 8)" stroke="none" />
    </svg>
  )
}
