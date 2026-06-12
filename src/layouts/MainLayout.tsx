import { useMemo } from 'react'
import { Outlet } from 'react-router-dom'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { CartDrawer } from '@/components/layout/CartDrawer'
import { LevelUpModal } from '@/components/progression/LevelUpModal'
import { AdvertisementBanner } from '@/components/ads/AdvertisementBanner'
import { useAdvertisementStore } from '@/stores/advertisementStore'

export function MainLayout() {
  const advertisements = useAdvertisementStore((s) => s.advertisements)
  const topBanners = useMemo(
    () => advertisements.filter((ad) => ad.placement === 'top_banner'),
    [advertisements],
  )

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      {topBanners.length > 0 && (
        <div className="border-b border-slate-100 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="mx-auto max-w-7xl px-4 py-2">
            <AdvertisementBanner ad={topBanners[0]} variant="top_banner" />
          </div>
        </div>
      )}

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />
      <CartDrawer />
      <LevelUpModal />
    </div>
  )
}
