'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import { DiscountPrice } from '@/components/discount-price'
import Link from 'next/link'
import { flyToCart } from '@/lib/fly-to-cart'
import { LinkPending } from '@/components/link-pending'
import Image from 'next/image'
import { Minus, Plus, ShoppingCart, Package, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useCart } from '@/components/cart-context'
import { FavoriteButton } from '@/components/favorite-button'
import { createClient } from '@/lib/supabase/client'
import type { Product } from '@/lib/types'

function formatPrice(price: number): string {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(price)
}

interface Variant {
  id: string
  name: string
  image_url: string | null
  stock: number
  price_modifier: number
  is_active: boolean
  display_order: number
}

export function ProductCard({ product }: { product: Product }) {
  const { items, addToCart, updateQuantity, removeFromCart } = useCart()
  const [variants, setVariants] = useState<Variant[]>([])
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null)
  const [justAdded, setJustAdded] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const supabase = useMemo(() => createClient(), [])

  // Cargar variantes del producto
  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from('product_variants')
        .select('*')
        .eq('product_id', product.id)
        .eq('is_active', true)
        .order('display_order')
      if (data && data.length > 0) {
        setVariants(data)
        setSelectedVariant(data[0])
      }
    }
    load()
  }, [product.id, supabase])

  const hasVariants = variants.length > 0
  const effectivePrice = product.price + (selectedVariant?.price_modifier || 0)
  const effectiveStock = hasVariants ? (selectedVariant?.stock || 0) : product.stock
  const effectiveImage = (hasVariants && selectedVariant?.image_url) ? selectedVariant.image_url : product.image_url
  const isOutOfStock = effectiveStock <= 0

  // Buscar el item de carrito correspondiente a este producto + variante seleccionada
  const variantId = hasVariants && selectedVariant ? selectedVariant.id : null
  const cartItem = items.find(item =>
    item.product_id === product.id &&
    (item.variant_id || null) === variantId
  )
  const quantity = cartItem?.quantity || 0

  const photoRef = useRef<HTMLAnchorElement>(null)
  const [imgLoaded, setImgLoaded] = useState(false)
  useEffect(() => setImgLoaded(false), [effectiveImage])

  const handleAdd = async () => {
    if (isOutOfStock || isAdding) return
    if (hasVariants && !selectedVariant) return
    flyToCart(photoRef.current)
    setIsAdding(true)
    try {
      await addToCart(product.id, 1, variantId, selectedVariant?.name || null)
      setJustAdded(true)
      setTimeout(() => setJustAdded(false), 400)
    } finally {
      setIsAdding(false)
    }
  }

  const handleIncrement = async () => {
    if (isUpdating || quantity >= effectiveStock) return
    setIsUpdating(true)
    try {
      await updateQuantity(product.id, quantity + 1, variantId)
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDecrement = async () => {
    if (isUpdating) return
    setIsUpdating(true)
    try {
      if (quantity > 1) await updateQuantity(product.id, quantity - 1, variantId)
      else await removeFromCart(product.id, variantId)
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <div data-vt-card className="relative flex flex-col bg-card border border-border rounded-xl p-3 group premium-transition card-hover">
      {/* Imagen */}
      <Link ref={photoRef} data-vt-img={product.id} href={`/producto/${product.id}`} className="relative h-44 rounded-lg overflow-hidden mb-3 bg-muted block">
        <LinkPending />
        {effectiveImage ? (
          <Image
            src={effectiveImage}
            alt={product.name}
            fill
            className={`object-contain p-4 img-zoom blur-up ${imgLoaded ? 'loaded' : ''}`}
            onLoad={() => setImgLoaded(true)}
            sizes="(max-width: 768px) 50vw, 300px"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center">
            <Package className="h-12 w-12 text-muted-foreground/50" />
          </div>
        )}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <Badge variant="destructive">Sin stock</Badge>
          </div>
        )}
      </Link>

      {/* Favorito y aviso de poco stock, sobre la imagen */}
      <div className="absolute top-5 left-5 z-10">
        <FavoriteButton productId={product.id} className="!bg-background/80" />
      </div>
      {!isOutOfStock && effectiveStock <= 5 && (
        <span className="absolute top-5 right-5 z-10 bg-warning text-warning-foreground text-xs px-2 py-0.5 rounded-md font-bold">
          Quedan {effectiveStock}
        </span>
      )}

      <div className="flex flex-1 flex-col px-1">
        {product.category?.name && (
          <span className="text-muted-foreground text-xs">{product.category.name}, {product.unit}</span>
        )}
        <Link href={`/producto/${product.id}`}>
          <h4 className="font-display text-lg font-semibold text-foreground mt-0.5 line-clamp-2 leading-tight hover:text-primary premium-transition">{product.name}</h4>
        </Link>

        {/* Selector de sabores/variantes */}
        {hasVariants && (
          <div className="flex flex-wrap gap-1 mt-2">
            {variants.map(variant => (
              <button
                key={variant.id}
                onClick={() => setSelectedVariant(variant)}
                disabled={variant.stock <= 0}
                className={`text-xs px-2 py-1 rounded-md border premium-transition ${
                  selectedVariant?.id === variant.id
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background text-foreground border-border hover:border-primary'
                } ${variant.stock <= 0 ? 'opacity-40 cursor-not-allowed line-through' : ''}`}
              >
                {variant.name}
              </button>
            ))}
          </div>
        )}

        {/* Precio + acción */}
        <div className="mt-auto pt-3">
          {quantity === 0 ? (
            <div className="flex flex-wrap justify-between items-center gap-2">
              <span className={`font-display text-xl font-extrabold tabular-nums text-foreground ${justAdded ? 'cart-bump' : ''}`}><DiscountPrice price={effectivePrice} /></span>
              <button
                onClick={handleAdd}
                disabled={isOutOfStock || isAdding}
                aria-label={`Agregar ${product.name} al carrito`}
                className="inline-flex h-10 grow sm:grow-0 items-center justify-center gap-2 rounded-md bg-primary px-3.5 text-sm font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 premium-transition"
              >
                {isAdding ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingCart className="h-4 w-4" />}
                Agregar
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <Button variant="outline" size="icon" aria-label="Quitar uno" className="h-10 w-10 rounded-md" onClick={handleDecrement} disabled={isUpdating} loading={isUpdating}>
                <Minus className="h-3 w-3" />
              </Button>
              <span key={quantity} className="font-bold text-base min-w-[2rem] text-center cart-bump">{quantity}</span>
              <Button variant="outline" size="icon" aria-label="Agregar uno" className="h-10 w-10 rounded-md" onClick={handleIncrement} disabled={isUpdating || quantity >= effectiveStock} loading={isUpdating}>
                <Plus className="h-3 w-3" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
