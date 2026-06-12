import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Package } from 'lucide-react'
import { useOrderStore, enrichOrder } from '@/stores/orderStore'
import { OrderCard } from '@/components/order/OrderCard'

export function OrdersPage() {
  const rawOrders = useOrderStore((s) => s.orders)
  const orders = useMemo(() => rawOrders.map(enrichOrder), [rawOrders])

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Siparişlerim
          </h1>
          <p className="text-sm text-slate-500">{orders.length} sipariş</p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="py-16 text-center">
          <Package className="mx-auto mb-4 h-16 w-16 text-slate-300" />
          <h2 className="text-lg font-medium text-slate-500">Henüz sipariş yok</h2>
          <p className="mt-1 text-sm text-slate-400">
            İlk alışverişinizi yapın ve siparişlerinizi buradan takip edin
          </p>
          <Link
            to="/store"
            className="mt-6 inline-block rounded-xl bg-brand-500 px-6 py-3 text-sm font-bold text-white hover:bg-brand-600"
          >
            Alışverişe Başla
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  )
}
