import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Percent,
  Clock,
  CheckCircle,
  Copy,
  Check,
  ArrowRight,
  AlertCircle,
  History,
} from 'lucide-react'
import { useCouponStore } from '@/stores/couponStore'
import { formatDate } from '@/utils/formatters'

// Helper to format remaining time
function formatDuration(ms: number): string {
  if (ms <= 0) return 'Süresi Doldu'
  const hours = Math.floor(ms / (1000 * 60 * 60))
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((ms % (1000 * 60)) / 1000)
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
}

export function CouponsPage() {
  const coupons = useCouponStore((s) => s.coupons)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [, setTick] = useState(0)

  // Live timer tick
  useEffect(() => {
    const timer = setInterval(() => {
      setTick((t) => t + 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const handleCopyCode = (id: string, code: string) => {
    navigator.clipboard.writeText(code)
    setCopiedId(id)
    setTimeout(() => {
      setCopiedId(null)
    }, 2000)
  }

  // Group coupons
  const now = Date.now()
  const activeCoupons = coupons.filter(
    (c) => !c.used && new Date(c.expiresAt).getTime() > now
  )
  const expiredCoupons = coupons.filter(
    (c) => !c.used && new Date(c.expiresAt).getTime() <= now
  )
  const usedCoupons = coupons.filter((c) => c.used)

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-8">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-10 translate-x-10 translate-y-10">
          <Percent className="h-64 w-64 rotate-12" />
        </div>
        <div className="relative z-10 max-w-xl space-y-2">
          <h1 className="text-2xl font-black tracking-tight">Kuponlarım & İndirimlerim</h1>
          <p className="text-sm text-emerald-100">
            Loot kutularını açarak kazandığınız tüm indirim kuponları burada depolanır. Sipariş verirken kupon kodlarını uygulayarak büyük indirimlerden yararlanabilirsiniz.
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Active Coupons List */}
        <div className="md:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="text-emerald-500 h-5 w-5" /> Aktif Kuponlar ({activeCoupons.length})
          </h2>

          {activeCoupons.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-12 text-center dark:border-slate-700 bg-card dark:bg-card-dark">
              <Percent className="mx-auto mb-3 h-10 w-10 text-slate-300 dark:text-slate-600" />
              <p className="text-slate-500 text-sm">Aktif indirim kuponunuz bulunmuyor.</p>
              <p className="text-xs text-slate-400 mt-1">Loot Kutuları sayfasından yeni kuponlar elde edebilirsiniz.</p>
              <Link
                to="/lootboxes"
                className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-brand-500 hover:text-brand-600"
              >
                Kutu Açmaya Git <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {activeCoupons.map((coupon) => {
                const expiresTime = new Date(coupon.expiresAt).getTime()
                const createdTime = new Date(coupon.createdAt).getTime()
                const timeLeft = expiresTime - now
                const totalDuration = expiresTime - createdTime
                const percentLeft = Math.max(0, Math.min(100, (timeLeft / totalDuration) * 100))

                return (
                  <div
                    key={coupon.id}
                    className="relative overflow-hidden rounded-xl border border-emerald-100 bg-emerald-50/10 p-5 dark:border-emerald-950/20 dark:bg-emerald-950/5 flex flex-col justify-between hover:shadow-md transition-shadow"
                  >
                    {/* Glow tag */}
                    <div className="absolute right-3 top-3 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                      %{coupon.discount} İndirim
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500 text-white">
                          <Percent className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-800 dark:text-slate-200 text-sm truncate">
                            {coupon.name}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            Kazanıldı: {formatDate(coupon.createdAt)}
                          </p>
                        </div>
                      </div>

                      {/* Code Area */}
                      <div className="flex items-center justify-between rounded-lg bg-slate-50 p-2.5 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                        <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300 select-all tracking-wider">
                          {coupon.code}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyCode(coupon.id, coupon.code)}
                          className="text-slate-400 hover:text-brand-500 p-1"
                          title="Kodu kopyala"
                        >
                          {copiedId === coupon.id ? (
                            <Check className="h-4 w-4 text-emerald-500" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </button>
                      </div>

                      {/* Expiration visual */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] text-slate-500 font-semibold">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDuration(timeLeft)}
                          </span>
                          <span>Kalan Süre</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-1000 ${
                              percentLeft < 20 ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${percentLeft}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <Link
                      to="/store"
                      className="mt-4 flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 py-2 text-xs font-bold transition-colors w-full"
                    >
                      Kuponu Kullan <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Coupons History Column */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <History className="text-slate-500 h-5 w-5" /> Kupon Geçmişi
          </h2>

          <div className="rounded-xl border border-slate-200 bg-card p-5 dark:border-slate-700 dark:bg-card-dark space-y-4 max-h-[500px] overflow-y-auto scrollbar-hide">
            {usedCoupons.length === 0 && expiredCoupons.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">Kullanılmış veya süresi dolmuş kupon kaydı bulunmuyor.</p>
            ) : (
              <div className="space-y-3">
                {/* Used */}
                {usedCoupons.map((coupon) => (
                  <div
                    key={coupon.id}
                    className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/40 p-3 opacity-70 dark:border-slate-800 dark:bg-slate-900/10"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-200 text-slate-500 dark:bg-slate-800">
                      <CheckCircle className="h-4 w-4 text-emerald-500" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">
                        {coupon.name}
                      </p>
                      <p className="text-[9px] text-slate-400 font-mono mt-0.5">
                        {coupon.code}
                      </p>
                    </div>
                    <span className="shrink-0 rounded bg-emerald-100/50 dark:bg-emerald-950/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                      Kullanıldı
                    </span>
                  </div>
                ))}

                {/* Expired */}
                {expiredCoupons.map((coupon) => (
                  <div
                    key={coupon.id}
                    className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/40 p-3 opacity-60 dark:border-slate-800 dark:bg-slate-900/10"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-200 text-slate-500 dark:bg-slate-800">
                      <AlertCircle className="h-4 w-4 text-red-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">
                        {coupon.name}
                      </p>
                      <p className="text-[9px] text-slate-400 font-mono mt-0.5">
                        {coupon.code}
                      </p>
                    </div>
                    <span className="shrink-0 rounded bg-red-100/50 dark:bg-red-950/20 px-1.5 py-0.5 text-[9px] font-bold text-red-500 dark:text-red-400 animate-pulse">
                      Süresi Doldu
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
