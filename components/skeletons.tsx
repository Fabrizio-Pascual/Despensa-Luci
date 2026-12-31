import { Skeleton } from '@/components/ui/skeleton'

/** Misma forma que la tarjeta de producto real, para que nada "salte" al cargar. */
export function ProductCardSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <Skeleton className="h-44 rounded-lg mb-3" />
      <Skeleton className="h-3 w-24 mb-2" />
      <Skeleton className="h-5 w-full mb-1.5" />
      <Skeleton className="h-5 w-2/3 mb-4" />
      <div className="flex items-center justify-between">
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-10 w-24 rounded-md" />
      </div>
    </div>
  )
}

export function ProductGridSkeleton({
  count = 10,
  className = 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6',
}: {
  count?: number
  className?: string
}) {
  return (
    <div className={className} role="status" aria-label="Cargando productos">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  )
}

export function CategoryTileSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <Skeleton className="h-40 md:h-52 rounded-none" />
      <div className="flex items-center justify-between gap-3 p-4">
        <div className="flex-1">
          <Skeleton className="h-5 w-3/4 mb-2" />
          <Skeleton className="h-4 w-1/2" />
        </div>
        <Skeleton className="h-5 w-5 rounded-full" />
      </div>
    </div>
  )
}

export function PageHeaderSkeleton({ subtitle = true }: { subtitle?: boolean }) {
  return (
    <div className="mb-8">
      <Skeleton className="h-4 w-40 mb-6" />
      <Skeleton className="h-10 w-72 max-w-full mb-3" />
      {subtitle && <Skeleton className="h-5 w-96 max-w-full" />}
    </div>
  )
}

export function ListRowsSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3" role="status" aria-label="Cargando">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
          <Skeleton className="h-16 w-16 rounded-lg shrink-0" />
          <div className="flex-1">
            <Skeleton className="h-5 w-1/2 mb-2" />
            <Skeleton className="h-4 w-1/3" />
          </div>
          <Skeleton className="h-8 w-20 rounded-md" />
        </div>
      ))}
    </div>
  )
}
