'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { withVisibleFallback } from '@/lib/supabase/visibility'
import { ProductCarousel } from '@/components/product-carousel'
import type { Product } from '@/lib/types'

interface RecommendationsCarouselProps {
  type: 'recent' | 'trending' | 'popular'
  title: string
  limit?: number
}

export function RecommendationsCarousel({
  type,
  title,
  limit = 12
}: RecommendationsCarouselProps) {
  const supabase = createClient()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadRecommendations()
  }, [type])

  const loadRecommendations = async () => {
    setLoading(true)
    try {
      if (type === 'recent') {
        const { data, error } = await withVisibleFallback((visible) => {
          const q = visible
            ? supabase
                .from('products')
                .select('*, category:categories!inner(name, slug, is_visible)')
                .eq('category.is_visible', true)
            : supabase.from('products').select('*, category:categories(name, slug)')
          return q.eq('is_active', true).gt('stock', 0).order('created_at', { ascending: false }).limit(limit)
        })
        if (error) throw error
        setProducts(data || [])
        return
      }

      // trending / popular salen de una vista que no trae la categoría:
      // pedimos de más y sacamos los de categorías ocultas.
      const orderBy = type === 'trending' ? 'favorite_count' : 'sales_count'
      const { data, error } = await supabase
        .from('top_products_view')
        .select('*')
        .eq('is_active', true)
        .gt('stock', 0)
        .order(orderBy, { ascending: false })
        .limit(limit * 3)
      if (error) throw error

      const { data: hidden } = await supabase.from('categories').select('id').eq('is_visible', false)
      const hiddenIds = new Set((hidden || []).map((c: { id: string }) => c.id))
      setProducts((data || []).filter((p: any) => !hiddenIds.has(p.category_id)).slice(0, limit))
    } catch (error) {
      console.error('Error loading recommendations:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-muted rounded w-1/3 mb-4" />
        <div className="h-64 bg-muted rounded" />
      </div>
    )
  }

  if (!products.length) return null

  return (
    <section className="py-8">
      <h2 className="text-2xl font-bold mb-6">{title}</h2>
      <ProductCarousel products={products} />
    </section>
  )
}