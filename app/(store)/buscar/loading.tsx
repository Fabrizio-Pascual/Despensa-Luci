import { ProductGridSkeleton } from '@/components/skeletons'
import { Skeleton } from '@/components/ui/skeleton'

export default function BuscarLoading() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <Skeleton className="h-12 w-full max-w-2xl rounded-md mb-6" />
      <div className="flex gap-2 mb-8 overflow-hidden">
        {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-9 w-24 rounded-md shrink-0" />)}
      </div>
      <ProductGridSkeleton count={8} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4" />
    </div>
  )
}
