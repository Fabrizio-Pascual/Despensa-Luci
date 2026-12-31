import { PageHeaderSkeleton, ListRowsSkeleton } from '@/components/skeletons'
import { Skeleton } from '@/components/ui/skeleton'

export default function CheckoutLoading() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <PageHeaderSkeleton subtitle={false} />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2"><ListRowsSkeleton rows={3} /></div>
        <div className="rounded-xl border border-border bg-card p-5" role="status" aria-label="Cargando resumen">
          <Skeleton className="h-6 w-32 mb-5" />
          <Skeleton className="h-4 w-full mb-3" />
          <Skeleton className="h-4 w-full mb-6" />
          <Skeleton className="h-12 w-full rounded-md" />
        </div>
      </div>
    </div>
  )
}
