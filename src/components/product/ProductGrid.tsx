import { useMemo } from 'react'
import type { Product } from '@/types'
import { ProductCard } from './ProductCard'
import { AdvertisementBanner } from '@/components/ads/AdvertisementBanner'
import { useAdvertisementStore } from '@/stores/advertisementStore'

interface ProductGridProps {
  products: Product[]
  showAds?: boolean
  columns?: 2 | 3 | 4 | 5
}

export function ProductGrid({ products, showAds = false, columns = 4 }: ProductGridProps) {
  const advertisements = useAdvertisementStore((s) => s.advertisements)
  const inFeedAds = useMemo(
    () => advertisements.filter((ad) => ad.placement === 'in_feed'),
    [advertisements],
  )

  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-2 sm:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4',
    5: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5',
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-slate-500">
        <p className="text-lg font-medium">Ürün bulunamadı</p>
        <p className="text-sm">Farklı bir arama veya filtre deneyin</p>
      </div>
    )
  }

  return (
    <div className={`grid gap-4 ${gridCols[columns]}`}>
      {products.map((product, index) => (
        <div key={product.id} className="contents">
          {showAds && index > 0 && index % 6 === 0 && inFeedAds.length > 0 && (
            <div className="col-span-full">
              <AdvertisementBanner
                ad={inFeedAds[(index / 6 - 1) % inFeedAds.length]}
                variant="in_feed"
              />
            </div>
          )}
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  )
}
