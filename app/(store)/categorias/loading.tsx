import { PageHeaderSkeleton, CategoryTileSkeleton } from '@/components/skeletons'
import { Skeleton } from '@/components/ui/skeleton'

export default function CategoriasLoading() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <PageHeaderSkeleton />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6" role="status" aria-label="Cargando categorías">
        {Array.from({ length: 8 }).map((_, i) => <CategoryTileSkeleton key={i} />)}
      </div>
    </div>
  )
}
