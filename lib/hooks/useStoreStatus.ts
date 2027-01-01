'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { StoreSettings } from '@/lib/types'
import { activeDiscount } from '@/lib/discount'

const DEFAULT_CLOSED_MESSAGE =
  'En este momento estamos cerrados. Podés dejar tu pedido cargado y lo empezamos a preparar apenas abramos.'

/**
 * Estado en vivo de "¿la tienda está tomando pedidos?".
 *
 * Es una bandera manual que el admin prende/apaga desde el panel
 * (Admin → Configuración), no un cálculo por horario. Se suscribe a
 * cambios en tiempo real para que, si el admin cierra la tienda,
 * todos los que están navegando lo vean sin recargar la página.
 */
export function useStoreStatus() {
  const [isOpen, setIsOpen] = useState(true)
  const [closedMessage, setClosedMessage] = useState<string>(DEFAULT_CLOSED_MESSAGE)
  const [loading, setLoading] = useState(true)
  const [discount, setDiscount] = useState<{ percent: number; until: string | null }>({ percent: 0, until: null })

  useEffect(() => {
    // Nombre único por instancia: si varios componentes (o React Strict Mode) usan el
    // mismo nombre, Supabase devuelve el canal ya suscripto y falla al agregar callbacks.
    const supabase = createClient()
    let mounted = true

    const load = async () => {
      const { data } = await supabase
        .from('store_settings')
        .select('*')
        .eq('id', true)
        .maybeSingle()

      if (!mounted) return
      const settings = data as StoreSettings | null
      setIsOpen(settings?.is_open ?? true)
      if (settings?.closed_message) setClosedMessage(settings.closed_message)
      setDiscount({ percent: Number((data as any)?.discount_percent || 0), until: (data as any)?.discount_until ?? null })
      setLoading(false)
    }

    load()

    const channel = supabase
      .channel(`store-settings-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'store_settings' }, (payload: { new: StoreSettings }) => {
        if (!mounted) return
        const next = payload.new as StoreSettings
        setIsOpen(next.is_open)
        setDiscount({ percent: Number((next as any).discount_percent || 0), until: (next as any).discount_until ?? null })
        if (next.closed_message) setClosedMessage(next.closed_message)
      })
      .subscribe()

    return () => {
      mounted = false
      supabase.removeChannel(channel)
    }
  }, [])

  // Vuelve a dibujar justo cuando vence, para que desaparezca solo
  const [, setVencido] = useState(0)
  useEffect(() => {
    if (!discount.until) return
    const falta = new Date(discount.until).getTime() - Date.now()
    if (falta <= 0 || falta > 2_000_000_000) return
    const timer = setTimeout(() => setVencido(Date.now()), falta + 500)
    return () => clearTimeout(timer)
  }, [discount.until])

  const discountPercent = activeDiscount(discount.percent, discount.until)

  return { isOpen, closedMessage, loading, discountPercent, discountUntil: discount.until }
}
