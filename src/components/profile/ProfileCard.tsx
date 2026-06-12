import { Coins, ShoppingBag, Trophy, Star, TrendingUp, Flame, Target } from 'lucide-react'
import { useUserStore } from '@/stores/userStore'
import { useLevelStore, getXpForLevel } from '@/stores/levelStore'
import { useAchievementStore } from '@/stores/achievementStore'
import { useDailyRewardStore } from '@/stores/dailyRewardStore'
import { useTaskStore } from '@/stores/taskStore'
import { formatCredits, formatPrice } from '@/utils/formatters'

const levelTitles: [number, string][] = [
  [50, 'Efsanevi Alışverişçi'],
  [30, 'Uzman Alışverişçi'],
  [20, 'Profesyonel Alışverişçi'],
  [10, 'Deneyimli Alışverişçi'],
  [5, 'Alışveriş Tutkunu'],
  [1, 'Yeni Müşteri'],
]

function getLevelTitle(level: number): string {
  for (const [minLevel, title] of levelTitles) {
    if (level >= minLevel) return title
  }
  return 'Yeni Müşteri'
}

export function ProfileCard() {
  const { name, avatar, credits, totalSpent, totalOrders } = useUserStore()
  const level = useLevelStore((s) => s.level)
  const currentXp = useLevelStore((s) => s.currentXp)
  const getProgress = useLevelStore((s) => s.getProgress)
  const xpToNext = getXpForLevel(level)
  const progress = getProgress()

  const getCompletedCount = useAchievementStore((s) => s.getCompletedCount)
  const getTotalCount = useAchievementStore((s) => s.getTotalCount)
  const streak = useDailyRewardStore((s) => s.streak)
  const getTasksCompleted = useTaskStore((s) => s.getCompletedCount)

  const stats = [
    { label: 'Kredi Bakiyesi', value: formatCredits(credits), icon: Coins, color: 'text-amber-500' },
    { label: 'Toplam Harcama', value: formatPrice(totalSpent), icon: ShoppingBag, color: 'text-brand-500' },
    { label: 'Sipariş Sayısı', value: totalOrders.toString(), icon: Trophy, color: 'text-purple-500' },
    { label: 'Başarımlar', value: `${getCompletedCount()}/${getTotalCount()}`, icon: Star, color: 'text-green-500' },
    { label: 'Günlük Seri', value: `${streak} gün`, icon: Flame, color: 'text-orange-500' },
    { label: 'Görev', value: `${getTasksCompleted()}/4`, icon: Target, color: 'text-teal-500' },
  ]

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-card dark:border-slate-700 dark:bg-card-dark">
      <div className="bg-gradient-to-r from-brand-500 to-brand-600 px-6 py-8">
        <div className="flex items-center gap-4">
          <img
            src={avatar}
            alt={name}
            className="h-20 w-20 rounded-full border-4 border-white/30 bg-white"
          />
          <div className="flex-1">
            <h2 className="text-xl font-bold text-white">{name}</h2>
            <div className="mt-1 flex items-center gap-2">
              <span className="flex items-center gap-1 rounded-full bg-white/20 px-3 py-0.5 text-xs font-medium text-white">
                <TrendingUp className="h-3 w-3" />
                Seviye {level}
              </span>
              <span className="rounded-full bg-white/20 px-3 py-0.5 text-xs font-medium text-white">
                {getLevelTitle(level)}
              </span>
            </div>

            {/* XP Progress Bar */}
            <div className="mt-3">
              <div className="h-2 rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all duration-700"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="mt-1 text-[10px] text-white/70">
                {currentXp} / {xpToNext} XP · %{Math.round(progress)} tamamlandı
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 p-6 sm:grid-cols-6">
        {stats.map((stat) => (
          <div key={stat.label} className="text-center">
            <stat.icon className={`mx-auto mb-2 h-5 w-5 ${stat.color}`} />
            <p className="text-lg font-bold text-slate-900 dark:text-white">
              {stat.value}
            </p>
            <p className="text-xs text-slate-500">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
