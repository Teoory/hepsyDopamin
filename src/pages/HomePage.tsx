import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Flame, Sparkles, Box, Award } from 'lucide-react'
import { BannerCarousel } from '@/components/ads/BannerCarousel'
import { AdvertisementBanner } from '@/components/ads/AdvertisementBanner'
import { ProductGrid } from '@/components/product/ProductGrid'
import { ProgressionDashboard } from '@/components/progression/ProgressionDashboard'
import { useAdvertisementStore } from '@/stores/advertisementStore'
import { useProductStore } from '@/stores/productStore'
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll'
import { useCollectionStore } from '@/stores/collectionStore'
import { formatPrice } from '@/utils/formatters'

export function HomePage() {
  const advertisements = useAdvertisementStore((s) => s.advertisements)
  const heroAds = useMemo(() => advertisements.filter((ad) => ad.placement === 'hero'), [advertisements])
  const promoAds = useMemo(() => advertisements.filter((ad) => ad.placement === 'promo_section'), [advertisements])
  const categories = useProductStore((s) => s.categories)
  const allProducts = useProductStore((s) => s.products)
  
  const trending = useMemo(() => 
    [...allProducts]
      .sort((a, b) => b.popularity - a.popularity)
      .slice(0, 12),
    [allProducts]
  )
  const recommended = useMemo(() => 
    [...allProducts]
      .sort((a, b) => b.rating * b.salesCount - a.rating * a.salesCount)
      .slice(0, 12),
    [allProducts]
  )

  const collectedItems = useCollectionStore((s) => s.collectedItems)
  const getProductById = useProductStore((s) => s.getProductById)

  // Get 4 most recent acquisitions
  const recentAcquisitions = useMemo(() => {
    return [...collectedItems]
      .sort((a, b) => new Date(b.acquiredAt).getTime() - new Date(a.acquiredAt).getTime())
      .slice(0, 4)
      .map((item) => {
        const prod = getProductById(item.productId)
        return prod ? { ...item, product: prod } : null
      })
      .filter(Boolean)
  }, [collectedItems, getProductById])

  // Get rare showcase item (highest value rare/epic/legendary item)
  const rareShowcaseItem = useMemo(() => {
    const rareItems = collectedItems.filter(item => ['rare', 'epic', 'legendary'].includes(item.rarity))
    if (rareItems.length === 0) return null
    const sorted = [...rareItems].sort((a, b) => b.value - a.value)
    const bestItem = sorted[0]
    const prod = getProductById(bestItem.productId)
    return prod ? { ...bestItem, product: prod } : null
  }, [collectedItems, getProductById])

  const { visibleItems, sentinelRef, hasMore } = useInfiniteScroll(allProducts, 8)

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <BannerCarousel ads={heroAds} />

      <ProgressionDashboard />

      {/* Featured Loot Boxes Section */}
      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Box className="h-5 w-5 text-brand-500" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Öne Çıkan Loot Kutuları
            </h2>
          </div>
          <Link
            to="/lootboxes"
            className="flex items-center gap-1 text-sm text-brand-500 hover:underline"
          >
            Tümünü Gör <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {/* Basic Box Card */}
          <Link
            to="/lootboxes"
            className="group relative overflow-hidden rounded-xl border border-slate-200 bg-card p-5 transition-all hover:shadow-lg dark:border-slate-700 dark:bg-card-dark"
          >
            <div className="flex justify-between items-start">
              <div>
                <span className="text-3xl">📦</span>
                <h3 className="font-bold text-slate-800 dark:text-slate-100 mt-2">Basic Loot Box</h3>
                <p className="text-xs text-slate-400 mt-1">İndirim kuponu ve yaygın ürünler</p>
              </div>
              <span className="font-bold text-brand-650 text-sm">1.000 ₺</span>
            </div>
          </Link>
          {/* Premium Box Card */}
          <Link
            to="/lootboxes"
            className="group relative overflow-hidden rounded-xl border border-slate-200 bg-card p-5 transition-all hover:shadow-lg dark:border-slate-700 dark:bg-card-dark"
          >
            <div className="flex justify-between items-start">
              <div>
                <span className="text-3xl">💎</span>
                <h3 className="font-bold text-slate-800 dark:text-slate-100 mt-2">Premium Loot Box</h3>
                <p className="text-xs text-slate-400 mt-1">Yüksek nadirlikte ürün kazanma şansı</p>
              </div>
              <span className="font-bold text-brand-650 text-sm">5.000 ₺</span>
            </div>
          </Link>
          {/* Legendary Box Card */}
          <Link
            to="/lootboxes"
            className="group relative overflow-hidden rounded-xl border border-slate-200 bg-card p-5 transition-all hover:shadow-lg dark:border-slate-700 dark:bg-card-dark"
          >
            <div className="flex justify-between items-start">
              <div>
                <span className="text-3xl">👑</span>
                <h3 className="font-bold text-slate-800 dark:text-slate-100 mt-2">Legendary Loot Box</h3>
                <p className="text-xs text-slate-400 mt-1">En yüksek değerli efsanevi ödüller</p>
              </div>
              <span className="font-bold text-brand-650 text-sm">15.000 ₺</span>
            </div>
          </Link>
        </div>
      </section>

      {/* Recent Acquisitions & Showcase */}
      {(recentAcquisitions.length > 0 || rareShowcaseItem) && (
        <div className="grid gap-6 md:grid-cols-3 mt-8">
          {/* Recent Acquisitions Widget */}
          {recentAcquisitions.length > 0 && (
            <div className="md:col-span-2 rounded-xl border border-slate-200 bg-card p-5 dark:border-slate-700 dark:bg-card-dark">
              <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 mb-4">
                <Award className="h-4 w-4 text-brand-500" /> Son Kazanılan Koleksiyon Parçaları
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {recentAcquisitions.map((item: any) => {
                  if (!item) return null
                  const borderClasses: Record<string, string> = {
                    legendary: 'border-amber-400 bg-amber-500/5',
                    epic: 'border-purple-400 bg-purple-500/5',
                    rare: 'border-blue-400 bg-blue-500/5',
                    common: 'border-slate-100 dark:border-slate-800',
                  }
                  const textClasses: Record<string, string> = {
                    legendary: 'text-amber-500',
                    epic: 'text-purple-500',
                    rare: 'text-blue-500',
                    common: 'text-slate-400',
                  }
                  return (
                    <Link
                      key={item.id}
                      to="/collection"
                      className={`flex flex-col items-center p-2 rounded-lg border text-center transition-all hover:scale-105 ${
                        borderClasses[item.rarity] || borderClasses.common
                      }`}
                    >
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="h-14 w-14 object-cover rounded-md"
                      />
                      <p className="text-[11px] font-semibold text-slate-750 dark:text-slate-200 mt-2 line-clamp-1 w-full">
                        {item.product.name}
                      </p>
                      <span className={`text-[9px] font-bold uppercase mt-1 ${
                        textClasses[item.rarity] || textClasses.common
                      }`}>
                        {item.rarity === 'legendary' ? 'Efsanevi' : item.rarity === 'epic' ? 'Epik' : item.rarity === 'rare' ? 'Nadir' : 'Yaygın'}
                      </span>
                    </Link>
                  )
                })}
              </div>
            </div>
          )}

          {/* Rare Item Showcase */}
          {rareShowcaseItem && (
            <div className="rounded-xl border border-slate-200 bg-card p-5 dark:border-slate-700 dark:bg-card-dark flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-slate-850 dark:text-slate-100 flex items-center gap-1.5 mb-3">
                  <Sparkles className="h-4 w-4 text-amber-500" /> Nadir Vitrin Parçası
                </h3>
                <div className="flex items-center gap-3">
                  <img
                    src={rareShowcaseItem.product.images[0]}
                    alt={rareShowcaseItem.product.name}
                    className="h-16 w-16 object-cover rounded-lg border-2 border-amber-400 shadow-sm"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-750 dark:text-slate-200 truncate">
                      {rareShowcaseItem.product.name}
                    </p>
                    <span className="inline-block rounded-md bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold text-amber-600 dark:bg-amber-950/20 dark:text-amber-450 mt-1 uppercase">
                      {rareShowcaseItem.rarity === 'legendary' ? 'Efsanevi' : rareShowcaseItem.rarity === 'epic' ? 'Epik' : 'Nadir'}
                    </span>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Değer: <span className="font-bold text-amber-550">{formatPrice(rareShowcaseItem.value)}</span>
                    </p>
                  </div>
                </div>
              </div>
              <Link
                to="/collection"
                className="text-[11px] font-bold text-brand-500 hover:underline flex items-center gap-0.5 mt-3 self-end"
              >
                Koleksiyonuma Git <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          )}
        </div>
      )}

      <section className="mt-8">
        <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">
          Kategoriler
        </h2>
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-7">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/store?category=${cat.id}`}
              className="group flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-card p-3 transition-all hover:border-brand-300 hover:shadow-md dark:border-slate-700 dark:bg-card-dark dark:hover:border-brand-600"
            >
              <span className="text-2xl transition-transform group-hover:scale-110">
                {cat.icon}
              </span>
              <span className="text-center text-xs font-medium text-slate-600 dark:text-slate-400">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {promoAds.length > 0 && (
        <section className="mt-8 grid gap-4 sm:grid-cols-2">
          {promoAds.map((ad) => (
            <AdvertisementBanner key={ad.id} ad={ad} variant="promo_section" />
          ))}
        </section>
      )}

      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-orange-500" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Trend Ürünler
            </h2>
          </div>
          <Link
            to="/store?sort=popularity"
            className="flex items-center gap-1 text-sm text-brand-500 hover:underline"
          >
            Tümünü Gör <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <ProductGrid products={trending} showAds />
      </section>

      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-500" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Sizin İçin Önerilen
            </h2>
          </div>
          <Link
            to="/store"
            className="flex items-center gap-1 text-sm text-brand-500 hover:underline"
          >
            Tümünü Gör <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <ProductGrid products={recommended} />
      </section>

      <section className="mt-10">
        <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">
          Daha Fazla Keşfet
        </h2>
        <ProductGrid products={visibleItems} showAds />
        {hasMore && (
          <div ref={sentinelRef} className="flex justify-center py-8">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
          </div>
        )}
      </section>
    </div>
  )
}
