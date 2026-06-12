import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  Filter,
  TrendingUp,
  Grid,
  List,
  Shield,
  HelpCircle,
  Star,
  Award,
  Sparkles,
  LayoutGrid,
  Calendar,
  Clock,
  ChevronRight,
  Tag,
  ArrowUpRight,
  History,
  CheckCircle,
} from 'lucide-react'
import { useCollectionStore } from '@/stores/collectionStore'
import { useProductStore } from '@/stores/productStore'
import { useCollectionOfferStore } from '@/stores/collectionOfferStore'
import { formatPrice } from '@/utils/formatters'
import type { ProductRarity } from '@/types'

const rarityWeights: Record<ProductRarity, number> = {
  legendary: 4,
  epic: 3,
  rare: 2,
  uncommon: 1.5,
  common: 1,
}

const rarityColors: Record<
  ProductRarity,
  { border: string; shadow: string; bg: string; text: string; label: string }
> = {
  legendary: {
    border: 'border-amber-500',
    shadow: 'shadow-amber-500/20 dark:shadow-amber-500/10',
    bg: 'bg-amber-500',
    text: 'text-amber-500',
    label: 'Efsanevi',
  },
  epic: {
    border: 'border-purple-500',
    shadow: 'shadow-purple-500/20 dark:shadow-purple-500/10',
    bg: 'bg-purple-500',
    text: 'text-purple-500',
    label: 'Epik',
  },
  rare: {
    border: 'border-blue-500',
    shadow: 'shadow-blue-500/20 dark:shadow-blue-500/10',
    bg: 'bg-blue-500',
    text: 'text-blue-500',
    label: 'Nadir',
  },
  uncommon: {
    border: 'border-emerald-500',
    shadow: 'shadow-emerald-500/20 dark:shadow-emerald-500/10',
    bg: 'bg-emerald-500',
    text: 'text-emerald-500',
    label: 'Sıradışı',
  },
  common: {
    border: 'border-slate-200 dark:border-slate-700',
    shadow: 'shadow-slate-500/5',
    bg: 'bg-slate-500',
    text: 'text-slate-500 dark:text-slate-400',
    label: 'Yaygın',
  },
}

function formatTimeLeft(expiresAtStr: string): string {
  const diff = new Date(expiresAtStr).getTime() - Date.now()
  if (diff <= 0) return 'Süresi Doldu'
  const minutes = Math.floor(diff / (1000 * 60))
  const seconds = Math.floor((diff % (1000 * 60)) / 1000)
  return `${minutes}dk ${seconds}sn`
}

export function CollectionPage() {
  const { collectedItems, getStats } = useCollectionStore()
  const { getProductById } = useProductStore()

  // Marketplace & offers store references
  const offers = useCollectionOfferStore((s) => s.offers)
  const soldItemsHistory = useCollectionOfferStore((s) => s.soldItemsHistory)
  const acceptOffer = useCollectionOfferStore((s) => s.acceptOffer)
  const declineOffer = useCollectionOfferStore((s) => s.declineOffer)

  // State management
  const [searchQuery, setSearchQuery] = useState('')
  const [rarityFilter, setRarityFilter] = useState<ProductRarity | null>(null)
  const [sortOption, setSortOption] = useState<string>('date_desc')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [showHelp, setShowHelp] = useState(false)
  
  // Ticking state for live countdowns
  const [, setTick] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 1000)
    return () => clearInterval(timer)
  }, [])

  // Compute stats
  const stats = useMemo(() => getStats(), [collectedItems, getStats])

  // Marketplace stats
  const totalSalesCredits = useMemo(() => {
    return soldItemsHistory.reduce((sum, s) => sum + s.soldPrice, 0)
  }, [soldItemsHistory])

  const bestSale = useMemo(() => {
    return soldItemsHistory.reduce((max, s) => (s.soldPrice > max ? s.soldPrice : max), 0)
  }, [soldItemsHistory])

  const activeOffersCount = useMemo(() => {
    const now = Date.now()
    return Object.values(offers).filter((o) => new Date(o.expiresAt).getTime() > now).length
  }, [offers])

  // Filter & Sort logic
  const filteredAndSortedItems = useMemo(() => {
    const mapped = collectedItems
      .map((item) => {
        const product = getProductById(item.productId)
        if (!product) return null
        return { item, product }
      })
      .filter((entry): entry is { item: typeof collectedItems[0]; product: NonNullable<ReturnType<typeof getProductById>> } => entry !== null)

    const filtered = mapped.filter(({ item, product }) => {
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesRarity = !rarityFilter || item.rarity === rarityFilter
      return matchesSearch && matchesRarity
    })

    return filtered.sort((a, b) => {
      switch (sortOption) {
        case 'date_asc':
          return new Date(a.item.acquiredAt).getTime() - new Date(b.item.acquiredAt).getTime()
        case 'rarity_desc': {
          const diff = rarityWeights[b.item.rarity] - rarityWeights[a.item.rarity]
          if (diff !== 0) return diff
          return new Date(b.item.acquiredAt).getTime() - new Date(a.item.acquiredAt).getTime()
        }
        case 'rarity_asc': {
          const diff = rarityWeights[a.item.rarity] - rarityWeights[b.item.rarity]
          if (diff !== 0) return diff
          return new Date(b.item.acquiredAt).getTime() - new Date(a.item.acquiredAt).getTime()
        }
        case 'value_desc':
          return b.item.value - a.item.value
        case 'date_desc':
        default:
          return new Date(b.item.acquiredAt).getTime() - new Date(a.item.acquiredAt).getTime()
      }
    })
  }, [collectedItems, getProductById, searchQuery, rarityFilter, sortOption])

  // Calculate duplicate counts map for display
  const dupCountsMap = useMemo(() => {
    const map: Record<string, number> = {}
    for (const ci of collectedItems) {
      map[ci.productId] = (map[ci.productId] || 0) + 1
    }
    return map
  }, [collectedItems])

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 dark:text-slate-100 space-y-8">
      {/* ── Title Banner & Completion Stats ── */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-slate-100 p-6 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:to-slate-950 sm:p-8">
        <div className="absolute right-0 top-0 -mr-20 -mt-20 h-64 w-64 rounded-full bg-brand-500/10 blur-3xl" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-lg shadow-brand-500/30">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                  Koleksiyonum
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Şanslı kutulardan ve siparişlerden elde ettiğin premium dijital koleksiyon ürünleri.
                </p>
              </div>
            </div>

            {/* Rarity distribution badges */}
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 border border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900/50">
                <Sparkles className="h-3.5 w-3.5" />
                Efsanevi: {stats.rarityCounts.legendary}
              </span>
              <span className="flex items-center gap-1.5 rounded-lg bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-700 border border-purple-200 dark:bg-purple-950/30 dark:text-purple-400 dark:border-purple-900/50">
                <Shield className="h-3.5 w-3.5" />
                Epik: {stats.rarityCounts.epic}
              </span>
              <span className="flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 border border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900/50">
                <Star className="h-3.5 w-3.5" />
                Nadir: {stats.rarityCounts.rare}
              </span>
              <span className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/50">
                <Grid className="h-3.5 w-3.5" />
                Sıradışı: {stats.rarityCounts.uncommon}
              </span>
              <span className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                <List className="h-3.5 w-3.5" />
                Yaygın: {stats.rarityCounts.common}
              </span>
            </div>
          </div>

          {/* Stats Box */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {/* Total Value */}
            <div className="relative overflow-hidden rounded-xl border border-amber-200 bg-gradient-to-br from-amber-500/10 to-amber-600/5 p-4 shadow-sm dark:border-amber-900/50 dark:from-amber-950/20">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-amber-700 dark:text-amber-400">Koleksiyon Değeri</span>
                <button
                  onClick={() => setShowHelp(!showHelp)}
                  className="text-amber-500 hover:text-amber-600 dark:hover:text-amber-400"
                  title="Değer Bilgisi"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-1 text-2xl font-black bg-gradient-to-r from-amber-600 to-amber-500 bg-clip-text text-transparent dark:from-amber-400 dark:to-amber-300 font-mono">
                {formatPrice(stats.totalValue)}
              </div>
              <div className="flex items-center gap-1 mt-1 text-[11px] text-amber-600/80 dark:text-amber-400/80">
                <TrendingUp className="h-3 w-3" />
                <span>Çarpanlı premium toplam</span>
              </div>
            </div>

            {/* Items Counts & Active Offers */}
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/40">
              <span className="text-xs font-medium text-slate-500">Koleksiyon İlerlemesi</span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-900 dark:text-white">
                  {stats.uniqueCount}
                </span>
                <span className="text-sm font-medium text-slate-400">özgün</span>
                <span className="text-xs text-slate-400">/</span>
                <span className="text-sm font-bold text-slate-600 dark:text-slate-300">
                  {stats.totalCollected} Toplam
                </span>
              </div>
              {activeOffersCount > 0 && (
                <div className="mt-1.5 flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                  <Tag className="h-3.5 w-3.5 text-emerald-500 animate-pulse" />
                  <span>{activeOffersCount} Aktif Satış Teklifi Var!</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Multipliers Explanation Tooltip Box */}
        {showHelp && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/50 p-3.5 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-400">
            <h4 className="font-bold flex items-center gap-1 mb-1">
              <Sparkles className="h-3.5 w-3.5" />
              Koleksiyon Değeri & Çarpanları Nasıl Hesaplanır?
            </h4>
            <p className="mb-2">
              Koleksiyonundaki ürünlerin değeri, orijinal ürün fiyatının nadirlik çarpanıyla çarpılmasıyla bulunur (Ekonomi Güncellemesi ile Çarpanlar 2 Katına Çıkarılmıştır):
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              <span className="rounded bg-white/60 p-1.5 text-center dark:bg-slate-900/40">Efsanevi: <strong className="text-amber-500">x10.0</strong></span>
              <span className="rounded bg-white/60 p-1.5 text-center dark:bg-slate-900/40">Epik: <strong className="text-purple-500">x6.0</strong></span>
              <span className="rounded bg-white/60 p-1.5 text-center dark:bg-slate-900/40">Nadir: <strong className="text-blue-500">x4.0</strong></span>
              <span className="rounded bg-white/60 p-1.5 text-center dark:bg-slate-900/40">Sıradışı: <strong className="text-emerald-500">x3.0</strong></span>
              <span className="rounded bg-white/60 p-1.5 text-center dark:bg-slate-900/40">Yaygın: <strong className="text-slate-500">x2.0</strong></span>
            </div>
          </div>
        )}
      </div>

      {/* ── Search and Controls Panel ── */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/50 lg:flex-row lg:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Koleksiyonunda ara..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-10 pr-4 text-sm outline-none transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800 dark:focus:border-brand-500"
          />
        </div>

        {/* Filter and Sorting Row */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Rarity filters */}
          <div className="flex flex-wrap gap-1">
            <button
              onClick={() => setRarityFilter(null)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                rarityFilter === null
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-350 dark:hover:bg-slate-750'
              }`}
            >
              Tümü
            </button>
            <button
              onClick={() => setRarityFilter('legendary')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all border ${
                rarityFilter === 'legendary'
                  ? 'bg-amber-500 text-white border-amber-500'
                  : 'bg-amber-50/50 border-amber-200 text-amber-700 hover:bg-amber-50 dark:bg-amber-950/20 dark:border-amber-900/30 dark:text-amber-400'
              }`}
            >
              Efsanevi
            </button>
            <button
              onClick={() => setRarityFilter('epic')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all border ${
                rarityFilter === 'epic'
                  ? 'bg-purple-500 text-white border-purple-500'
                  : 'bg-purple-50/50 border-purple-200 text-purple-700 hover:bg-purple-50 dark:bg-purple-950/20 dark:border-purple-900/30 dark:text-purple-400'
              }`}
            >
              Epik
            </button>
            <button
              onClick={() => setRarityFilter('rare')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all border ${
                rarityFilter === 'rare'
                  ? 'bg-blue-500 text-white border-blue-500'
                  : 'bg-blue-50/50 border-blue-200 text-blue-700 hover:bg-blue-50 dark:bg-blue-950/20 dark:border-blue-900/30 dark:text-blue-400'
              }`}
            >
              Nadir
            </button>
            <button
              onClick={() => setRarityFilter('uncommon')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all border ${
                rarityFilter === 'uncommon'
                  ? 'bg-emerald-500 text-white border-emerald-500'
                  : 'bg-emerald-50/50 border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:bg-emerald-950/20 dark:border-emerald-900/30 dark:text-emerald-400'
              }`}
            >
              Sıradışı
            </button>
            <button
              onClick={() => setRarityFilter('common')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all border ${
                rarityFilter === 'common'
                  ? 'bg-slate-700 text-white border-slate-700'
                  : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              Yaygın
            </button>
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-1.5">
            <Filter className="h-4 w-4 text-slate-400" />
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white py-1.5 px-2 text-xs font-medium outline-none dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="date_desc">Son Kazanılanlar</option>
              <option value="date_asc">İlk Kazanılanlar</option>
              <option value="rarity_desc">Nadirliğe Göre (En Nadir)</option>
              <option value="rarity_asc">Nadirliğe Göre (En Yaygın)</option>
              <option value="value_desc">Değere Göre (Yüksek)</option>
            </select>
          </div>

          {/* View mode toggle */}
          <div className="flex items-center gap-1 rounded-lg border border-slate-200 p-1 dark:border-slate-700 dark:bg-slate-800">
            <button
              onClick={() => setViewMode('grid')}
              className={`rounded p-1 ${
                viewMode === 'grid'
                  ? 'bg-slate-100 text-slate-900 dark:bg-slate-700 dark:text-white'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
              title="Grid Görünümü"
            >
              <LayoutGrid className="h-4.5 w-4.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`rounded p-1 ${
                viewMode === 'list'
                  ? 'bg-slate-100 text-slate-900 dark:bg-slate-700 dark:text-white'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
              title="Liste Görünümü"
            >
              <List className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Grid/List Display of Collected Items ── */}
      {filteredAndSortedItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-16 text-center dark:border-slate-800 dark:bg-slate-900/20">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
            <Award className="h-8 w-8 text-slate-400" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
            {collectedItems.length === 0 ? 'Koleksiyonun henüz boş!' : 'Eşleşen öge bulunamadı'}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            {collectedItems.length === 0
              ? 'Mağazadan alışveriş yaparak veya loot kutuları açarak eşsiz nadirlikte koleksiyon ögeleri kazanmaya başla.'
              : 'Arama terimlerini değiştirmeyi veya filtreleri temizlemeyi dene.'}
          </p>
          <div className="mt-6 flex gap-3">
            {collectedItems.length === 0 ? (
              <Link
                to="/store"
                className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-600 active:scale-95 transition-all"
              >
                Mağazaya Git
              </Link>
            ) : (
              <button
                onClick={() => {
                  setSearchQuery('')
                  setRarityFilter(null)
                }}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                Filtreleri Temizle
              </button>
            )}
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredAndSortedItems.map(({ item, product }) => {
            const config = rarityColors[item.rarity] || rarityColors.common
            const dupCount = dupCountsMap[item.productId] || 1
            const shortDate = new Date(item.acquiredAt).toLocaleDateString('tr-TR')
            
            // Get active offer details
            const offer = offers[item.id]
            const isOfferValid = offer ? new Date(offer.expiresAt).getTime() > Date.now() : false

            return (
              <div
                key={item.id}
                className={`group relative flex flex-col overflow-hidden rounded-xl border-2 bg-card p-3 shadow-md transition-all duration-300 hover:shadow-lg ${config.border} ${config.shadow} dark:bg-card-dark`}
              >
                {/* Image Section */}
                <div className="relative aspect-square overflow-hidden rounded-lg bg-slate-50 dark:bg-slate-800">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />

                  {/* Duplicate Overlay Badge */}
                  {dupCount > 1 && (
                    <span className="absolute right-2 top-2 flex h-6 items-center justify-center rounded-full bg-brand-500 px-2 text-xs font-black text-white shadow-sm ring-2 ring-white dark:ring-slate-900 animate-pulse">
                      x{dupCount}
                    </span>
                  )}

                  {/* Rarity Overlay Badge */}
                  <span
                    className={`absolute bottom-2 left-2 rounded px-2 py-0.5 text-[10px] font-bold text-white shadow-sm ${config.bg}`}
                  >
                    {config.label}
                  </span>
                </div>

                {/* Content Section */}
                <div className="mt-3 flex flex-1 flex-col justify-between space-y-3">
                  <div>
                    <h4 className="line-clamp-2 text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-brand-500 dark:group-hover:text-brand-400 transition-colors">
                      {product.name}
                    </h4>
                  </div>

                  <div className="border-t border-slate-100 pt-2 dark:border-slate-800/60 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-medium text-slate-400">Koleksiyon Değeri</span>
                      <span className={`text-xs font-black ${config.text} font-mono`}>
                        {formatPrice(item.value)}
                      </span>
                    </div>

                    {/* Active Offer UI box */}
                    {offer && isOfferValid ? (
                      <div className="rounded-lg bg-slate-550/5 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800 p-2.5 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Piyasa Teklifi</span>
                          {offer.modifier > 0 ? (
                            <span className="rounded bg-emerald-500 text-[8px] font-black text-white px-1.5 py-0.5 animate-pulse uppercase tracking-wider">
                              +{offer.modifier}% Teklif
                            </span>
                          ) : offer.modifier < 0 ? (
                            <span className="rounded bg-red-100 dark:bg-red-950/20 text-[8px] font-bold text-red-500 px-1.5 py-0.5 uppercase tracking-wider">
                              {offer.modifier}% Teklif
                            </span>
                          ) : (
                            <span className="rounded bg-slate-100 dark:bg-slate-800 text-[8px] font-bold text-slate-500 px-1.5 py-0.5 uppercase tracking-wider">
                              Piyasa Fiyatı
                            </span>
                          )}
                        </div>

                        <div className="flex justify-between items-baseline">
                          <span className="text-xs font-semibold text-slate-500">Teklif Fiyatı:</span>
                          <span className="text-sm font-black text-emerald-600 dark:text-emerald-400 font-mono">
                            {formatPrice(offer.price)}
                          </span>
                        </div>

                        <div className="flex justify-between items-center text-[9px] text-slate-400">
                          <span className="flex items-center gap-0.5"><Clock className="h-3 w-3" /> {formatTimeLeft(offer.expiresAt)}</span>
                          <span className="italic">{offer.label}</span>
                        </div>

                        {/* Offer Accept/Decline Buttons */}
                        <div className="flex gap-1.5 pt-1.5 border-t border-slate-100 dark:border-slate-800/50">
                          <button
                            type="button"
                            onClick={() => declineOffer(item.id, item)}
                            className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 py-1 text-[10px] font-bold text-slate-600 hover:bg-slate-50 dark:text-slate-350 dark:hover:bg-slate-850 active:scale-95 transition-all"
                          >
                            Yenile
                          </button>
                          <button
                            type="button"
                            onClick={() => acceptOffer(item.id, item)}
                            className="flex-1 rounded-lg bg-emerald-500 hover:bg-emerald-600 py-1 text-[10px] font-black text-white shadow-sm active:scale-95 transition-all"
                          >
                            Sat
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-[10px] text-slate-400 text-center py-2 italic flex items-center justify-center gap-1">
                        <Clock className="h-3 w-3 animate-spin" /> Yeni teklif hazırlanıyor...
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[9px] text-slate-400">
                      <span className="flex items-center gap-0.5">
                        <Calendar className="h-2.5 w-2.5" />
                        <span>Kazanıldı:</span>
                      </span>
                      <span className="font-semibold text-slate-500">{shortDate}</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        /* List View Mode */
        <div className="flex flex-col gap-3">
          {filteredAndSortedItems.map(({ item, product }) => {
            const config = rarityColors[item.rarity] || rarityColors.common
            const dupCount = dupCountsMap[item.productId] || 1
            const shortDate = new Date(item.acquiredAt).toLocaleDateString('tr-TR')
            
            // Get active offer details
            const offer = offers[item.id]
            const isOfferValid = offer ? new Date(offer.expiresAt).getTime() > Date.now() : false

            return (
              <div
                key={item.id}
                className={`group flex flex-col md:flex-row md:items-center gap-4 rounded-xl border-2 bg-card p-4 shadow-sm transition-all duration-200 hover:shadow-md ${config.border} ${config.shadow} dark:bg-card-dark`}
              >
                {/* Image */}
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-50 dark:bg-slate-800">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  {dupCount > 1 && (
                    <span className="absolute right-1 top-1 flex h-5 items-center justify-center rounded-full bg-brand-500 px-1.5 text-[10px] font-black text-white shadow-sm">
                      x{dupCount}
                    </span>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[9px] font-bold text-white ${config.bg}`}
                      >
                        {config.label}
                      </span>
                      <h4 className="truncate text-sm font-bold text-slate-800 dark:text-slate-200">
                        {product.name}
                      </h4>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-slate-400">
                      <span className="flex items-center gap-0.5">
                        <Calendar className="h-3 w-3" />
                        <span>Kazanıldı: {shortDate}</span>
                      </span>
                      <span className="flex items-center gap-0.5">
                        <Tag className="h-3 w-3" />
                        <span>Koleksiyon Değeri: <strong className={config.text}>{formatPrice(item.value)}</strong></span>
                      </span>
                    </div>
                  </div>

                  {/* Active offer wrapper list mode */}
                  {offer && isOfferValid ? (
                    <div className="flex flex-wrap items-center gap-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 p-2 border border-slate-100 dark:border-slate-800 text-xs">
                      <div className="text-right shrink-0">
                        <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-0.5 justify-end">
                          Piyasa Teklifi
                          {offer.modifier > 0 && <span className="text-emerald-500 font-bold font-mono">+{offer.modifier}%</span>}
                        </p>
                        <p className="font-black text-emerald-600 dark:text-emerald-400 font-mono mt-0.5">{formatPrice(offer.price)}</p>
                      </div>
                      <div className="text-[9px] text-slate-400 flex flex-col items-end shrink-0 justify-center">
                        <span className="flex items-center gap-0.5"><Clock className="h-3 w-3" /> {formatTimeLeft(offer.expiresAt)}</span>
                        <span className="italic">{offer.label}</span>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => declineOffer(item.id, item)}
                          className="rounded px-2.5 py-1.5 border border-slate-250 dark:border-slate-700 font-semibold text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 transition-colors"
                        >
                          Yenile
                        </button>
                        <button
                          type="button"
                          onClick={() => acceptOffer(item.id, item)}
                          className="rounded bg-emerald-500 text-white font-bold px-3 py-1.5 hover:bg-emerald-600 transition-colors"
                        >
                          Sat
                        </button>
                      </div>
                    </div>
                  ) : (
                    <span className="text-[10px] text-slate-400 italic">Teklif bekleniyor...</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ── Dynamic Sales & Offer History Section ── */}
      <section className="border-t border-slate-200 dark:border-slate-800 pt-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="text-emerald-500 h-5 w-5 animate-pulse" /> Pazar Yeri Satış Geçmişi & İstatistikler
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Koleksiyonundaki ürünleri satarak kazandığın Dopamin kredileri ve genel ticaret özetin.
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Sales Summary Widgets */}
          <div className="space-y-4">
            {/* Total Sale Credits */}
            <div className="rounded-xl border border-slate-200 bg-card p-5 dark:border-slate-700 dark:bg-card-dark relative overflow-hidden">
              <div className="absolute right-0 bottom-0 translate-x-2 translate-y-2 opacity-5 text-slate-900 dark:text-white">
                <ArrowUpRight className="h-24 w-24" />
              </div>
              <p className="text-xs text-slate-500 font-semibold">Toplam Satış Kazancı</p>
              <h3 className="text-2xl font-black text-slate-950 dark:text-white mt-1.5 font-mono">
                {formatPrice(totalSalesCredits)}
              </h3>
              <p className="text-[10px] text-emerald-500 font-semibold flex items-center gap-0.5 mt-2">
                <ArrowUpRight className="h-3.5 w-3.5" />
                Hesabınıza anında aktarılan krediler
              </p>
            </div>

            {/* Best Sale */}
            <div className="rounded-xl border border-slate-200 bg-card p-5 dark:border-slate-700 dark:bg-card-dark relative overflow-hidden">
              <div className="absolute right-0 bottom-0 translate-x-2 translate-y-2 opacity-5 text-slate-900 dark:text-white">
                <Sparkles className="h-24 w-24 animate-spin-slow" />
              </div>
              <p className="text-xs text-slate-500 font-semibold">En Değerli Satışın</p>
              <h3 className="text-2xl font-black text-amber-500 mt-1.5 font-mono">
                {formatPrice(bestSale)}
              </h3>
              <p className="text-[10px] text-amber-600/80 dark:text-amber-400/80 flex items-center gap-0.5 mt-2">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                Tek bir tekliften elde edilen rekor tutar
              </p>
            </div>

            {/* Overall trade counts */}
            <div className="rounded-xl border border-slate-200 bg-card p-5 dark:border-slate-700 dark:bg-card-dark flex justify-between items-center">
              <div>
                <p className="text-xs text-slate-500 font-semibold">Başarıyla Satılan Ürünler</p>
                <h4 className="text-xl font-bold text-slate-800 dark:text-slate-200 mt-1">{soldItemsHistory.length} adet</h4>
              </div>
              <div className="h-10 w-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <CheckCircle className="h-5 w-5" />
              </div>
            </div>
          </div>

          {/* Sold Items Log */}
          <div className="md:col-span-2 rounded-xl border border-slate-200 bg-card p-5 dark:border-slate-700 dark:bg-card-dark flex flex-col justify-between max-h-[350px]">
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                <History className="h-4 w-4 text-slate-400" /> Son Satılan Parçalar ({soldItemsHistory.length})
              </h3>

              {soldItemsHistory.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs italic">
                  Henüz koleksiyonundan hiçbir ürünü satmadın. Teklifleri kabul ederek satış yapabilirsin.
                </div>
              ) : (
                <div className="space-y-2.5 overflow-y-auto max-h-[220px] pr-1 scrollbar-hide">
                  {soldItemsHistory.map((log) => {
                    const product = getProductById(log.productId)
                    const dateStr = new Date(log.soldAt).toLocaleDateString('tr-TR', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                    const colConfig = rarityColors[log.rarity] || rarityColors.common

                    return (
                      <div
                        key={log.id}
                        className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-2.5 dark:border-slate-800 dark:bg-slate-900/10 text-xs justify-between"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {product ? (
                            <img
                              src={product.images[0]}
                              alt=""
                              className="h-9 w-9 rounded object-cover bg-slate-100"
                            />
                          ) : (
                            <div className="h-9 w-9 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                              <Tag className="h-4.5 w-4.5 text-slate-400" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-slate-700 dark:text-slate-350 truncate">
                              {product?.name ?? 'Bilinmeyen Ürün'}
                            </p>
                            <p className="text-[9px] text-slate-400 flex items-center gap-1 mt-0.5">
                              <span className={`h-1.5 w-1.5 rounded-full ${colConfig.bg}`}></span>
                              <span>{colConfig.label} · Satış: {dateStr}</span>
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0 flex items-center gap-2">
                          <div className="text-right">
                            <p className="font-black text-emerald-600 dark:text-emerald-400 font-mono">
                              +{formatPrice(log.soldPrice)}
                            </p>
                            {log.modifier > 0 ? (
                              <span className="text-[8px] font-bold text-emerald-500">
                                +{log.modifier}% Kar
                              </span>
                            ) : log.modifier < 0 ? (
                              <span className="text-[8px] font-medium text-red-500">
                                {log.modifier}% Zarar
                              </span>
                            ) : (
                              <span className="text-[8px] text-slate-450">
                                Liste Fiyatı
                              </span>
                            )}
                          </div>
                          <ChevronRight className="h-4.5 w-4.5 text-slate-350 dark:text-slate-650" />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
