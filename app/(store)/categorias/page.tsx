import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CategoryCard } from '@/components/category-card'
import { createClient } from '@/lib/supabase/server'
import type { Category } from '@/lib/types'
import { withVisibleFallback } from '@/lib/supabase/visibility'

export const revalidate = 60

export default async function CategoriasPage() {
  const supabase = await createClient()
  
  const { data: categories } = await withVisibleFallback((visible) => {
    const q = supabase.from('categories').select('*')
    return (visible ? q.eq('is_visible', true) : q).order('display_order', { ascending: true })
  })

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <Button variant="ghost" size="sm" asChild className="mb-4">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver al inicio
          </Link>
        </Button>
        <h1 className="text-3xl font-bold">Todas las categorias</h1>
        <p className="text-muted-foreground mt-1">Explora todos nuestros productos organizados por categoria</p>
      </div>

      <div className="stagger grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {categories?.map((category: Category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </div>
    </div>
  )
}
