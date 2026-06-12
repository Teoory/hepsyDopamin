import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, Clock } from 'lucide-react'
import { SidebarCategories } from '@/components/layout/SidebarCategories'
import { ProductGrid } from '@/components/product/ProductGrid'
import { AdvertisementSidebar } from '@/components/ads/AdvertisementSidebar'
import { useProductStore } from '@/stores/productStore'
import { useAdvertisementStore } from '@/stores/advertisementStore'
import { useEconomyStore } from '@/stores/economyStore'
import type { SortOption } from '@/types'

const sortOptions: { value: SortOption; label: string }[] = [
  { value: 'default', label: 'Varsayılan' },
  { value: 'popularity', label: 'Popülerlik' },
  { value: 'price_asc', label: 'Fiyat: Düşük → Yüksek' },
  { value: 'price_desc', label: 'Fiyat: Yüksek → Düşük' },
]

export function StorePage() {
  const [searchParams] = useSearchParams()
  const {
    categories,
    selectedCategory,
    setSelectedCategory,
    sortBy,
    setSortBy,
    searchQuery,
    getFilteredProducts,
  } = useProductStore()
  const advertisements = useAdvertisementStore((s) => s.advertisements)
  const sidebarAds = useMemo(
    () => advertisements.filter((ad) => ad.placement === 'sidebar'),
    [advertisements],
  )

  const {
    isEventActive,
    getTimeRemainingForEvent,
    toggleOverride,
    manualOverrides,
    blackFridayDiscount,
    techFestivalDiscount,
    fashionFestivalDiscount,
  } = useEconomyStore()

  // Find active global event
  const activeEventId = useMemo(() => {
    if (isEventActive('black_friday')) return 'black_friday'
    if (isEventActive('technology_festival')) return 'technology_festival'
    if (isEventActive('fashion_festival')) return 'fashion_festival'
    if (isEventActive('economic_crisis')) return 'economic_crisis'
    return null
  }, [isEventActive])

  const [timeLeft, setTimeLeft] = useState(0)

  useEffect(() => {
    if (!activeEventId) return

    const updateTimer = () => {
      setTimeLeft(getTimeRemainingForEvent(activeEventId))
    }

    updateTimer()
    const interval = setInterval(updateTimer, 1000)
    return () => clearInterval(interval)
  }, [activeEventId, getTimeRemainingForEvent])

  const formatTime = (ms: number) => {
    if (ms <= 0) return 'Süresi Doldu'
    const h = Math.floor(ms / 3600000)
    const m = Math.floor((ms % 3600000) / 60000)
    const s = Math.floor((ms % 60000) / 1000)
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  useEffect(() => {
    const category = searchParams.get('category')
    const sort = searchParams.get('sort') as SortOption | null
    if (category) setSelectedCategory(category)
    if (sort && sortOptions.some((o) => o.value === sort)) setSortBy(sort)
  }, [searchParams, setSelectedCategory, setSortBy])

  const products = getFilteredProducts()

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Mağaza</h1>
        <p className="text-sm text-slate-500">
          {products.length} ürün
          {searchQuery && ` · "${searchQuery}" için sonuçlar`}
        </p>
      </div>

      {/* Event Banner */}
      {activeEventId && (
        <div className={`mb-6 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden bg-gradient-to-r ${
          activeEventId === 'black_friday' ? 'from-slate-900 via-purple-900 to-slate-955 border border-amber-500/30' :
          activeEventId === 'technology_festival' ? 'from-blue-600 to-indigo-650' :
          activeEventId === 'fashion_festival' ? 'from-pink-500 to-rose-600' :
          'from-red-600 to-orange-650'
        }`}>
          {/* Background decoration */}
          <div className="absolute right-6 bottom-0 opacity-10 text-9xl pointer-events-none select-none font-bold">
            {activeEventId === 'black_friday' ? '🖤' :
             activeEventId === 'technology_festival' ? '📱' :
             activeEventId === 'fashion_festival' ? '👗' : '🚨'}
          </div>

          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <span className="inline-block px-2.5 py-1 rounded-full text-[10px] font-black tracking-widest uppercase bg-white/20 mb-2">
                Aktif Etkinlik
              </span>
              <h2 className="text-xl md:text-2xl font-black tracking-tight">
                {activeEventId === 'black_friday' && `BLACK FRIDAY (%${blackFridayDiscount} İndirim!)`}
                {activeEventId === 'technology_festival' && `TEKNOLOJİ FESTİVALİ (%${techFestivalDiscount} Elektronik İndirimi!)`}
                {activeEventId === 'fashion_festival' && `MODA FESTİVALİ (%${fashionFestivalDiscount} Moda İndirimi!)`}
                {activeEventId === 'economic_crisis' && `🚨 EKONOMİK KRİZ UYARISI (+%25 Fiyat Artışı!)`}
              </h2>
              <p className="text-sm opacity-90 mt-1 max-w-xl font-medium">
                {activeEventId === 'black_friday' && 'Tüm mağazadaki ürünlerde geçerli çılgın Black Friday indirimi başladı. Fırsatları kaçırmayın!'}
                {activeEventId === 'technology_festival' && 'Elektronik kategorisindeki tüm ürünlerde geçerli özel festival indirimi uygulandı.'}
                {activeEventId === 'fashion_festival' && 'En tarz kıyafet ve çantalarda geçerli kaçırılmayacak moda indirimleri sepetinizde.'}
                {activeEventId === 'economic_crisis' && 'Piyasa dalgalanmaları nedeniyle genel fiyatlar artmıştır. Satın alma gücünüzü dengede tutmak için loot kutuları ve kuponları kullanın!'}
              </p>
            </div>

            <div className="bg-black/35 backdrop-blur-sm rounded-xl p-3 border border-white/10 flex flex-col items-center min-w-[140px] shrink-0 self-stretch md:self-auto justify-center">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-300 flex items-center gap-1">
                <Clock className="h-3 w-3 animate-spin" /> Kalan Süre
              </span>
              <span className="text-xl font-black font-mono tracking-wider mt-1">{formatTime(timeLeft)}</span>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-6 lg:flex-row">
        <SidebarCategories
          categories={categories}
          selectedCategory={selectedCategory}
          onSelect={setSelectedCategory}
        />

        <div className="flex-1">
          <div className="mb-4 flex items-center gap-3">
            <SlidersHorizontal className="h-4 w-4 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <ProductGrid products={products} showAds columns={3} />
        </div>

        <div className="hidden w-48 shrink-0 xl:block">
          <AdvertisementSidebar ads={sidebarAds} />
        </div>
      </div>

      {/* Developer Overrides control panel */}
      <div className="mt-12 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-card-dark/40">
        <details className="group">
          <summary className="flex cursor-pointer items-center justify-between font-bold text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider select-none">
            <span className="flex items-center gap-1.5">
              <SlidersHorizontal className="h-4 w-4 text-brand-500 animate-spin" />
              Geliştirici Etkinlik Yönetim Paneli (Test)
            </span>
            <span className="transition-transform group-open:rotate-180">▼</span>
          </summary>
          
          <div className="mt-4 border-t border-slate-200 dark:border-slate-700 pt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-4 text-xs">
            {[
              { id: 'black_friday', name: 'Black Friday', desc: 'Nov 9-11 (%10-20 Global İndirim)' },
              { id: 'technology_festival', name: 'Teknoloji Fes.', desc: 'Day 1-14 (%5-15 Elektronik)' },
              { id: 'fashion_festival', name: 'Moda Fes.', desc: 'Day 18-20 (%5-20 Moda)' },
              { id: 'economic_crisis', name: 'Ekonomik Kriz', desc: '40% Şans, 48 Saat (+%25 Zam)' },
            ].map((event) => {
              const currentVal = manualOverrides[event.id]
              return (
                <div key={event.id} className="rounded-lg bg-white p-3 border border-slate-150 dark:bg-slate-900/50 dark:border-slate-800 flex flex-col justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1 justify-between">
                      {event.name}
                      <span className={`inline-block h-2 w-2 rounded-full ${
                        isEventActive(event.id) ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'
                      }`} />
                    </h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">{event.desc}</p>
                  </div>
                  
                  <div className="mt-3 grid grid-cols-3 gap-1">
                    <button
                      type="button"
                      onClick={() => toggleOverride(event.id, true)}
                      className={`py-1 rounded text-[10px] font-bold transition-all ${
                        currentVal === true
                          ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/20'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-250 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      Aç
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleOverride(event.id, false)}
                      className={`py-1 rounded text-[10px] font-bold transition-all ${
                        currentVal === false
                          ? 'bg-red-500 text-white shadow-sm shadow-red-500/20'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-250 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      Kapat
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleOverride(event.id, null)}
                      className={`py-1 rounded text-[10px] font-bold transition-all ${
                        currentVal === null || currentVal === undefined
                          ? 'bg-brand-500 text-white shadow-sm shadow-brand-500/20'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-250 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      Oto
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
          
          <div className="mt-3 text-[10px] text-slate-400 text-center italic border-t border-slate-150 dark:border-slate-800 pt-2 flex items-center justify-between">
            <span>* "Oto" modu günün tarihine veya kriz olasılıklarına göre sistem tarafından otomatik karar verilmesini sağlar.</span>
            <button
              type="button"
              onClick={() => useEconomyStore.getState().rollCrisis()}
              className="px-2 py-0.5 rounded border border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-850 text-slate-500 dark:text-slate-400 font-bold active:scale-95"
            >
              Ekonomik Kriz Zarını At
            </button>
          </div>
        </details>
      </div>
    </div>
  )
}
