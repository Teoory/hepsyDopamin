import { Link, useNavigate } from 'react-router-dom'
import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react'
import { useCartStore } from '@/stores/cartStore'
import { useProductStore } from '@/stores/productStore'
import { useCheckout } from '@/hooks/useCheckout'
import { formatPrice } from '@/utils/formatters'

export function CartDrawer() {
  const navigate = useNavigate()
  const { isOpen, closeCart, items, updateQuantity, removeItem } = useCartStore()
  const getProductById = useProductStore((s) => s.getProductById)
  const { getCartTotal } = useCheckout()

  if (!isOpen) return null

  const total = getCartTotal()

  const handleCheckout = () => {
    closeCart()
    navigate('/cart')
  }

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
        onClick={closeCart}
        aria-hidden
      />
      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-white shadow-2xl dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4 dark:border-slate-700">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Sepetim ({items.length})
          </h2>
          <button
            type="button"
            onClick={closeCart}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <ShoppingBag className="mb-3 h-12 w-12" />
              <p className="font-medium">Sepetiniz boş</p>
              <Link
                to="/store"
                onClick={closeCart}
                className="mt-3 text-sm text-brand-500 hover:underline"
              >
                Alışverişe başla
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => {
                const product = getProductById(item.productId)
                if (!product) return null
                return (
                  <div
                    key={item.productId}
                    className="flex gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-700"
                  >
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="h-16 w-16 rounded-lg object-cover"
                    />
                    <div className="flex flex-1 flex-col">
                      <p className="line-clamp-1 text-sm font-medium text-slate-800 dark:text-slate-200">
                        {product.name}
                      </p>
                      <p className="text-sm font-bold text-brand-600 dark:text-brand-400">
                        {formatPrice(product.price)}
                      </p>
                      <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity - 1)
                            }
                            className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 dark:border-slate-600"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center text-sm font-medium">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity + 1)
                            }
                            className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 dark:border-slate-600"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId)}
                          className="text-red-400 hover:text-red-500"
                          aria-label="Kaldır"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-slate-200 p-4 dark:border-slate-700">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-slate-500">Toplam</span>
              <span className="text-xl font-bold text-slate-900 dark:text-white">
                {formatPrice(total)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              className="w-full rounded-xl bg-brand-500 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-600"
            >
              Satın Al
            </button>
            <Link
              to="/cart"
              onClick={closeCart}
              className="mt-2 block text-center text-sm text-brand-500 hover:underline"
            >
              Sepete git
            </Link>
          </div>
        )}
      </div>
    </>
  )
}
