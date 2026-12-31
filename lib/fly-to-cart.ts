/** Hace "volar" una copia de la foto del producto hasta el ícono del carrito. Si algo falla, no pasa nada. */
export function flyToCart(from: HTMLElement | null) {
  try {
    if (typeof document === 'undefined' || !from || !('animate' in document.body)) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const objetivo = document.querySelector('a[href="/carrito"]') as HTMLElement | null
    if (!objetivo) return
    const r = from.getBoundingClientRect()
    const t = objetivo.getBoundingClientRect()
    if (!r.width || !t.width) return
    const clon = from.cloneNode(true) as HTMLElement
    clon.removeAttribute('data-vt-img')
    Object.assign(clon.style, {
      position: 'fixed', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`,
      margin: '0', zIndex: '9999', pointerEvents: 'none', borderRadius: '16px', viewTransitionName: 'none',
    })
    document.body.appendChild(clon)
    const dx = t.left + t.width / 2 - (r.left + r.width / 2)
    const dy = t.top + t.height / 2 - (r.top + r.height / 2)
    clon
      .animate(
        [
          { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
          { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 90}px) scale(.5) rotate(-10deg)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${dx}px,${dy}px) scale(.06) rotate(18deg)`, opacity: 0.2 },
        ],
        { duration: 760, easing: 'cubic-bezier(.5,0,.3,1)' },
      )
      .finished.then(() => clon.remove())
      .catch(() => clon.remove())
  } catch {
    /* es un extra visual */
  }
}
