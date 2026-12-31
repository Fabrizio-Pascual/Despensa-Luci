import Link from 'next/link'
import { LinkPending } from '@/components/link-pending'
import Image from 'next/image'
import { ShoppingBasket, ArrowUpRight } from 'lucide-react'
import type { Category } from '@/lib/types'

// Category icons mapping
const categoryIcons: Record<string, string> = {
  gaseosas: '/images/categories/gaseosas.jpg',
  lacteos: '/images/categories/lacteos.jpg',
  cigarrillos: '/images/categories/cigarrillos.jpg',
  pastas: '/images/categories/pastas.jpg',
  galletas: '/images/categories/galletas.jpg',
  alfajores: '/images/categories/alfajores.jpg',
  fiambres: '/images/categories/fiambres.jpg',
  copetin: '/images/categories/copetin.jpg',
  limpieza: '/images/categories/limpieza.jpg',
  papel: '/images/categories/papel.jpg',
}

interface CategoryCardProps {
  category: Category
}

export function CategoryCard({ category }: CategoryCardProps) {
  const imageUrl = category.image_url || categoryIcons[category.slug]

  return (
    <Link href={`/categorias/${category.slug}`} className="group block">
      <div className="relative overflow-hidden rounded-xl border border-border bg-card card-hover">
        <LinkPending />
        <div className="relative h-40 md:h-52 bg-muted">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={category.name}
              fill
              className="object-cover img-zoom"
              sizes="(max-width: 768px) 50vw, 300px"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center bg-secondary">
              <ShoppingBasket className="h-16 w-16 text-secondary-foreground/50" />
            </div>
          )}
        </div>
        <div className="flex items-center justify-between gap-2 p-4">
          <div className="min-w-0">
            <h3 className="font-display text-lg font-bold text-foreground truncate">{category.name}</h3>
            {category.description && (
              <p className="text-sm text-muted-foreground line-clamp-1">{category.description}</p>
            )}
          </div>
          <ArrowUpRight className="h-5 w-5 shrink-0 text-primary premium-transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>
    </Link>
  )
}
