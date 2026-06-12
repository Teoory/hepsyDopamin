import { Link, useNavigate } from 'react-router-dom'
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft } from 'lucide-react'
import { useCartStore } from '@/stores/cartStore'
import { useProductStore } from '@/stores/productStore'
import { useCheckout } from '@/hooks/useCheckout'
import { useUserStore } from '@/stores/userStore'
import { formatPrice, formatCredits } from '@/utils/formatters'
import { useState } from 'react'
import { CheckoutModal } from '@/components/order/CheckoutModal'
import type { CartItem } from '@/types'

export function CartPage() {
  const navigate = useNavigate()
  const { items, updateQuantity, removeItem } = useCartStore()
  const getProductById = useProductStore((s) => s.getProductById)
  const { getCartTotal, checkout } = useCheckout()
  const credits = useUserStore((s) => s.credits)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [checkoutData, setCheckoutData] = useState<{ items: CartItem[]; total: number } | null>(null)

  const total = getCartTotal()

  const handleCheckout = () => {
    setCheckoutData({ items: [...items], total })
    setIsCheckoutOpen(true)
  }

  if (items.length === 0 && !isCheckoutOpen) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <ShoppingBag className="mx-auto mb-4 h-16 w-16 text-slate-300" />
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">
          Sepetiniz boş
        </h1>
        <p className="mt-2 text-slate-500">Alışverişe başlamak için mağazayı ziyaret edin</p>
        <Link
          to="/store"
          className="mt-6 inline-block rounded-xl bg-brand-500 px-6 py-3 text-sm font-bold text-white hover:bg-brand-600"
        >
          Mağazaya Git
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <Link
        to="/store"
        className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-brand-500"
      >
        <ArrowLeft className="h-4 w-4" /> Alışverişe devam et
      </Link>

      <h1 className="mb-6 text-2xl font-bold text-slate-900 dark:text-white">
        Sepetim ({items.length} ürün)
      </h1>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => {
            const product = getProductById(item.productId)
            if (!product) return null
            return (
              <div
                key={item.productId}
                className="flex gap-4 rounded-xl border border-slate-200 bg-card p-4 dark:border-slate-700 dark:bg-card-dark"
              >
                <Link to={`/product/${product.id}`}>
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="h-24 w-24 rounded-lg object-cover"
                  />
                </Link>
                <div className="flex flex-1 flex-col">
                  <Link
                    to={`/product/${product.id}`}
                    className="font-medium text-slate-800 hover:text-brand-500 dark:text-slate-200"
                  >
                    {product.name}
                  </Link>
                  <p className="text-sm font-bold text-brand-600 dark:text-brand-400">
                    {formatPrice(product.price)}
                  </p>
                  <div className="mt-auto flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-600"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-600"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {formatPrice(product.price * item.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="text-red-400 hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="h-fit rounded-xl border border-slate-200 bg-card p-6 dark:border-slate-700 dark:bg-card-dark">
          <h2 className="mb-4 font-bold text-slate-900 dark:text-white">Sipariş Özeti</h2>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-slate-500">
              <span>Ara Toplam</span>
              <span>{formatPrice(total)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Kargo</span>
              <span className="text-green-500">Ücretsiz</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold dark:border-slate-700">
              <span>Toplam</span>
              <span className="text-brand-600 dark:text-brand-400">{formatPrice(total)}</span>
            </div>
          </div>

          <div className="mt-4 rounded-lg bg-amber-50 p-3 dark:bg-amber-900/20">
            <p className="text-xs text-amber-700 dark:text-amber-300">
              Bakiyeniz: <strong>{formatCredits(credits)} kredi</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={handleCheckout}
            disabled={credits < total}
            className="mt-4 w-full rounded-xl bg-brand-500 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {credits < total ? 'Yetersiz Bakiye' : 'Satın Al'}
          </button>
        </div>
      </div>

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => {
          setIsCheckoutOpen(false)
          setCheckoutData(null)
        }}
        onSuccess={(orderId) => navigate(`/tracking/${orderId}`)}
        items={checkoutData?.items ?? []}
        total={checkoutData?.total ?? 0}
        onCheckoutAction={(couponId) => checkout(undefined, couponId)}
      />
    </div>
  )
}
