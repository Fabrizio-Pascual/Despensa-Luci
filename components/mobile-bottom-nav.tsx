'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Search, LayoutGrid, ShoppingCart, User, Home, MoreVertical, HelpCircle, LayoutDashboard, Heart, Gift, Sun, Moon } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useAuth } from '@/components/auth-provider'
import { useCart } from '@/components/cart-context'
import { ProductSearch } from '@/components/product-search'

/**
 * Barra de navegación fija abajo de la pantalla, solo para celulares
 * (`md:hidden`). Reemplaza al navbar de arriba como forma principal de
 * moverse por el sitio en mobile: buscar, categorías, home, carrito,
 * mi cuenta y más opciones (cómo usar, panel admin).
 */
export function MobileBottomNav() {
  const pathname = usePathname()
  const { user, profile } = useAuth()
  const { itemCount } = useCart()
  const { theme, setTheme } = useTheme()
  const [moreMenuOpen, setMoreMenuOpen] = useState(false)
  const dockRef = useRef<HTMLDivElement>(null)

  // Magnificación tipo dock: cada ítem crece según qué tan cerca está el dedo/mouse
  function magnificar(x: number | null) {
    const cont = dockRef.current
    if (!cont) return
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    Array.from(cont.children).forEach((el) => {
      const hijo = el as HTMLElement
      if (x === null) {
        hijo.style.transition = 'transform .45s cubic-bezier(.34,1.56,.64,1)'
        hijo.style.transform = ''
        return
      }
      const r = hijo.getBoundingClientRect()
      const d = Math.abs(x - (r.left + r.width / 2))
      const s = 1 + 0.4 * Math.exp(-(d * d) / (2 * 52 * 52))
      hijo.style.transition = 'transform .08s linear'
      hijo.style.transform = `translateY(${-(s - 1) * 22}px) scale(${s})`
    })
  }
  const isDark = theme === 'dark'

  const isAdmin = profile?.is_admin || false

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href)

  const itemClass = (active: boolean) =>
    `flex flex-1 h-full flex-col items-center justify-center gap-0.5 premium-transition ${
      active ? 'text-primary nav-active' : 'text-muted-foreground'
    }`

  const labelClass = 'text-[10px] font-medium leading-none'

  const handleMoreMenuClick = (href: string) => {
    setMoreMenuOpen(false)
  }

  return (
    <nav
      className="nav-fade bg-background border-t border-border fixed bottom-0 left-0 right-0 z-50 flex md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div
        ref={dockRef}
        className="flex w-full h-14"
        onPointerDown={(e) => magnificar(e.clientX)}
        onPointerMove={(e) => (e.pressure > 0 || e.pointerType === 'mouse') && magnificar(e.clientX)}
        onPointerUp={() => magnificar(null)}
        onPointerLeave={() => magnificar(null)}
        onPointerCancel={() => magnificar(null)}
      >
        {/* Home */}
        <Link href="/" className={itemClass(isActive('/'))}>
          <Home className="h-5 w-5" />
          <span className={labelClass}>Home</span>
        </Link>

        {/* Buscar */}
        <ProductSearch
          renderTrigger={(onOpen) => (
            <button type="button" onClick={onOpen} className={itemClass(false)}>
              <Search className="h-5 w-5" />
              <span className={labelClass}>Buscar</span>
            </button>
          )}
        />

        {/* Categorías */}
        <Link href="/categorias" className={itemClass(isActive('/categorias'))}>
          <LayoutGrid className="h-5 w-5" />
          <span className={labelClass}>Categorías</span>
        </Link>

        {/* Carrito */}
        <Link href="/carrito" className={`relative ${itemClass(isActive('/carrito'))}`}>
          <span className="relative">
            <ShoppingCart className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -top-1.5 -right-2 h-4 w-4 rounded-full bg-primary text-primary-foreground text-[9px] flex items-center justify-center font-bold">
                {itemCount > 99 ? '99+' : itemCount}
              </span>
            )}
          </span>
          <span className={labelClass}>Carrito</span>
        </Link>

        {/* Mi cuenta */}
        <Link href={user ? '/dashboard' : '/auth/login'} className={itemClass(isActive('/dashboard') || isActive('/auth'))}>
          <User className="h-5 w-5" />
          <span className={labelClass}>Mi cuenta</span>
        </Link>

        {/* Más opciones */}
        <div className="flex flex-1 h-full relative">
          <button
            type="button"
            onClick={() => setMoreMenuOpen(!moreMenuOpen)}
            className={itemClass(false)}
          >
            <MoreVertical className="h-5 w-5" />
            <span className={labelClass}>Más</span>
          </button>

          {/* Dropdown menu */}
          {moreMenuOpen && (
            <div className="absolute bottom-14 right-0 bg-background border border-border rounded-lg shadow-lg overflow-hidden z-50 min-w-48">
              <Link
                href="/favoritos"
                className="flex items-center gap-2 px-4 py-3 hover:bg-muted premium-transition text-sm w-full"
                onClick={() => handleMoreMenuClick('/favoritos')}
              >
                <Heart className="h-4 w-4" />
                <span>Favoritos</span>
              </Link>

              <div className="border-t border-border" />
              <Link
                href="/combos"
                className="flex items-center gap-2 px-4 py-3 hover:bg-muted premium-transition text-sm w-full"
                onClick={() => handleMoreMenuClick('/combos')}
              >
                <Gift className="h-4 w-4" />
                <span>Combos</span>
              </Link>

              <div className="border-t border-border" />
              <button
                type="button"
                onClick={() => { setTheme(isDark ? 'light' : 'dark'); setMoreMenuOpen(false) }}
                className="flex items-center gap-2 px-4 py-3 hover:bg-muted premium-transition text-sm w-full text-left"
              >
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                <span>{isDark ? 'Modo claro' : 'Modo oscuro'}</span>
              </button>

              <div className="border-t border-border" />
              <Link
                href="/como-comprar"
                className="flex items-center gap-2 px-4 py-3 hover:bg-muted premium-transition text-sm w-full"
                onClick={() => handleMoreMenuClick('/como-comprar')}
              >
                <HelpCircle className="h-4 w-4" />
                <span>Cómo usar</span>
              </Link>

              {isAdmin && (
                <>
                  <div className="border-t border-border" />
                  <Link
                    href="/admin"
                    className="flex items-center gap-2 px-4 py-3 hover:bg-muted premium-transition text-sm w-full text-primary font-medium"
                    onClick={() => handleMoreMenuClick('/admin')}
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    <span>Panel Admin</span>
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Cerrar menú al hacer click fuera */}
      {moreMenuOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setMoreMenuOpen(false)}
        />
      )}
    </nav>
  )
}