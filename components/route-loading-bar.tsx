'use client'

import { Suspense, useEffect, useRef, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { Store } from 'lucide-react'
import { installNetworkTracker, useInflight } from '@/components/network-activity'

// Se instala una sola vez, apenas carga la app en el navegador.
installNetworkTracker()

/**
 * Indicador de carga atado a la espera REAL de datos:
 *  - "ocupado" = hay un pedido de datos en curso (fetch) o se está navegando a otra pantalla;
 *  - barra fina arriba mientras esté ocupado (con una pequeña demora para que no parpadee);
 *  - si la espera pasa de ~0,7 s, aparece el cartel "Cargando…";
 *  - mientras SE NAVEGA a otra pantalla, la app queda bloqueada (no se puede seguir tocando
 *    y navegar a otro lado); en pedidos de fondo (buscar, favoritos…) no se bloquea nada;
 *  - se libera sola cuando llega la información (cambia la ruta/parámetros y no quedan pedidos),
 *    y por seguridad a los 20 s.
 */
function Bar() {
  const pathname = usePathname()
  const search = useSearchParams()
  const routeKey = `${pathname}?${search.toString()}`
  const inflight = useInflight()

  const [navigating, setNavigating] = useState(false)
  const [showBar, setShowBar] = useState(false)
  const [slow, setSlow] = useState(false)
  const [progress, setProgress] = useState(0)
  const safety = useRef<ReturnType<typeof setTimeout> | null>(null)

  const busy = navigating || inflight > 0

  // Navegación: arranca al tocar un link interno (o con la transición animada) y termina cuando cambia la ruta.
  useEffect(() => {
    function startNavigating() {
      setNavigating(true)
      if (safety.current) clearTimeout(safety.current)
      safety.current = setTimeout(() => setNavigating(false), 20000)
    }
    function isInternalNavigableLink(el: HTMLAnchorElement) {
      const href = el.getAttribute('href')
      if (!href) return false
      if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return false
      if (el.target === '_blank' || el.hasAttribute('download')) return false
      try {
        const url = new URL(href, window.location.href)
        if (url.origin !== window.location.origin) return false
        if (url.pathname === window.location.pathname && url.search === window.location.search) return false
        return true
      } catch {
        return false
      }
    }
    function handleClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0) return
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const anchor = (e.target as HTMLElement)?.closest('a')
      if (!anchor || !isInternalNavigableLink(anchor)) return
      startNavigating()
    }
    document.addEventListener('click', handleClick)
    window.addEventListener('nav-start', startNavigating)
    return () => {
      document.removeEventListener('click', handleClick)
      window.removeEventListener('nav-start', startNavigating)
    }
  }, [])

  // Llegó la pantalla nueva: se termina la navegación.
  useEffect(() => {
    setNavigating(false)
    if (safety.current) clearTimeout(safety.current)
  }, [routeKey])

  // Barra de progreso y cartel según cuánto dura la espera real.
  useEffect(() => {
    if (!busy) {
      setProgress((p) => (p > 0 ? 100 : 0))
      const t = setTimeout(() => {
        setShowBar(false)
        setSlow(false)
        setProgress(0)
      }, 280)
      return () => clearTimeout(t)
    }
    const timers: ReturnType<typeof setTimeout>[] = []
    let interval: ReturnType<typeof setInterval> | null = null
    timers.push(
      setTimeout(() => {
        setShowBar(true)
        setProgress(10)
        interval = setInterval(() => setProgress((p) => p + (90 - p) * 0.07), 180)
      }, navigating ? 0 : 120),
    )
    timers.push(setTimeout(() => setSlow(true), 700))
    return () => {
      timers.forEach(clearTimeout)
      if (interval) clearInterval(interval)
    }
  }, [busy, navigating])

  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[210] h-[3px]">
        <div
          className="h-full bg-primary shadow-[0_0_12px_var(--primary)] transition-[width,opacity] duration-200 ease-out"
          style={{ width: `${progress}%`, opacity: showBar ? 1 : 0 }}
        />
      </div>

      {/* Mientras se navega: capa que impide seguir tocando; es transparente los primeros 0,7 s */}
      {navigating && (
        <div
          role="status"
          aria-label="Cargando"
          aria-busy="true"
          className={`fixed inset-0 z-[200] cursor-progress ${slow ? 'fade-in-fast bg-background/50 backdrop-blur-[2px]' : ''}`}
        >
          {slow && (
            <div className="absolute left-1/2 top-24 flex -translate-x-1/2 items-center gap-3 rounded-full border border-border bg-card px-5 py-3 shadow-xl">
              <span className="relative flex h-8 w-8 items-center justify-center">
                <span className="absolute inset-0 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
                <Store className="h-4 w-4 text-primary" />
              </span>
              <span className="text-sm font-semibold text-foreground">Cargando…</span>
            </div>
          )}
        </div>
      )}

      {/* Pedidos de datos de fondo que tardan: solo aviso, sin bloquear */}
      {!navigating && inflight > 0 && slow && (
        <div role="status" aria-label="Cargando" className="fade-in-fast pointer-events-none fixed left-1/2 top-4 z-[200] flex -translate-x-1/2 items-center gap-2 rounded-full border border-border bg-card px-4 py-2 shadow-lg">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
          <span className="text-xs font-semibold text-foreground">Cargando…</span>
        </div>
      )}
    </>
  )
}

export function RouteLoadingBar() {
  return (
    <Suspense fallback={null}>
      <Bar />
    </Suspense>
  )
}
