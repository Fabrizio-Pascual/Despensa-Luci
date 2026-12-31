import { ProductGridSkeleton } from '@/components/skeletons'
import { Skeleton } from '@/components/ui/skeleton'

export default function ProductoLoading() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <Skeleton className="h-4 w-64 mb-8" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12" role="status" aria-label="Cargando producto">
        <Skeleton className="h-[320px] md:h-[480px] rounded-xl" />
        <div>
          <Skeleton className="h-4 w-28 mb-4" />
          <Skeleton className="h-10 w-3/4 mb-4" />
          <Skeleton className="h-8 w-40 mb-8" />
          <Skeleton className="h-5 w-full mb-2" />
          <Skeleton className="h-5 w-5/6 mb-2" />
          <Skeleton className="h-5 w-2/3 mb-10" />
          <div className="flex gap-3">
            <Skeleton className="h-12 w-40 rounded-md" />
            <Skeleton className="h-12 w-12 rounded-md" />
          </div>
        </div>
      </div>
      <Skeleton className="h-8 w-56 mt-16 mb-6" />
      <ProductGridSkeleton count={4} className="grid grid-cols-2 md:grid-cols-4 gap-4" />
    </div>
  )
}
