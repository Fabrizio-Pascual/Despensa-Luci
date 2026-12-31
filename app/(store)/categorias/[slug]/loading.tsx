import { PageHeaderSkeleton, ProductGridSkeleton } from '@/components/skeletons'
import { Skeleton } from '@/components/ui/skeleton'

export default function CategoriaLoading() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <PageHeaderSkeleton />
      <ProductGridSkeleton count={10} />
    </div>
  )
}
