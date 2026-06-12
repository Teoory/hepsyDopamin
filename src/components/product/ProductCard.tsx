import { Link } from 'react-router-dom'
import { Star, ShoppingCart, Heart, TrendingUp, TrendingDown } from 'lucide-react'
import type { Product } from '@/types'
import { formatPrice } from '@/utils/formatters'
import { useCartStore } from '@/stores/cartStore'
import { useUserStore } from '@/stores/userStore'
import { useTaskStore } from '@/stores/taskStore'
import { useEconomyStore } from '@/stores/economyStore'

const rarityColors: Record<Product['rarity'], string> = {
  common: 'bg-slate-500',
  uncommon: 'bg-green-500',
  rare: 'bg-blue-500',
  epic: 'bg-purple-500',
  legendary: 'bg-amber-500',
}

const rarityLabels: Record<Product['rarity'], string> = {
  common: 'Yaygın',
  uncommon: 'Sıradışı',
  rare: 'Nadir',
  epic: 'Epik',
  legendary: 'Efsanevi',
}

interface ProductCardProps {
  product: Product
  showAddToCart?: boolean
}

export function ProductCard({ product, showAddToCart = true }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem)
  const favorites = useUserStore((s) => s.favorites)
  const toggleFavorite = useUserStore((s) => s.toggleFavorite)
  const incrementTask = useTaskStore((s) => s.incrementTask)
  const isFavorite = favorites ? favorites.includes(product.id) : false
  const economyStore = useEconomyStore()
  const { basePrice, finalPrice, activeEvent } = economyStore.getProductPriceInfo(product)

  const discount =
    product.originalPrice
      ? Math.round((1 - product.price / product.originalPrice) * 100)
      : 0

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-slate-700 dark:bg-card-dark">
      <Link to={`/product/${product.id}`} className="relative aspect-square overflow-hidden">
        <img
          src={product.images[0]}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {/* Discount / Price Increase Badge */}
        {activeEvent ? (
          activeEvent.isIncrease ? (
            <span className="absolute left-2 top-2 rounded-md bg-red-600 px-2 py-0.5 text-xs font-bold text-white flex items-center gap-0.5 shadow-sm">
              <TrendingUp className="h-3 w-3" /> +%{activeEvent.modifier} Zam
            </span>
          ) : (
            <span className="absolute left-2 top-2 rounded-md bg-emerald-500 px-2 py-0.5 text-xs font-bold text-white flex items-center gap-0.5 shadow-sm">
              <TrendingDown className="h-3 w-3" /> -%{activeEvent.modifier}
            </span>
          )
        ) : (
          discount > 0 && (
            <span className="absolute left-2 top-2 rounded-md bg-red-500 px-2 py-0.5 text-xs font-bold text-white">
              -%{discount}
            </span>
          )
        )}
        <span
          className={`absolute right-2 top-2 rounded-md px-2 py-0.5 text-xs font-medium text-white ${rarityColors[product.rarity]}`}
        >
          {rarityLabels[product.rarity]}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            toggleFavorite(product.id)
          }}
          className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 shadow-sm backdrop-blur-sm transition-all hover:scale-110 active:scale-95 dark:bg-slate-800/80"
          aria-label="Favorilere ekle"
        >
          <Heart
            className={`h-4 w-4 transition-colors ${
              isFavorite ? 'fill-red-500 text-red-500' : 'text-slate-600 dark:text-slate-300'
            }`}
          />
        </button>
      </Link>

      <div className="flex flex-1 flex-col p-3">
        <Link
          to={`/product/${product.id}`}
          className="mb-1 line-clamp-2 text-sm font-medium text-slate-800 transition-colors hover:text-brand-600 dark:text-slate-200 dark:hover:text-brand-400"
        >
          {product.name}
        </Link>

        <div className="mb-2 flex items-center gap-1">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {product.rating} ({product.salesCount.toLocaleString('tr-TR')} satış)
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between">
          <div>
            {activeEvent ? (
              <>
                <span className={`text-lg font-bold ${activeEvent.isIncrease ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                  {formatPrice(finalPrice)}
                </span>
                <span className="ml-1.5 text-xs text-slate-400 line-through">
                  {formatPrice(basePrice)}
                </span>
              </>
            ) : (
              <>
                <span className="text-lg font-bold text-brand-600 dark:text-brand-400">
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="ml-1.5 text-xs text-slate-400 line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
              </>
            )}
          </div>

          {showAddToCart && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                addItem(product.id)
                incrementTask('add_to_cart_3', 1)
              }}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-white transition-colors hover:bg-brand-600"
              aria-label="Sepete ekle"
            >
              <ShoppingCart className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

