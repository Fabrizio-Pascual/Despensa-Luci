'use client'

import { useEffect } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

/**
 * Next.js muestra esto automáticamente si algo se rompe al renderizar
 * cualquier página del panel — reemplaza la pantalla en blanco/técnica
 * por algo claro para vos (o tus empleados) con salida directa.
 * Nunca mostramos error.message crudo.
 */
export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('[panel error boundary]', error)
  }, [error])

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-sm text-center">
        <div className="w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-5">
          <AlertTriangle className="h-7 w-7 text-destructive" />
        </div>
        <h1 className="text-xl font-semibold text-foreground mb-2">Algo salió mal</h1>
        <p className="text-sm text-muted-foreground mb-6">
          Tuvimos un problema para cargar esta pantalla. Probá de nuevo — si sigue fallando,
          fijate tu conexión o probá recargar la página completa.
        </p>
        <Button onClick={reset} className="rounded-lg">
          <RefreshCw className="mr-2 h-4 w-4" /> Reintentar
        </Button>
      </div>
    </div>
  )
}
