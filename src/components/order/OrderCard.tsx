import { Link } from 'react-router-dom'
import { Package, ChevronRight } from 'lucide-react'
import type { Order } from '@/types'
import { useProductStore } from '@/stores/productStore'
import { formatPrice, formatDate } from '@/utils/formatters'
import { getOrderStatusLabel } from '@/stores/orderStore'
import { getShipmentProgress } from '@/utils/shipment'

interface OrderCardProps {
  order: Order
}

const statusColors: Record<Order['status'], string> = {
  processing: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  shipped: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  in_transit: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  delivered: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
}

export function OrderCard({ order }: OrderCardProps) {
  const getProductById = useProductStore((s) => s.getProductById)
  const progress = getShipmentProgress(order.currentStage)
  const firstItem = order.items[0]
  const firstProduct = firstItem ? getProductById(firstItem.productId) : null

  return (
    <Link
      to={`/tracking/${order.id}`}
      className="group block rounded-xl border border-slate-200 bg-card p-4 transition-all hover:border-brand-300 hover:shadow-md dark:border-slate-700 dark:bg-card-dark dark:hover:border-brand-600"
    >
      <div className="flex items-start gap-4">
        {firstProduct ? (
          <img
            src={firstProduct.images[0]}
            alt=""
            className="h-16 w-16 rounded-lg object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
            <Package className="h-6 w-6 text-slate-400" />
          </div>
        )}

        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {order.id}
              </p>
              <p className="text-xs text-slate-500">{formatDate(order.createdAt)}</p>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[order.status]}`}
            >
              {getOrderStatusLabel(order.status)}
            </span>
          </div>

          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {order.items.length} ürün · {formatPrice(order.total)}
          </p>

          <div className="mt-3">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Kargo durumu</span>
              <span>%{progress}</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
              <div
                className="h-full rounded-full bg-brand-500 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        <ChevronRight className="h-5 w-5 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-500" />
      </div>
    </Link>
  )
}
