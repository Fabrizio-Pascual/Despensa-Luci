import Link from 'next/link'
import { SearchX, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function DashboardNotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-sm text-center">
        <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mx-auto mb-5">
          <SearchX className="h-7 w-7 text-muted-foreground" />
        </div>
        <h1 className="text-xl font-semibold text-foreground mb-2">No encontramos esto</h1>
        <p className="text-sm text-muted-foreground mb-6">
          La página que buscás no existe o se movió.
        </p>
        <Button asChild className="rounded-lg">
          <Link href="/"><Home className="mr-2 h-4 w-4" /> Volver al panel</Link>
        </Button>
      </div>
    </div>
  )
}
