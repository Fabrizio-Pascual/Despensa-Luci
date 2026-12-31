'use client'

import { useSyncExternalStore } from 'react'

/**
 * Cuenta los pedidos de datos que realmente están en curso (fetch del navegador).
 * Como la navegación de Next.js y el cliente de Supabase usan fetch, el indicador
 * de carga refleja la espera REAL de la información, no un click en un botón.
 * No cuenta: precargas de links (prefetch), archivos estáticos ni el modo desarrollo.
 */
let inflight = 0
const listeners = new Set<() => void>()
let installed = false

function emit() {
  listeners.forEach((l) => l())
}

function shouldTrack(input: RequestInfo | URL, init?: RequestInit) {
  try {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    if (/\/_next\/(static|image)|_vercel|vitals|hot-update|__nextjs|\.(png|jpe?g|webp|svg|ico|woff2?)(\?|$)/.test(url)) return false
    const headers = new Headers(init?.headers ?? (typeof Request !== 'undefined' && input instanceof Request ? input.headers : undefined))
    if (headers.get('next-router-prefetch') || headers.get('purpose') === 'prefetch') return false
    return true
  } catch {
    return true
  }
}

export function installNetworkTracker() {
  if (installed || typeof window === 'undefined') return
  installed = true
  const original = window.fetch.bind(window)
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    if (!shouldTrack(input, init)) return original(input, init)
    inflight += 1
    emit()
    return original(input, init).finally(() => {
      inflight = Math.max(0, inflight - 1)
      emit()
    })
  }
}

export function useInflight() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => inflight,
    () => 0,
  )
}
