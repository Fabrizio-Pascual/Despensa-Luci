import { Skeleton } from '@/components/ui/skeleton'

/**
 * Se muestra mientras la página principal espera los datos del server
 * (clientes, proveedores, usuarios, resumen — todos se piden en
 * paralelo antes de renderizar el Dashboard). Respeta la forma real:
 * header + 4 pestañas + lista de tarjetas, para que no "salte" el
 * layout cuando el contenido real reemplaza al skeleton.
 */
export default function DashboardLoading() {
  return (
    <div className="min-h-screen px-4 py-6 md:px-8 md:py-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-xl" />
          <Skeleton className="h-6 w-40" />
        </div>
        <Skeleton className="h-9 w-24 rounded-lg" />
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-4 gap-2 mb-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-10 rounded-lg" />
        ))}
      </div>

      {/* Lista de tarjetas */}
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 rounded-xl border border-border/40 p-4">
            <Skeleton className="h-10 w-10 rounded-full shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
            <Skeleton className="h-8 w-16 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  )
}
