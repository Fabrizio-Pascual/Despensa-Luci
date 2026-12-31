'use client'

import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { useAuth } from '@/components/auth-provider'
import { createClient } from '@/lib/supabase/client'

const AVISOS: Record<string, string> = {
  preparing: '📦 Estamos preparando tu pedido',
  ready: '🛒 Tu pedido está listo para retirar',
  completed: '✅ Pedido entregado. ¡Gracias por tu compra!',
  cancelled: '✗ Tu pedido fue cancelado',
}

/** Avisa en cualquier pantalla de la tienda cuando cambia el estado de un pedido del cliente. */
export function OrderStatusToasts() {
  const { user } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  // El panel admin y el detalle del pedido ya tienen sus propios avisos
  const silenciar = pathname.startsWith('/admin') || pathname.startsWith('/dashboard/pedidos/')

  useEffect(() => {
    if (!user?.id || silenciar) return
    const supabase = createClient()
    const estados = new Map<string, string>()

    const channel = supabase
      .channel(`mis-pedidos-${user.id}-${Date.now()}`)
      .on('postgres_changes', {
        event: 'UPDATE', schema: 'public', table: 'orders', filter: `user_id=eq.${user.id}`,
      }, (payload: any) => {
        const { id, status } = payload.new
        if (estados.get(id) === status) return // cambió otra cosa, no el estado
        estados.set(id, status)
        if (!AVISOS[status]) return
        toast.info(AVISOS[status], {
          id: `pedido-${id}`,
          description: `Pedido #${id.slice(0, 8)}`,
          duration: 8000,
          action: { label: 'Ver', onClick: () => router.push(`/dashboard/pedidos/${id}`) },
        })
      })
      .subscribe()

    // Estado actual de los pedidos, para no avisar cambios que no son de estado
    supabase.from('orders').select('id, status').eq('user_id', user.id)
      .order('created_at', { ascending: false }).limit(20)
      .then(({ data }: { data: { id: string; status: string }[] | null }) => data?.forEach((o) => { if (!estados.has(o.id)) estados.set(o.id, o.status) }))

    return () => { supabase.removeChannel(channel) }
  }, [user?.id, silenciar, router])

  return null
}
