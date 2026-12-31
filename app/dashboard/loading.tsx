import { PageHeaderSkeleton, ListRowsSkeleton } from '@/components/skeletons'
import { Skeleton } from '@/components/ui/skeleton'

export default function DashboardLoading() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <PageHeaderSkeleton />
      <div className="flex gap-2 mb-6 overflow-hidden">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-28 rounded-md shrink-0" />)}
      </div>
      <ListRowsSkeleton rows={4} />
    </div>
  )
}
