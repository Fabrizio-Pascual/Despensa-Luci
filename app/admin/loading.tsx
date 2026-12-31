import { PageHeaderSkeleton, ListRowsSkeleton } from '@/components/skeletons'
import { Skeleton } from '@/components/ui/skeleton'

export default function AdminLoading() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <PageHeaderSkeleton />
      <ListRowsSkeleton rows={6} />
    </div>
  )
}
