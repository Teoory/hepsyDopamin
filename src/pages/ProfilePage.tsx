import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Trophy, Box, Calendar, Lock, TrendingUp, Target, Flame, ArrowRight, Sparkles, Award, Percent, History, Tag } from 'lucide-react'
import { ProfileCard } from '@/components/profile/ProfileCard'
import { ProductCard } from '@/components/product/ProductCard'
import { useUserStore } from '@/stores/userStore'
import { useProductStore } from '@/stores/productStore'
import { useLevelStore, getXpForLevel } from '@/stores/levelStore'
import { useAchievementStore, ACHIEVEMENTS } from '@/stores/achievementStore'
import { useDailyRewardStore } from '@/stores/dailyRewardStore'
import { useTaskStore } from '@/stores/taskStore'
import { useCollectionStore } from '@/stores/collectionStore'
import { useLootBoxStore } from '@/stores/lootboxStore'
import { useCollectionOfferStore } from '@/stores/collectionOfferStore'
import { formatPrice } from '@/utils/formatters'

const futureFeatures = [
  { icon: Calendar, label: 'Sezon Pass', desc: 'Özel sezon ödülleri' },
  { icon: Trophy, label: 'Liderlik Tablosu', desc: 'En iyi alışverişçiler' },
  { icon: Sparkles, label: 'Özel Etkinlikler', desc: 'Sınırlı süreli kampanyalar' },
  { icon: Box, label: 'Pazar Yeri', desc: 'Kullanıcılar arası ticaret' },
]

export function ProfilePage() {
  const { favorites, name, updateName } = useUserStore()
  const getProductById = useProductStore((s) => s.getProductById)

  const level = useLevelStore((s) => s.level)
  const currentXp = useLevelStore((s) => s.currentXp)
  const totalXp = useLevelStore((s) => s.totalXp)
  const xpToNext = getXpForLevel(level)
  const progress = useMemo(() => {
    return Math.min(100, Math.floor((currentXp / xpToNext) * 100))
  }, [currentXp, xpToNext])

  const achProgress = useAchievementStore((s) => s.progress)
  const completedAch = useMemo(() => {
    return Object.values(achProgress).filter((p) => p.completed).length
  }, [achProgress])
  const totalAch = ACHIEVEMENTS.length

  const streak = useDailyRewardStore((s) => s.streak)
  const totalClaimed = useDailyRewardStore((s) => s.totalClaimed)

  const tasks = useTaskStore((s) => s.tasks)
  const totalTasksCompleted = useTaskStore((s) => s.totalTasksCompleted)
  const getTasksCompleted = useMemo(() => {
    return () => tasks.filter((t) => t.completed).length
  }, [tasks])

  const collectedItems = useCollectionStore((s) => s.collectedItems)
  const collectionStats = useMemo(() => {
    return useCollectionStore.getState().getStats()
  }, [collectedItems])

  const offers = useCollectionOfferStore((s) => s.offers)
  const soldItemsHistory = useCollectionOfferStore((s) => s.soldItemsHistory)

  const activeOffersCount = useMemo(() => {
    const now = Date.now()
    return Object.values(offers).filter((o) => new Date(o.expiresAt).getTime() > now).length
  }, [offers])

  const potentialEarnings = useMemo(() => {
    const now = Date.now()
    return Object.values(offers)
      .filter((o) => new Date(o.expiresAt).getTime() > now)
      .reduce((sum, o) => sum + o.price, 0)
  }, [offers])

  const { highestValueProduct, highestValueItem } = useMemo(() => {
    if (collectedItems.length === 0) return { highestValueProduct: null, highestValueItem: null }
    const maxItem = collectedItems.reduce(
      (max, item) => (item.value > max.value ? item : max),
      collectedItems[0]
    )
    return {
      highestValueItem: maxItem,
      highestValueProduct: getProductById(maxItem.productId),
    }
  }, [collectedItems, getProductById])

  const recentlySold = useMemo(() => {
    return soldItemsHistory.slice(0, 3)
  }, [soldItemsHistory])
  
  const unopenedBoxes = useLootBoxStore((s) => s.unopenedBoxes)
  const openedBoxes = useLootBoxStore((s) => s.openedBoxes)
  const earnedCoupons = useLootBoxStore((s) => s.earnedCoupons)
  const totalLevelBoxesEarned = useLootBoxStore((s) => s.totalLevelBoxesEarned)

  const favoriteProducts = (favorites || [])
    .map((id) => getProductById(id))
    .filter(Boolean)

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-8">
      <ProfileCard />

      {/* Progression Stats Section */}
      <section>
        <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-brand-500" /> İlerleme İstatistikleri
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Level */}
          <div className="rounded-xl border border-slate-200 bg-card p-5 dark:border-slate-700 dark:bg-card-dark">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-amber-500 text-white">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900 dark:text-white">{level}</p>
                <p className="text-xs text-slate-500">Seviye</p>
              </div>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-700">
              <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-amber-500 transition-all" style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-1 text-[10px] text-slate-400">{currentXp}/{xpToNext} XP · Toplam: {totalXp} XP</p>
          </div>

          {/* Achievements */}
          <Link to="/achievements" className="rounded-xl border border-slate-200 bg-card p-5 transition-all hover:shadow-md dark:border-slate-700 dark:bg-card-dark">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 text-white">
                <Trophy className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900 dark:text-white">{completedAch}/{totalAch}</p>
                <p className="text-xs text-slate-500">Başarımlar</p>
              </div>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-700">
              <div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all" style={{ width: `${totalAch > 0 ? (completedAch / totalAch) * 100 : 0}%` }} />
            </div>
            <p className="mt-1 flex items-center gap-1 text-[10px] text-brand-500">
              Görüntüle <ArrowRight className="h-3 w-3" />
            </p>
          </Link>

          {/* Daily Streak */}
          <Link to="/daily-rewards" className="rounded-xl border border-slate-200 bg-card p-5 transition-all hover:shadow-md dark:border-slate-700 dark:bg-card-dark">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 text-white">
                <Flame className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900 dark:text-white">{streak}</p>
                <p className="text-xs text-slate-500">Gün Serisi</p>
              </div>
            </div>
            <p className="text-xs text-slate-500">Toplam {totalClaimed} ödül alındı</p>
            <p className="mt-1 flex items-center gap-1 text-[10px] text-brand-500">
              Görüntüle <ArrowRight className="h-3 w-3" />
            </p>
          </Link>

          {/* Tasks */}
          <Link to="/daily-rewards" className="rounded-xl border border-slate-200 bg-card p-5 transition-all hover:shadow-md dark:border-slate-700 dark:bg-card-dark">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 text-white">
                <Target className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900 dark:text-white">{getTasksCompleted()}/4</p>
                <p className="text-xs text-slate-500">Bugünkü Görevler</p>
              </div>
            </div>
            <p className="text-xs text-slate-500">Toplam {totalTasksCompleted} görev tamamlandı</p>
            <p className="mt-1 flex items-center gap-1 text-[10px] text-brand-500">
              Görüntüle <ArrowRight className="h-3 w-3" />
            </p>
          </Link>
        </div>
      </section>

      {/* Loot Box & Collection Expansion Sections */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Loot Box Inventory */}
        <section className="rounded-xl border border-slate-200 bg-card p-5 dark:border-slate-700 dark:bg-card-dark flex flex-col justify-between">
          <div>
            <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Box className="h-5 w-5 text-brand-500" /> Kutu Envanteri
            </h2>
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="text-center rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
                <span className="text-2xl">📦</span>
                <p className="text-xs font-semibold text-slate-500 mt-1">Basic Box</p>
                <p className="text-lg font-black text-slate-900 dark:text-white mt-0.5 font-mono">{unopenedBoxes.basic_box}</p>
              </div>
              <div className="text-center rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
                <span className="text-2xl">💎</span>
                <p className="text-xs font-semibold text-slate-500 mt-1">Premium</p>
                <p className="text-lg font-black text-slate-900 dark:text-white mt-0.5 font-mono">{unopenedBoxes.premium_box}</p>
              </div>
              <div className="text-center rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
                <span className="text-2xl">👑</span>
                <p className="text-xs font-semibold text-slate-500 mt-1">Legendary</p>
                <p className="text-lg font-black text-slate-900 dark:text-white mt-0.5 font-mono">{unopenedBoxes.legend_box}</p>
              </div>
            </div>
          </div>
          <div>
            <Link
              to="/lootboxes"
              className="flex items-center justify-center gap-2 rounded-xl bg-brand-500 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-600 w-full"
            >
              Kutuları Aç / Satın Al <ArrowRight className="h-4 w-4" />
            </Link>
            <div className="flex justify-between items-center text-xs text-slate-400 border-t border-slate-100 pt-3 mt-3 dark:border-slate-800">
              <span className="flex items-center gap-1"><History className="h-3.5 w-3.5" /> Seviye Kutuları: {totalLevelBoxesEarned}</span>
              <span>Açılan Toplam Kutu: {openedBoxes.basic_box + openedBoxes.premium_box + openedBoxes.legend_box}</span>
            </div>
          </div>
        </section>

        {/* Collection & Active Offers Summary */}
        <section className="rounded-xl border border-slate-200 bg-card p-5 dark:border-slate-700 dark:bg-card-dark flex flex-col justify-between space-y-4">
          <div>
            <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="h-5 w-5 text-brand-500" /> Pazar Yeri & Koleksiyon
            </h2>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="bg-slate-50 rounded-lg p-3 dark:bg-slate-800/50">
                <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Koleksiyon Değeri</p>
                <p className="text-base font-black text-amber-500 mt-1 font-mono">{formatPrice(collectionStats.totalValue)}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3 dark:bg-slate-800/50">
                <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Potansiyel Kazanç</p>
                <p className="text-base font-black text-emerald-500 mt-1 font-mono">{formatPrice(potentialEarnings)}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3 dark:bg-slate-800/50">
                <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Toplanan Parçalar</p>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-300 mt-1">{collectionStats.totalCollected} adet</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3 dark:bg-slate-800/50">
                <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Aktif Teklifler</p>
                <p className="text-sm font-bold text-slate-750 dark:text-slate-350 mt-1 flex items-center gap-1">
                  <Tag className="h-3.5 w-3.5 text-emerald-500" /> {activeOffersCount} teklif
                </p>
              </div>
            </div>
            
            {highestValueProduct && highestValueItem && (
              <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/20">
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">En Değerli Parça</p>
                <div className="mt-1 flex justify-between items-center">
                  <span className="font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[150px]">{highestValueProduct.name}</span>
                  <span className="font-bold text-amber-500 font-mono">{formatPrice(highestValueItem.value)}</span>
                </div>
              </div>
            )}
          </div>

          <Link
            to="/collection"
            className="flex items-center justify-center gap-2 rounded-xl border-2 border-brand-500 py-2.5 text-sm font-bold text-brand-600 transition-colors hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-950/20 w-full"
          >
            Koleksiyon & Teklifleri Gör <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </div>

      {/* Recently Sold Items Section */}
      {recentlySold.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-card p-5 dark:border-slate-700 dark:bg-card-dark">
          <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <History className="h-5 w-5 text-brand-500 animate-pulse" /> Son Satılan Ürünler
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {recentlySold.map((log) => {
              const product = getProductById(log.productId)
              return (
                <div
                  key={log.id}
                  className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-900/10 text-xs justify-between"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {product ? (
                      <img
                        src={product.images[0]}
                        alt=""
                        className="h-9 w-9 rounded object-cover shrink-0"
                      />
                    ) : (
                      <div className="h-9 w-9 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                        <Tag className="h-4.5 w-4.5 text-slate-400" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-bold text-slate-700 dark:text-slate-350 truncate">
                        {product?.name ?? 'Bilinmeyen Ürün'}
                      </p>
                      <p className="text-[9px] text-slate-400 mt-0.5">
                        {new Date(log.soldAt).toLocaleDateString('tr-TR')}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-emerald-600 dark:text-emerald-400 font-mono">
                      +{formatPrice(log.soldPrice)}
                    </p>
                    <span className="text-[8px] font-bold text-emerald-500">
                      {log.modifier > 0 ? `+${log.modifier}% Kar` : `${log.modifier}% Teklif`}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* Earned Coupons Section */}
      <section className="rounded-xl border border-slate-200 bg-card p-5 dark:border-slate-700 dark:bg-card-dark">
        <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Percent className="h-5 w-5 text-brand-500" /> Kazanılan İndirim Kuponları
        </h2>
        {earnedCoupons.length === 0 ? (
          <div className="py-6 text-center text-slate-400 text-sm">
            Henüz kazanılmış indirim kuponunuz bulunmuyor. Kutu açarak indirim kuponları kazanabilirsiniz!
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
            {earnedCoupons.map((coupon) => (
              <div
                key={coupon.id}
                className={`relative overflow-hidden rounded-xl border p-4 flex items-center gap-3 ${
                  coupon.used
                    ? 'border-slate-100 bg-slate-50/50 opacity-60 dark:border-slate-800 dark:bg-slate-900/20'
                    : 'border-emerald-200 bg-emerald-50/30 dark:border-emerald-900/20 dark:bg-emerald-950/10'
                }`}
              >
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                  coupon.used ? 'bg-slate-200 text-slate-500 dark:bg-slate-800' : 'bg-emerald-500 text-white'
                }`}>
                  <Percent className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0 font-sans">
                  <p className="font-bold text-slate-800 dark:text-slate-200 text-xs truncate">{coupon.name}</p>
                  <p className="font-mono text-[10px] text-slate-400 select-all tracking-wider mt-0.5">{coupon.code}</p>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  coupon.used ? 'bg-slate-105 text-slate-400 dark:bg-slate-800' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
                }`}>
                  {coupon.used ? 'Kullanıldı' : 'Aktif'}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Profile Settings */}
      <section>
        <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">
          Profil Ayarları
        </h2>
        <div className="rounded-xl border border-slate-200 bg-card p-4 dark:border-slate-700 dark:bg-card-dark">
          <label className="text-sm text-slate-500">Görünen Ad</label>
          <input
            type="text"
            value={name}
            onChange={(e) => updateName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
          />
        </div>
      </section>

      {/* Collected/Favorite products */}
      <section>
        <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">
          Favorilerim ({favoriteProducts.length})
        </h2>
        {favoriteProducts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 py-12 text-center dark:border-slate-700">
            <p className="text-slate-500">Henüz favorilere eklenmiş ürün yok</p>
            <p className="mt-1 text-sm text-slate-400">
              Ürünleri kalp simgesine tıklayarak favorilerinize ekleyebilirsiniz
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {favoriteProducts.map((product) => (
              product && <ProductCard key={product.id} product={product} showAddToCart={true} />
            ))}
          </div>
        )}
      </section>

      {/* Future features list */}
      <section>
        <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">
          Yakında Gelecek Özellikler
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {futureFeatures.map((feature) => (
            <div
              key={feature.label}
              className="relative overflow-hidden rounded-xl border border-slate-200 bg-card p-5 opacity-75 dark:border-slate-700 dark:bg-card-dark"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
                  <feature.icon className="h-5 w-5 text-slate-400" />
                </div>
                <div>
                  <h3 className="font-medium text-slate-700 dark:text-slate-300">
                    {feature.label}
                  </h3>
                  <p className="text-sm text-slate-500">{feature.desc}</p>
                </div>
              </div>
              <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-400 dark:bg-slate-800">
                <Lock className="h-3 w-3" />
                Yakında
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
