import { useParams, Link } from 'react-router-dom'
import { ChevronLeft, Package } from 'lucide-react'
import { useOrderStore } from '@/stores/orderStore'
import { useProductStore } from '@/stores/productStore'
import { ShipmentTimeline } from '@/components/order/ShipmentTimeline'
import { formatPrice, formatDate } from '@/utils/formatters'

export function TrackingPage() {
  const { id } = useParams<{ id: string }>()
  const getOrderById = useOrderStore((s) => s.getOrderById)
  const getProductById = useProductStore((s) => s.getProductById)

  const order = id ? getOrderById(id) : undefined

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <Package className="mx-auto mb-4 h-16 w-16 text-slate-300" />
        <p className="text-lg text-slate-500">Sipariş bulunamadı</p>
        <Link to="/orders" className="mt-4 inline-block text-brand-500 hover:underline">
          Siparişlere dön
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <Link
        to="/orders"
        className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-brand-500"
      >
        <ChevronLeft className="h-4 w-4" /> Siparişlere dön
      </Link>

      <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Kargo Takibi
          </h1>
          <p className="text-sm text-slate-500">
            {order.id} · {formatDate(order.createdAt)}
          </p>
        </div>
      </div>

      <ShipmentTimeline order={order} />

      <div className="mt-6 rounded-xl border border-slate-200 bg-card p-6 dark:border-slate-700 dark:bg-card-dark">
        <h3 className="mb-4 font-semibold text-slate-900 dark:text-white">
          Sipariş Detayları
        </h3>
        <div className="space-y-3">
          {order.items.map((item) => {
            const product = getProductById(item.productId)
            if (!product) return null
            return (
              <div key={item.productId} className="flex items-center gap-3">
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="h-12 w-12 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {product.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.quantity} adet × {formatPrice(item.priceAtPurchase)}
                  </p>
                </div>
                <span className="text-sm font-bold">
                  {formatPrice(item.priceAtPurchase * item.quantity)}
                </span>
              </div>
            )
          })}
        </div>
        <div className="mt-4 flex justify-between border-t border-slate-100 pt-4 dark:border-slate-700">
          <span className="font-medium text-slate-600 dark:text-slate-400">Toplam</span>
          <span className="text-lg font-bold text-brand-600 dark:text-brand-400">
            {formatPrice(order.total)}
          </span>
        </div>
      </div>
    </div>
  )
}
