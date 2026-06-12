import { useState } from 'react'
import {
  Gift,
  Coins,
  Sparkles,
  Shield,
  Compass,
  Key,
  Check,
  AlertCircle,
  RefreshCw,
  Box,
  Flame,
  Copy,
  ShoppingBag,
  ArrowRight,
  X,
  Info
} from 'lucide-react'
import { useLootBoxStore } from '@/stores/lootboxStore'
import { useUserStore } from '@/stores/userStore'
import { useProductStore } from '@/stores/productStore'
import { useLevelStore } from '@/stores/levelStore'
import { formatCredits } from '@/utils/formatters'
import type { LootBoxType, ProductRarity, Product } from '@/types'

// Box visual and reward probabilities details
const BOX_DETAILS = [
  {
    id: 'basic_box' as LootBoxType,
    name: 'Klasik Loot Kutusu',
    price: 1000,
    icon: '📦',
    colorClass: 'from-blue-500 to-indigo-600 dark:from-blue-600 dark:to-indigo-700',
    borderClass: 'border-blue-100 dark:border-blue-900/40',
    shadowClass: 'shadow-blue-500/10 hover:shadow-blue-500/20 hover:border-blue-300 dark:hover:border-blue-700',
    rewards: [
      { type: 'İndirim Kuponu (%5, %10, %15)', probability: 60, icon: Gift },
      { type: 'Gizemli Ürün (Yaygın - Efsanevi)', probability: 40, icon: ShoppingBag }
    ],
    bgGlow: 'bg-blue-500/5',
    desc: 'Başlangıç için ideal. %60 şansla alışverişlerinde kullanabileceğin kuponlar, %40 şansla doğrudan koleksiyonuna eklenecek şık ürünler kazandırır.'
  },
  {
    id: 'premium_box' as LootBoxType,
    name: 'Seçkin Loot Kutusu',
    price: 5000,
    icon: '💎',
    colorClass: 'from-purple-500 to-pink-600 dark:from-purple-600 dark:to-pink-700',
    borderClass: 'border-purple-100 dark:border-purple-900/40',
    shadowClass: 'shadow-purple-500/10 hover:shadow-purple-500/20 hover:border-purple-300 dark:hover:border-purple-700',
    rewards: [
      { type: 'Büyük Kupon (%10, %20, %25, %30)', probability: 40, icon: Gift },
      { type: 'Gizemli Ürün (Yüksek Nadirlik Şansı)', probability: 60, icon: ShoppingBag }
    ],
    bgGlow: 'bg-purple-500/5',
    desc: 'Büyük kazançlar için! Ürün çıkma şansı %60\'a yükselir ve kupon indirim oranları çok daha tatmin edicidir.'
  },
  {
    id: 'legend_box' as LootBoxType,
    name: 'Efsanevi Loot Kutusu',
    price: 15000,
    icon: '👑',
    colorClass: 'from-amber-500 to-orange-600 dark:from-amber-600 dark:to-orange-700',
    borderClass: 'border-amber-100 dark:border-amber-900/40',
    shadowClass: 'shadow-amber-500/10 hover:shadow-amber-500/20 hover:border-amber-300 dark:hover:border-amber-700',
    rewards: [
      { type: 'Efsanevi Kupon (%25, %35, %50)', probability: 25, icon: Gift },
      { type: 'Nadir/Efsanevi Ürün (%75 İhtimal)', probability: 75, icon: ShoppingBag }
    ],
    bgGlow: 'bg-amber-500/5',
    desc: 'Gerçek dopamin patlaması! %75 şansla doğrudan koleksiyonuna eklenecek değerli ürünler veya %50\'ye varan devasa indirim kuponları.'
  }
]

const rarityColors: Record<ProductRarity, string> = {
  common: 'bg-slate-500 text-white',
  uncommon: 'bg-emerald-500 text-white',
  rare: 'bg-blue-500 text-white',
  epic: 'bg-purple-500 text-white',
  legendary: 'bg-amber-500 text-white animate-pulse',
}

const rarityLabels: Record<ProductRarity, string> = {
  common: 'Yaygın',
  uncommon: 'Sıradışı',
  rare: 'Nadir',
  epic: 'Epik',
  legendary: 'Efsanevi',
}

const rarityBorderGlow: Record<ProductRarity, string> = {
  common: 'border-slate-200 dark:border-slate-700 shadow-sm',
  uncommon: 'border-emerald-200 dark:border-emerald-800 shadow-emerald-500/10 shadow-md',
  rare: 'border-blue-300 dark:border-blue-800 shadow-blue-500/20 shadow-lg',
  epic: 'border-purple-300 dark:border-purple-800 shadow-purple-500/30 shadow-xl ring-2 ring-purple-500/10',
  legendary: 'border-amber-400 dark:border-amber-700 shadow-amber-500/40 shadow-2xl ring-2 ring-amber-500/20',
}

export default function LootBoxesPage() {
  const { unopenedBoxes, buyBox, openBox } = useLootBoxStore()
  const { credits } = useUserStore()
  const products = useProductStore((s) => s.products)
  const level = useLevelStore((s) => s.level)

  // Opening animation states
  const [isOpening, setIsOpening] = useState(false)
  const [activeBoxType, setActiveBoxType] = useState<LootBoxType | null>(null)
  const [chestState, setChestState] = useState<'closed' | 'shaking' | 'open'>('closed')
  const [rewardResult, setRewardResult] = useState<any>(null)
  const [openingError, setOpeningError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  const handleBuyBox = (boxType: LootBoxType, price: number, name: string) => {
    const success = buyBox(boxType, price)
    if (success) {
      showTemporaryMessage(`1 adet ${name} başarıyla satın alındı!`, 'success')
    } else {
      showTemporaryMessage('Yetersiz kredi bakiyesi!', 'error')
    }
  }

  const showTemporaryMessage = (text: string, type: 'success' | 'error') => {
    setMessage({ text, type })
    setTimeout(() => {
      setMessage(null)
    }, 3000)
  }

  const handleOpenBox = (boxType: LootBoxType) => {
    const unopenedCount = unopenedBoxes[boxType] ?? 0
    if (unopenedCount <= 0) {
      setOpeningError('Açmak için yeterli kutunuz bulunmuyor. Öncelikle mağazadan satın almalısınız!')
      return
    }

    setOpeningError(null)
    setRewardResult(null)
    setCopied(false)
    setActiveBoxType(boxType)
    setIsOpening(true)
    setChestState('shaking')

    // Sequence details:
    // 1. Shaking starts immediately (takes 1.5 seconds)
    // 2. Open chest state sets to open after 1.5s
    // 3. Show reward result after 1s (total 2.5s)
    setTimeout(() => {
      setChestState('open')
      
      setTimeout(() => {
        // Call the store action to perform the roll
        const result = openBox(boxType)
        if (result) {
          setRewardResult(result)
        } else {
          setOpeningError('Kutu açılırken bir hata oluştu.')
          setIsOpening(false)
        }
      }, 1000)
    }, 1500)
  }

  const handleCloseModal = () => {
    setIsOpening(false)
    setActiveBoxType(null)
    setChestState('closed')
    setRewardResult(null)
    setOpeningError(null)
    setCopied(false)
  }

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Find active box details for the modal
  const activeBoxDetails = BOX_DETAILS.find((b) => b.id === activeBoxType)

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* ── HEADER SECTION ── */}
      <header className="mb-8 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-card-dark sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-orange-600 shadow-md shadow-brand-500/20">
            <Box className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Loot Kutuları</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Kredilerinle şans kutuları al, kuponları veya özel nadirlikteki {products.length} farklı gizemli ürünü kap!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2.5 text-white shadow-md shadow-orange-500/20 sm:self-auto">
          <Coins className="h-5 w-5 animate-pulse text-amber-100" />
          <div>
            <div className="text-[10px] uppercase tracking-wider text-orange-100">Kredi Bakiyesi (Seviye {level})</div>
            <div className="text-lg font-black">{formatCredits(credits)} ₺</div>
          </div>
        </div>
      </header>

      {/* Global alert messages */}
      {message && (
        <div
          className={`fixed right-4 top-20 z-50 flex items-center gap-2.5 rounded-xl px-4 py-3.5 shadow-lg transition-all duration-300 animate-in fade-in slide-in-from-top-4 ${
            message.type === 'success'
              ? 'bg-emerald-500 text-white'
              : 'bg-red-500 text-white'
          }`}
        >
          {message.type === 'success' ? (
            <Check className="h-5 w-5 shrink-0" />
          ) : (
            <AlertCircle className="h-5 w-5 shrink-0" />
          )}
          <span className="text-sm font-semibold">{message.text}</span>
        </div>
      )}

      {/* ── INVENTORY SUMMARY ── */}
      <section className="mb-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
            <Shield className="h-4.5 w-4.5 text-brand-500" /> Envanterimdeki Kutular
          </h2>
          <button 
            type="button"
            onClick={() => window.location.reload()}
            title="Kutuları Yenile"
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:border-slate-800 dark:bg-card-dark dark:text-slate-400 dark:hover:bg-slate-900/50"
          >
            <RefreshCw className="h-3.5 w-3.5 transition-transform duration-500 hover:rotate-180" />
            Yenile
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {BOX_DETAILS.map((box) => {
            const count = unopenedBoxes[box.id] ?? 0
            return (
              <div
                key={`inv-${box.id}`}
                className="relative flex items-center gap-4 overflow-hidden rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-card-dark"
              >
                {/* Glow Background */}
                <div className={`absolute -right-4 -top-4 h-16 w-16 rounded-full opacity-10 blur-xl ${box.id === 'basic_box' ? 'bg-blue-500' : box.id === 'premium_box' ? 'bg-purple-500' : 'bg-amber-500'}`}></div>
                
                <span className="text-4xl">{box.icon}</span>
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-700 dark:text-slate-300 text-sm">{box.name}</h3>
                  <div className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">Kullanıma Hazır</div>
                </div>
                <div className="text-right">
                  <div className={`text-2xl font-black ${count > 0 ? 'text-brand-500' : 'text-slate-300 dark:text-slate-700'}`}>
                    {count}
                  </div>
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider">Adet</div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* ── BOXES SHOP GRID ── */}
      <section>
        <h2 className="mb-4 text-lg font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          <Compass className="h-4.5 w-4.5 text-brand-500" /> Kutu Mağazası
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {BOX_DETAILS.map((box) => {
            const ownedCount = unopenedBoxes[box.id] ?? 0
            const canAfford = credits >= box.price

            return (
              <div
                key={box.id}
                className={`group flex flex-col rounded-2xl border bg-white transition-all duration-300 dark:bg-card-dark ${box.borderClass} ${box.shadowClass}`}
              >
                {/* Card Header & Icon */}
                <div className={`relative flex h-32 items-center justify-center rounded-t-2xl bg-gradient-to-br p-6 text-white ${box.colorClass}`}>
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.15),transparent)]"></div>
                  <div className="relative text-6xl drop-shadow-md transition-transform duration-500 group-hover:scale-110">{box.icon}</div>
                  
                  {/* Badge for Owned Count */}
                  {ownedCount > 0 && (
                    <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-xs font-bold text-white backdrop-blur-md">
                      <Key className="h-3 w-3" /> {ownedCount} adet var
                    </span>
                  )}
                  {box.id === 'legend_box' && (
                    <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-red-500/80 px-2.5 py-1 text-[10px] font-black text-white uppercase tracking-wider backdrop-blur-md animate-pulse">
                      <Flame className="h-3 w-3 text-amber-200 fill-amber-200" /> Popüler
                    </span>
                  )}
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{box.name}</h3>
                    <div className="flex items-center gap-1 text-sm font-black text-amber-600 dark:text-amber-400">
                      <Coins className="h-4 w-4" />
                      {formatCredits(box.price)} ₺
                    </div>
                  </div>

                  <p className="mb-4 text-xs text-slate-500 dark:text-slate-400 leading-relaxed min-h-[48px]">
                    {box.desc}
                  </p>

                  {/* Rewards Probabilities */}
                  <div className="mb-6 space-y-2.5 rounded-xl bg-slate-50 p-3.5 dark:bg-slate-900/50">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1">
                      <Info className="h-3 w-3" /> Kazanma İhtimalleri
                    </div>
                    {box.rewards.map((reward, idx) => {
                      const IconComponent = reward.icon
                      return (
                        <div key={idx} className="flex items-center justify-between text-xs">
                          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                            <IconComponent className="h-3.5 w-3.5 text-slate-400" />
                            {reward.type}
                          </span>
                          <span className="font-extrabold text-slate-900 dark:text-white">
                            %{reward.probability}
                          </span>
                        </div>
                      )
                    })}
                  </div>

                  {/* Actions Grid */}
                  <div className="mt-auto grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleBuyBox(box.id, box.price, box.name)}
                      className={`flex items-center justify-center gap-1 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                        canAfford
                          ? 'bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                          : 'bg-slate-50 text-slate-400 cursor-not-allowed dark:bg-slate-900 dark:text-slate-600'
                      }`}
                    >
                      <Coins className="h-3.5 w-3.5" />
                      Satın Al
                    </button>
                    <button
                      onClick={() => handleOpenBox(box.id)}
                      disabled={ownedCount <= 0}
                      className={`flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white transition-all ${
                        ownedCount > 0
                          ? 'bg-gradient-to-r from-brand-500 to-orange-600 shadow-md shadow-brand-500/20 hover:from-brand-600 hover:to-orange-700 active:scale-95'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed dark:bg-slate-800/40 dark:text-slate-600'
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Aç
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* ── OPENING ANIMATION MODAL ── */}
      {isOpening && activeBoxDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md">
          <div className="relative flex w-full max-w-md flex-col items-center rounded-2xl bg-slate-900 p-8 text-center text-white border border-slate-800 shadow-2xl">
            
            {/* Close button - only visible if reward is showing or error exists */}
            {(rewardResult || openingError) && (
              <button
                onClick={handleCloseModal}
                className="absolute right-4 top-4 text-slate-400 hover:text-white transition-colors"
                aria-label="Kapat"
              >
                <X className="h-5 w-5" />
              </button>
            )}

            {/* Sub-Header: Active Box Info */}
            <div className="mb-4">
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-300">
                {activeBoxDetails.name} Açılıyor
              </span>
            </div>

            {/* Error display if something went wrong */}
            {openingError ? (
              <div className="my-6">
                <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-2" />
                <p className="text-sm text-red-400">{openingError}</p>
                <button
                  onClick={handleCloseModal}
                  className="mt-6 rounded-xl bg-slate-800 px-6 py-2.5 font-bold hover:bg-slate-700 transition-colors"
                >
                  Kapat
                </button>
              </div>
            ) : (
              <>
                {/* 1. Animation Visual Area */}
                {!rewardResult && (
                  <div className="my-10 flex flex-col items-center justify-center">
                    <div
                      className={`text-8xl select-none transition-all duration-300 ${
                        chestState === 'shaking' ? 'animate-chest-shake' : ''
                      }`}
                    >
                      {chestState === 'closed' || chestState === 'shaking' ? '🧳' : '🔓'}
                    </div>

                    {chestState === 'open' && (
                      <div className="absolute -z-10 animate-glow-pulse text-8xl opacity-60">
                        🌟
                      </div>
                    )}

                    <p className="mt-8 text-sm font-semibold tracking-wide text-slate-400 animate-pulse">
                      {chestState === 'shaking' ? 'Kutu sallanıyor...' : 'Kutu açılıyor!'}
                    </p>
                  </div>
                )}

                {/* 2. Reward Presentation */}
                {rewardResult && (
                  <div className="my-6 animate-reward-bounce w-full">
                    {/* Glowing background burst effect based on reward type */}
                    <div className="absolute inset-0 -z-10 flex items-center justify-center">
                      <div className={`h-48 w-48 rounded-full blur-3xl opacity-30 animate-pulse ${
                        rewardResult.type === 'coupon' 
                          ? 'bg-orange-500' 
                          : rewardResult.type === 'both'
                            ? 'bg-amber-500'
                            : rewardResult.rarity === 'legendary' 
                              ? 'bg-amber-500' 
                              : rewardResult.rarity === 'epic' 
                                ? 'bg-purple-500' 
                                : rewardResult.rarity === 'rare' 
                                  ? 'bg-blue-500' 
                                  : rewardResult.rarity === 'uncommon' 
                                    ? 'bg-emerald-500' 
                                    : 'bg-slate-500'
                      }`} />
                    </div>

                    {rewardResult.type === 'both' ? (
                      // BOTH REWARDS (guaranteed coupon + product)
                      <div className="flex flex-col items-center">
                        <div className="mb-2 text-center">
                          <h3 className="text-2xl font-black text-amber-400 flex items-center justify-center gap-1">
                            <Sparkles className="h-6 w-6 text-amber-500 animate-pulse" />
                            ÇİFTE ÖDÜL KAZANDINIZ!
                            <Sparkles className="h-6 w-6 text-amber-500 animate-pulse" />
                          </h3>
                          <p className="text-xs text-slate-300 mt-1">Efsanevi Kutu'dan hem kupon hem de ürün kazandınız!</p>
                        </div>

                        <div className="w-full grid gap-4 grid-cols-1 sm:grid-cols-2 mt-4">
                          {/* Left: Product Reward */}
                          <div className="rounded-xl border border-slate-700 bg-slate-800/40 p-4 flex flex-col items-center text-center">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Ürün Ödülü</span>
                            <div className={`relative overflow-hidden rounded-xl border-2 p-1 bg-slate-900 w-24 h-24 mb-3 ${rarityBorderGlow[rewardResult.reward.rarity as ProductRarity]}`}>
                              <img
                                src={rewardResult.reward.product.images[0]}
                                alt={rewardResult.reward.product.name}
                                className="h-full w-full object-cover rounded-lg"
                              />
                            </div>
                            <div className="text-sm font-bold text-white line-clamp-1">
                              {rewardResult.reward.product.name}
                            </div>
                            <span className={`mt-2 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${rarityColors[rewardResult.reward.rarity as ProductRarity]}`}>
                              {rarityLabels[rewardResult.reward.rarity as ProductRarity]}
                            </span>
                          </div>

                          {/* Right: Coupon Reward */}
                          <div className="rounded-xl border border-slate-700 bg-slate-800/40 p-4 flex flex-col items-center text-center justify-between">
                            <div className="w-full flex flex-col items-center">
                              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Kupon Ödülü</span>
                              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-red-500 text-white text-xl mb-2">
                                <Gift className="h-6 w-6 animate-bounce" />
                              </div>
                              <div className="text-base font-extrabold text-orange-400">
                                %{rewardResult.reward.coupon.discount} İndirim Kuponu
                              </div>
                              <p className="text-[10px] text-slate-400 mt-0.5">{rewardResult.reward.coupon.name}</p>
                            </div>

                            {/* Copy Coupon Code */}
                            <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-slate-900 p-1.5 w-full border border-slate-800">
                              <span className="flex-1 font-mono text-xs tracking-wider font-bold text-orange-300 text-center select-all truncate">
                                {rewardResult.reward.coupon.code}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopyCode(rewardResult.reward.coupon.code)}
                                className="flex items-center gap-1 rounded bg-orange-500 px-2 py-1 text-[10px] font-bold text-white hover:bg-orange-600 transition-all active:scale-95 shrink-0"
                              >
                                {copied ? (
                                  <>
                                    <Check className="h-3 w-3" />
                                    Ok
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" />
                                    Kopyala
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : rewardResult.type === 'coupon' ? (
                      // COUPON REWARD
                      <div className="flex flex-col items-center">
                        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-red-500 shadow-lg shadow-orange-500/20 text-white text-4xl mb-4">
                          <Gift className="h-10 w-10 animate-bounce" />
                        </div>

                        <h3 className="text-xl font-black text-orange-400">Tebrikler!</h3>
                        <p className="text-sm text-slate-300 mt-1">Sana harika bir kupon çıktı!</p>
                        
                        <div className="mt-4 text-3xl font-extrabold text-white">
                          %{rewardResult.reward.discount} İndirim Kuponu
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{rewardResult.reward.name}</p>

                        {/* Coupon Code Block */}
                        <div className="mt-6 flex items-center gap-2 rounded-xl bg-slate-800 p-2.5 w-full border border-slate-700">
                          <span className="flex-1 font-mono text-sm tracking-wider font-bold text-orange-300 text-center">
                            {rewardResult.reward.code}
                          </span>
                          <button
                            onClick={() => handleCopyCode(rewardResult.reward.code)}
                            className="flex items-center gap-1 rounded bg-orange-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-600 transition-all active:scale-95"
                          >
                            {copied ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                Kopyalandı
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                Kopyala
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    ) : (
                      // PRODUCT REWARD
                      (() => {
                        const productReward = rewardResult.reward as Product
                        return (
                          <div className="flex flex-col items-center">
                            <div className={`relative overflow-hidden rounded-2xl border-2 p-1.5 bg-slate-800 max-w-[180px] aspect-square mb-4 ${rarityBorderGlow[rewardResult.rarity as ProductRarity]}`}>
                              <img
                                src={productReward.images[0]}
                                alt={productReward.name}
                                className="h-full w-full object-cover rounded-xl"
                              />
                            </div>

                            <h3 className="text-xl font-black text-brand-500">Tebrikler!</h3>
                            <p className="text-sm text-slate-300 mt-1">Yeni bir ürün kazandın!</p>

                            <div className="mt-3 text-lg font-bold text-white line-clamp-1">
                              {productReward.name}
                            </div>

                            {/* Rarity badge matching the rolled rarity */}
                            <div className="mt-2 flex items-center justify-center gap-1.5">
                              <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${rarityColors[rewardResult.rarity as ProductRarity]}`}>
                                {rarityLabels[rewardResult.rarity as ProductRarity]}
                              </span>
                              <span className="text-xs text-slate-400 font-medium">
                                +{100} XP Kazandın
                              </span>
                            </div>

                            {/* Original value */}
                            <div className="mt-3 flex items-center justify-center gap-1 text-slate-400 text-sm">
                              <span>Piyasa Değeri:</span>
                              <span className="font-bold text-emerald-400">
                                {formatCredits(productReward.price)} ₺
                              </span>
                            </div>
                          </div>
                        )
                      })()
                    )}

                    {/* Dismiss Button */}
                    <button
                      onClick={handleCloseModal}
                      className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-orange-500 px-6 py-3 font-bold text-white shadow-lg shadow-brand-500/20 hover:from-brand-600 hover:to-orange-600 transition-all active:scale-98"
                    >
                      Harika! Devam Et
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
