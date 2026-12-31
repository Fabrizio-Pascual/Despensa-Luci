import { PageHeaderSkeleton } from '@/components/skeletons'
import { Skeleton } from '@/components/ui/skeleton'

export default function CombosLoading() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <PageHeaderSkeleton />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" role="status" aria-label="Cargando combos">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-border bg-card p-5">
            <Skeleton className="h-6 w-1/2 mb-4" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-5/6 mb-2" />
            <Skeleton className="h-4 w-2/3 mb-6" />
            <div className="flex items-center justify-between"><Skeleton className="h-7 w-24" /><Skeleton className="h-10 w-36 rounded-md" /></div>
          </div>
        ))}
      </div>
    </div>
  )
}
