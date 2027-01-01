'use client'

import { useState } from 'react'
import { Minus, Plus, Trash2, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { createClient } from '@/lib/supabase/client'
import { notifyUser } from '@/lib/notify'
import { toast } from 'sonner'
import { applyDiscount } from '@/lib/discount'

function formatPrice(price: number) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(price)
}

interface EditableItem {
  id: string
  product_id: string | null
  quantity: number
  unit_price: number
  product?: { name: string }
  combo_id?: string | null
  combo_name?: string | null
}

interface OrderEditorProps {
  orderId: string
  editNote: string | null
  items: EditableItem[]
  adminId: string | null
  /** Se llama cuando se guarda con éxito, para refrescar el pedido en la pantalla que lo contiene */
  onSaved: (newTotal: number, remainingItems: EditableItem[]) => void
  /** true cuando lo abre el admin desde el panel, no el cliente */
  isAdmin?: boolean
  /** id del cliente, para avisarle cuando el admin modifica el pedido */
  customerId?: string | null
  onCancel?: () => void
  /** descuento con el que se hizo el pedido; se mantiene al editarlo */
  discountPercent?: number
}

export function OrderEditor({ orderId, editNote, items: initialItems, adminId, onSaved, isAdmin, customerId, onCancel, discountPercent }: OrderEditorProps) {
  const [items, setItems] = useState<EditableItem[]>(initialItems)
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  const changeQty = (itemId: string, delta: number) => {
    setItems(prev =>
      prev.map(it => (it.id === itemId ? { ...it, quantity: Math.max(0, it.quantity + delta) } : it))
    )
  }

  const removeItem = (itemId: string) => {
    setItems(prev => prev.map(it => (it.id === itemId ? { ...it, quantity: 0 } : it)))
  }

  const remaining = items.filter(it => it.quantity > 0)
  const newTotal = applyDiscount(remaining.reduce((sum, it) => sum + it.quantity * it.unit_price, 0), discountPercent)

  const save = async () => {
    if (remaining.length === 0) {
      toast.error('No podés dejar el pedido vacío. Si no querés nada de esto, mejor cancelalo.')
      return
    }
    setSaving(true)
    try {
      const toDelete = items.filter(it => it.quantity === 0)
      const toUpdate = remaining.filter(it => {
        const original = initialItems.find(o => o.id === it.id)
        return original && original.quantity !== it.quantity
      })

      for (const it of toDelete) {
        const { error } = await supabase.from('order_items').delete().eq('id', it.id)
        if (error) throw error
      }
      for (const it of toUpdate) {
        const { error } = await supabase
          .from('order_items')
          .update({ quantity: it.quantity, subtotal: it.quantity * it.unit_price })
          .eq('id', it.id)
        if (error) throw error
      }

      const { error: orderError } = await supabase
        .from('orders')
        .update(
          isAdmin
            ? { total: newTotal }
            : { total: newTotal, edit_unlocked: false, edited_by_customer_at: new Date().toISOString() }
        )
        .eq('id', orderId)
      if (orderError) throw orderError

      toast.success(isAdmin ? 'Cambios guardados en el pedido' : 'Guardamos los cambios en tu pedido')

      if (isAdmin && customerId) {
        notifyUser({
          userId: customerId,
          title: '✏️ Modificamos tu pedido',
          body: `Pedido #${orderId.slice(0, 8)} — nuevo total: ${formatPrice(newTotal)}`,
          url: `/dashboard/pedidos/${orderId}`,
        })
      } else if (!isAdmin && adminId) {
        notifyUser({
          userId: adminId,
          title: '✏️ El cliente modificó su pedido',
          body: `Pedido #${orderId.slice(0, 8)} — nuevo total: ${formatPrice(newTotal)}`,
          url: `/admin/pedidos/${orderId}`,
        })
      }

      onSaved(newTotal, remaining)
    } catch (err) {
      toast.error('No se pudo guardar. Probá de nuevo en un momento.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="border-blue-500/40 bg-blue-500/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-blue-700 dark:text-blue-400">
          <Pencil className="h-4 w-4" />
          {isAdmin ? 'Editar pedido' : 'Podés editar tu pedido'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {editNote && (
          <p className="text-sm text-muted-foreground">
            El local avisó que falta: <strong className="text-foreground">{editNote}</strong>. Sacalo o ajustá las cantidades.
          </p>
        )}

        <div className="space-y-3">
          {items.map(it => (
            <div key={it.id} className={`flex items-center justify-between gap-2 ${it.quantity === 0 ? 'opacity-40' : ''}`}>
              <div className="min-w-0">
                <p className="font-medium truncate">{it.combo_id ? `🎁 ${it.combo_name || 'Combo'}` : it.product?.name}</p>
                <p className="text-xs text-muted-foreground">{formatPrice(it.unit_price)} c/u</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => changeQty(it.id, -1)} disabled={it.quantity === 0}>
                  <Minus className="h-3.5 w-3.5" />
                </Button>
                <span className="w-6 text-center font-medium">{it.quantity}</span>
                <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => changeQty(it.id, 1)}>
                  <Plus className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => removeItem(it.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        <Separator />

        <div className="flex justify-between items-center font-semibold">
          <span>Nuevo total</span>
          <span className="text-lg text-primary">{formatPrice(newTotal)}</span>
        </div>

        <div className="flex gap-2">
          {isAdmin && onCancel && (
            <Button variant="outline" className="flex-1" onClick={onCancel} disabled={saving}>Cancelar</Button>
          )}
          <Button className="flex-1" onClick={save} disabled={saving}>
            {saving ? 'Guardando...' : 'Confirmar cambios'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
