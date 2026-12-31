'use client'

import { Suspense, useEffect, useRef } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

type ConTransicion = Document & {
  startViewTransition?: (cb: () => Promise<void> | void) => { finished: Promise<void> }
}

/**
 * Transiciones de pantalla "de app nativa":
 *  - al tocar un link interno, la pantalla vieja se desvanece con un poco de desenfoque y la nueva entra enfocando;
 *  - si tocás un producto, SU FOTO viaja de la tarjeta a la página del producto (elemento compartido).
 * Usa la API View Transitions del navegador. Si el navegador no la tiene, o el celu tiene activado
 * "reducir movimiento", no hace nada y la navegación es la de siempre.
 */
function Inner() {
  const router = useRouter()
  const pathname = usePathname()
  const search = useSearchParams()
  const routeKey = `${pathname}?${search.toString()}`
  const pendiente = useRef<{ resolver: () => void; id: string | null } | null>(null)

  // Llegó la pantalla nueva: le damos el mismo nombre a la foto y dejamos correr la transición.
  useEffect(() => {
    const p = pendiente.current
    if (!p) return
    pendiente.current = null
    requestAnimationFrame(() => {
      if (p.id) {
        const el = document.querySelector<HTMLElement>(`[data-vt-img="${CSS.escape(p.id)}"]`)
        el?.style.setProperty('view-transition-name', 'vt-img')
      }
      requestAnimationFrame(p.resolver)
    })
  }, [routeKey])

  useEffect(() => {
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    function alTocar(e: MouseEvent) {
      const doc = document as ConTransicion
      if (!doc.startViewTransition || reducir) return
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as HTMLElement | null)?.closest('a')
      if (!a) return
      const href = a.getAttribute('href')
      if (!href || href.startsWith('#') || /^(mailto|tel):/.test(href)) return
      if (a.target === '_blank' || a.hasAttribute('download')) return
      let url: URL
      try {
        url = new URL(href, window.location.href)
      } catch {
        return
      }
      if (url.origin !== window.location.origin) return
      if (url.pathname === window.location.pathname && url.search === window.location.search) return

      e.preventDefault()
      window.dispatchEvent(new Event('nav-start')) // para la barra de carga

      const tarjeta = a.closest('[data-vt-card]') ?? a
      const foto = tarjeta.querySelector<HTMLElement>('[data-vt-img]') ?? (a.matches('[data-vt-img]') ? a : null)
      const id = foto?.getAttribute('data-vt-img') ?? null
      foto?.style.setProperty('view-transition-name', 'vt-img')

      const t = doc.startViewTransition(
        () =>
          new Promise<void>((resolver) => {
            pendiente.current = { resolver, id }
            router.push(url.pathname + url.search + url.hash)
            setTimeout(resolver, 1200) // por si la pantalla nueva tarda: no dejamos la vieja congelada
          }),
      )
      t.finished.finally(() => {
        document.querySelectorAll<HTMLElement>('[data-vt-img]').forEach((x) => x.style.removeProperty('view-transition-name'))
      })
    }
    document.addEventListener('click', alTocar, true)
    return () => document.removeEventListener('click', alTocar, true)
  }, [router])

  return null
}

export function NavTransitions() {
  return (
    <Suspense fallback={null}>
      <Inner />
    </Suspense>
  )
}
