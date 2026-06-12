import { useState, useMemo, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { Star, ShoppingCart, Zap, Minus, Plus, ThumbsUp, ChevronLeft, Heart, Clock, TrendingUp, TrendingDown } from 'lucide-react'
import { useProductStore } from '@/stores/productStore'
import { useCartStore } from '@/stores/cartStore'
import { useCheckout } from '@/hooks/useCheckout'
import { ProductGrid } from '@/components/product/ProductGrid'
import { AdvertisementBanner } from '@/components/ads/AdvertisementBanner'
import { useAdvertisementStore } from '@/stores/advertisementStore'
import { useUserStore } from '@/stores/userStore'
import { useTaskStore } from '@/stores/taskStore'
import { formatPrice, formatRelativeDate } from '@/utils/formatters'
import { CheckoutModal } from '@/components/order/CheckoutModal'
import type { Product } from '@/types'
import { useEconomyStore } from '@/stores/economyStore'

const rarityLabels: Record<Product['rarity'], string> = {
  common: 'Yaygın',
  uncommon: 'Sıradışı',
  rare: 'Nadir',
  epic: 'Epik',
  legendary: 'Efsanevi',
}

export function ProductDetailsPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const product = useProductStore((s) => id ? s.products.find((p) => p.id === id) : undefined)
  const products = useProductStore((s) => s.products)
  const addItem = useCartStore((s) => s.addItem)
  const { checkout } = useCheckout()
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const favorites = useUserStore((s) => s.favorites)
  const toggleFavorite = useUserStore((s) => s.toggleFavorite)
  const incrementTask = useTaskStore((s) => s.incrementTask)
  const isFavorite = product ? (favorites ? favorites.includes(product.id) : false) : false
  
  const advertisements = useAdvertisementStore((s) => s.advertisements)
  const promoAds = useMemo(
    () => advertisements.filter((ad) => ad.placement === 'promo_section'),
    [advertisements],
  )

  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)

  const economyStore = useEconomyStore()
  const { basePrice, finalPrice, activeEvent } = economyStore.getProductPriceInfo(product)
  const [timeLeft, setTimeLeft] = useState<number>(0)

  useEffect(() => {
    if (!activeEvent) return

    const updateTimer = () => {
      setTimeLeft(useEconomyStore.getState().getTimeRemainingForEvent(activeEvent.id))
    }

    updateTimer()
    const interval = setInterval(updateTimer, 1000)
    return () => clearInterval(interval)
  }, [activeEvent])

  const formatTimeLeft = (ms: number) => {
    if (ms <= 0) return 'Süresi Doldu'
    const hours = Math.floor(ms / (1000 * 60 * 60))
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((ms % (1000 * 60)) / 1000)
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  }

  const related = useMemo(() => {
    if (!id || !product) return []
    return products
      .filter((p) => p.id !== id && p.category === product.category)
      .slice(0, 4)
  }, [id, product, products])

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center">
        <p className="text-lg text-slate-500">Ürün bulunamadı</p>
        <Link to="/store" className="mt-4 inline-block text-brand-500 hover:underline">
          Mağazaya dön
        </Link>
      </div>
    )
  }

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0

  const handleBuyNow = () => {
    setIsCheckoutOpen(true)
  }

  const handleAddToCart = () => {
    addItem(product.id, quantity)
    incrementTask('add_to_cart_3', quantity)
  }


  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <Link
        to="/store"
        className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-brand-500"
      >
        <ChevronLeft className="h-4 w-4" /> Mağazaya dön
      </Link>

      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
            <img
              src={product.images[selectedImage]}
              alt={product.name}
              className="aspect-square w-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedImage(i)}
                  className={`h-16 w-16 overflow-hidden rounded-lg border-2 transition-all ${
                    i === selectedImage
                      ? 'border-brand-500'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="rounded bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-700 dark:bg-brand-900/30 dark:text-brand-400">
              {rarityLabels[product.rarity]}
            </span>
            <span className="text-xs text-slate-500">
              {product.salesCount.toLocaleString('tr-TR')} satış
            </span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {product.name}
          </h1>

          <div className="mt-2 flex items-center gap-2">
            <div className="flex items-center">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < Math.floor(product.rating)
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-slate-200 dark:text-slate-600'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm text-slate-500">
              {product.rating} ({product.reviews.length} yorum)
            </span>
          </div>

          {activeEvent ? (
            <div className="mt-4 space-y-2.5">
              <div className="flex items-baseline gap-3">
                <span className={`text-3xl font-black ${activeEvent.isIncrease ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                  {formatPrice(finalPrice)}
                </span>
                <span className="text-lg text-slate-400 line-through">
                  {formatPrice(basePrice)}
                </span>
                <span className={`rounded-lg px-2.5 py-1 text-xs font-bold flex items-center gap-1 shadow-sm ${
                  activeEvent.isIncrease
                    ? 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400'
                    : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
                }`}>
                  {activeEvent.isIncrease ? (
                    <>
                      <TrendingUp className="h-3.5 w-3.5" />
                      +{activeEvent.modifier}% Kriz Zammı
                    </>
                  ) : (
                    <>
                      <TrendingDown className="h-3.5 w-3.5" />
                      -{activeEvent.modifier}% {activeEvent.name}
                    </>
                  )}
                </span>
              </div>
              
              <div className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border ${
                activeEvent.isIncrease
                  ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/30 dark:bg-red-950/10 dark:text-red-400'
                  : 'border-emerald-250 bg-emerald-50 text-emerald-600 dark:border-emerald-900/30 dark:bg-emerald-950/10 dark:text-emerald-400'
              }`}>
                <Clock className="h-3.5 w-3.5 animate-pulse" />
                <span>
                  {activeEvent.isIncrease ? 'Krizin bitmesine kalan süre: ' : 'Fırsatın bitmesine kalan süre: '}
                  <strong className="font-mono text-sm">{formatTimeLeft(timeLeft)}</strong>
                </span>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-3xl font-bold text-brand-600 dark:text-brand-400">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && (
                <>
                  <span className="text-lg text-slate-400 line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                  <span className="rounded bg-red-100 px-2 py-0.5 text-sm font-bold text-red-600 dark:bg-red-900/30 dark:text-red-400">
                    -%{discount}
                  </span>
                </>
              )}
            </div>
          )}

          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {product.description}
          </p>

          <div className="mt-4 flex items-center gap-4 text-sm">
            <span className="text-slate-500">
              Stok: <strong className="text-slate-800 dark:text-slate-200">{product.stock}</strong>
            </span>
            <div className="flex flex-wrap gap-1">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500 dark:bg-slate-800"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <span className="text-sm text-slate-500">Adet:</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-600"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center font-medium">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-600"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* No error block needed here */}

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={handleAddToCart}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-brand-500 py-3 text-sm font-bold text-brand-600 transition-colors hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-900/20"
            >
              <ShoppingCart className="h-4 w-4" />
              Sepete Ekle
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-500 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-600"
            >
              <Zap className="h-4 w-4" />
              Hemen Al
            </button>
            <button
              type="button"
              onClick={() => toggleFavorite(product.id)}
              className={`flex h-12 w-12 items-center justify-center rounded-xl border-2 transition-all ${
                isFavorite
                  ? 'border-red-500 bg-red-50 text-red-500 dark:bg-red-950/20'
                  : 'border-slate-200 text-slate-400 hover:border-slate-300 hover:text-slate-600 dark:border-slate-700 dark:hover:border-slate-600'
              }`}
              aria-label="Favorilere ekle"
            >
              <Heart className={`h-5 w-5 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {promoAds[0] && (
        <div className="mt-10">
          <AdvertisementBanner ad={promoAds[0]} variant="promo_section" />
        </div>
      )}

      <section className="mt-10">
        <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">
          Müşteri Yorumları
        </h2>
        <div className="space-y-4">
          {product.reviews.map((review) => (
            <div
              key={review.id}
              className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-600 dark:bg-brand-900/30 dark:text-brand-400">
                    {review.author[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                      {review.author}
                    </p>
                    <p className="text-xs text-slate-400">
                      {formatRelativeDate(review.date)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3 w-3 ${
                        i < review.rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-200'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                {review.comment}
              </p>
              <button
                type="button"
                className="mt-2 flex items-center gap-1 text-xs text-slate-400 hover:text-brand-500"
              >
                <ThumbsUp className="h-3 w-3" />
                Faydalı ({review.helpful})
              </button>
            </div>
          ))}
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">
            Benzer Ürünler
          </h2>
          <ProductGrid products={related} columns={4} />
        </section>
      )}

      {product && (
        <CheckoutModal
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          onSuccess={(orderId) => navigate(`/tracking/${orderId}`)}
          items={[{ productId: product.id, quantity }]}
          total={product.price * quantity}
          onCheckoutAction={(couponId) => checkout([{ productId: product.id, quantity }], couponId)}
        />
      )}
    </div>
  )
}
