'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Search, Filter, ArrowUpDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ProductCard } from '@/components/product-card'
import { Skeleton } from '@/components/ui/skeleton'
import { Breadcrumbs } from '@/components/breadcrumbs'
import { createClient } from '@/lib/supabase/client'
import { withVisibleFallback } from '@/lib/supabase/visibility'
import type { Product } from '@/lib/types'

type SortOption = 'newest' | 'popular' | 'price-asc' | 'price-desc' | 'rating'

export default function SearchPage() {
  const searchParams = useSearchParams()
  const query = searchParams.get('q') || ''
  const supabase = createClient()

  const [results, setResults] = useState<Product[]>([])
  const [loading, setLoading] = useState(!!query)
  const [sort, setSort] = useState<SortOption>('newest')
  const [searchInput, setSearchInput] = useState(query)
  const [showFilters, setShowFilters] = useState(false)
  // Por defecto NO se filtra nada: antes el precio máximo era $1000 y "solo en stock"
  // venía tildado, así que productos como el aceite quedaban afuera sin avisar.
  const [filters, setFilters] = useState<{ minPrice: number | ''; maxPrice: number | ''; inStock: boolean }>({
    minPrice: '',
    maxPrice: '',
    inStock: false,
  })

  useEffect(() => {
    performSearch()
  }, [query, sort, filters])

  const performSearch = async () => {
    setLoading(true)
    try {
      // Quitamos caracteres que rompen la sintaxis del filtro .or()
      const safe = query ? query.replace(/[%,()*\\]/g, ' ').trim() : ''

      const { data, error } = await withVisibleFallback((visible) => {
        let qb = visible
          ? supabase
              .from('products')
              .select('*, category:categories!inner(name, slug, is_visible)')
              .eq('category.is_visible', true)
          : supabase.from('products').select('*, category:categories(name, slug)')
        qb = qb.eq('is_active', true)

        // Filtrar por texto
        if (safe) {
          qb = qb.or(`name.ilike.%${safe}%,description.ilike.%${safe}%`)
        }

        // Filtro de stock (solo si el usuario lo tilda)
        if (filters.inStock) {
          qb = qb.gt('stock', 0)
        }
        return qb
      })
      if (error) console.error('Search error:', error.message)

      // El precio se filtra acá, en el cliente

      // Filtrar y ordenar en cliente
      let filtered: Product[] = (data as Product[]) || []

      // Precio
      const min = filters.minPrice === '' ? 0 : filters.minPrice
      const max = filters.maxPrice === '' ? Infinity : filters.maxPrice
      filtered = filtered.filter((p: Product) => p.price >= min && p.price <= max)

      // Ordenamiento
      if (sort === 'price-asc') {
        filtered.sort((a: Product, b: Product) => a.price - b.price)
      } else if (sort === 'price-desc') {
        filtered.sort((a: Product, b: Product) => b.price - a.price)
      } else if (sort === 'newest') {
        filtered.sort((a: Product, b: Product) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      }

      setResults(filtered)
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setLoading(false)
    }
  }

  const hasActiveFilters = filters.minPrice !== '' || filters.maxPrice !== '' || filters.inStock
  const clearFilters = () => setFilters({ minPrice: '', maxPrice: '', inStock: false })

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (searchInput) params.set('q', searchInput)
    window.history.replaceState({}, '', `/buscar?${params.toString()}`)
    setSearchInput(searchInput)
  }

  return (
    <div className="pb-20 md:pb-8">
      {/* Breadcrumbs */}
      <div className="container mx-auto px-4 pt-6">
        <Breadcrumbs
          items={[
            { label: 'Búsqueda', href: '/buscar', current: true }
          ]}
        />
      </div>

      {/* Header */}
      <section className="container mx-auto px-4 mb-8">
        <h1 className="text-3xl font-bold mb-6">Buscar Productos</h1>

        {/* Search Form */}
        <form onSubmit={handleSearch} className="flex gap-2 mb-6">
          <Input
            type="text"
            placeholder="¿Qué buscas?"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="flex-1 h-11"
          />
          <Button type="submit" size="lg" className="gap-2">
            <Search className="h-4 w-4" />
            Buscar
          </Button>
        </form>

        {/* Resultados Info */}
        {query && (
          <p className="text-muted-foreground mb-4">
            {loading ? 'Buscando...' : `${results.length} resultado${results.length !== 1 ? 's' : ''} para "${query}"`}
          </p>
        )}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-full border border-primary/40 bg-primary/10 text-primary hover:bg-primary/20 premium-transition mb-4"
          >
            Hay filtros activos · Quitar filtros ✕
          </button>
        )}
      </section>

      {/* Filtros y Resultados */}
      <section className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filtros (Desktop) */}
          <div className="hidden lg:block w-64">
            <div className="glass rounded-lg p-4 border border-border space-y-4">
              <h3 className="font-semibold flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Filtros
              </h3>

              {/* Precio */}
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Rango de Precio
                </label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    min="0"
                    placeholder="Mín"
                    value={filters.minPrice}
                    onChange={(e) =>
                      setFilters({ ...filters, minPrice: e.target.value === '' ? '' : Number(e.target.value) })
                    }
                    className="h-9 text-sm"
                  />
                  <Input
                    type="number"
                    min="0"
                    placeholder="Máx"
                    value={filters.maxPrice}
                    onChange={(e) =>
                      setFilters({ ...filters, maxPrice: e.target.value === '' ? '' : Number(e.target.value) })
                    }
                    className="h-9 text-sm"
                  />
                </div>
              </div>

              {/* Stock */}
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.inStock}
                  onChange={(e) =>
                    setFilters({ ...filters, inStock: e.target.checked })
                  }
                  className="rounded"
                />
                <span className="text-sm">Solo en Stock</span>
              </label>
            </div>
          </div>

          {/* Resultados */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden gap-2"
                >
                  <Filter className="h-4 w-4" />
                  Filtros
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Ordenar:</span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortOption)}
                  className="px-3 py-1 rounded border border-border bg-background text-sm"
                >
                  <option value="newest">Más Nuevos</option>
                  <option value="price-asc">Menor Precio</option>
                  <option value="price-desc">Mayor Precio</option>
                </select>
              </div>
            </div>

            {/* Mobile Filters */}
            {showFilters && (
              <div className="lg:hidden glass rounded-lg p-4 border border-border mb-6 space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Rango de Precio
                  </label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      min="0"
                      placeholder="Mín"
                      value={filters.minPrice}
                      onChange={(e) =>
                        setFilters({ ...filters, minPrice: e.target.value === '' ? '' : Number(e.target.value) })
                      }
                      className="h-9 text-sm"
                    />
                    <Input
                      type="number"
                      min="0"
                      placeholder="Máx"
                      value={filters.maxPrice}
                      onChange={(e) =>
                        setFilters({ ...filters, maxPrice: e.target.value === '' ? '' : Number(e.target.value) })
                      }
                      className="h-9 text-sm"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.inStock}
                    onChange={(e) =>
                      setFilters({ ...filters, inStock: e.target.checked })
                    }
                    className="rounded"
                  />
                  <span className="text-sm">Solo en Stock</span>
                </label>
              </div>
            )}

            {/* Grid */}
            {loading ? (
              <div className="stagger grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="rounded-[24px] border border-border/40 p-4">
                    <Skeleton className="h-48 rounded-2xl mb-4" />
                    <Skeleton className="h-3 w-16 mb-2" />
                    <Skeleton className="h-4 w-full mb-1" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                ))}
              </div>
            ) : results.length === 0 ? (
              <div className="glass rounded-lg border border-border p-12 text-center">
                <Search className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
                <h2 className="text-xl font-semibold mb-2">Sin resultados</h2>
                <p className="text-muted-foreground mb-6">
                  {hasActiveFilters
                    ? 'Los filtros de precio o stock pueden estar ocultando productos. Probá quitándolos.'
                    : 'No encontramos productos que coincidan con tu búsqueda'}
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  {hasActiveFilters && <Button onClick={clearFilters}>Quitar filtros</Button>}
                  <Button asChild variant="outline">
                    <Link href="/categorias">Ver Todas las Categorías</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="stagger grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {results.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}