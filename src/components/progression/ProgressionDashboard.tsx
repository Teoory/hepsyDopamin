import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  TrendingUp,
  Trophy,
  Gift,
  Target,
  Flame,
  ArrowRight,
  Sparkles,
  Award,
  Box,
} from 'lucide-react'
import { useLevelStore, getXpForLevel } from '@/stores/levelStore'
import { useAchievementStore, ACHIEVEMENTS } from '@/stores/achievementStore'
import { useDailyRewardStore } from '@/stores/dailyRewardStore'
import { useTaskStore } from '@/stores/taskStore'
import { useCollectionStore } from '@/stores/collectionStore'
import { useLootBoxStore } from '@/stores/lootboxStore'
import { formatPrice } from '@/utils/formatters'

export function ProgressionDashboard() {
  const level = useLevelStore((s) => s.level)
  const currentXp = useLevelStore((s) => s.currentXp)
  
  const xpToNext = useMemo(() => getXpForLevel(level), [level])
  const progress = useMemo(() => {
    return Math.min(100, Math.floor((currentXp / xpToNext) * 100))
  }, [currentXp, xpToNext])

  const achProgress = useAchievementStore((s) => s.progress)
  const completedAch = useMemo(() => {
    return Object.values(achProgress).filter((p) => p.completed).length
  }, [achProgress])
  const totalAch = ACHIEVEMENTS.length
  const achPercent = useMemo(() => {
    return totalAch > 0 ? Math.round((completedAch / totalAch) * 100) : 0
  }, [completedAch, totalAch])

  const streak = useDailyRewardStore((s) => s.streak)
  const lastClaimDate = useDailyRewardStore((s) => s.lastClaimDate)
  const claimAvailable = useMemo(() => {
    if (!lastClaimDate) return true
    const elapsed = Date.now() - new Date(lastClaimDate).getTime()
    return elapsed >= 24 * 60 * 60 * 1000
  }, [lastClaimDate])

  const tasks = useTaskStore((s) => s.tasks)
  const tasksCompleted = useMemo(() => {
    return tasks.filter((t) => t.completed).length
  }, [tasks])

  const collectedItems = useCollectionStore((s) => s.collectedItems)
  const collectionStats = useMemo(() => {
    return useCollectionStore.getState().getStats()
  }, [collectedItems])

  const unopenedBoxes = useLootBoxStore((s) => s.unopenedBoxes)
  const totalUnopened = useMemo(() => {
    return (unopenedBoxes.basic_box ?? 0) + (unopenedBoxes.premium_box ?? 0) + (unopenedBoxes.legend_box ?? 0)
  }, [unopenedBoxes])

  return (
    <section className="mt-8">
      <div className="mb-4 flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-brand-500" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          İlerleme Durumu
        </h2>
      </div>

      <div className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        {/* Level Widget */}
        <Link
          to="/profile"
          className="group rounded-xl border border-slate-200 bg-card p-4 transition-all hover:shadow-md hover:border-brand-300 dark:border-slate-700 dark:bg-card-dark dark:hover:border-brand-600"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-amber-500 text-white">
              <TrendingUp className="h-4 w-4" />
            </div>
            <span className="text-2xl font-black text-brand-600 dark:text-brand-400">
              {level}
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Seviye</p>
          <div className="mt-2 h-1.5 rounded-full bg-slate-100 dark:bg-slate-700">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-500 to-amber-500 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-1 text-[10px] text-slate-400">
            {currentXp}/{xpToNext} XP
          </p>
        </Link>

        {/* Collection Widget */}
        <Link
          to="/collection"
          className="group rounded-xl border border-slate-200 bg-card p-4 transition-all hover:shadow-md hover:border-amber-300 dark:border-slate-700 dark:bg-card-dark dark:hover:border-amber-600"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-amber-550 to-amber-650 text-white">
              <Award className="h-4 w-4" />
            </div>
            <span className="text-lg font-bold text-slate-600 dark:text-slate-300">
              {collectionStats.totalCollected}
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Koleksiyon</p>
          <p className="mt-2 text-[10px] text-amber-550 font-semibold truncate">
            {formatPrice(collectionStats.totalValue)}
          </p>
        </Link>

        {/* Loot Box Widget */}
        <Link
          to="/lootboxes"
          className="group rounded-xl border border-slate-200 bg-card p-4 transition-all hover:shadow-md hover:border-brand-300 dark:border-slate-700 dark:bg-card-dark dark:hover:border-brand-600"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand-400 to-brand-600 text-white">
              <Box className="h-4 w-4" />
            </div>
            <span className="text-lg font-bold text-slate-600 dark:text-slate-300">
              {totalUnopened}
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Kutularım</p>
          {totalUnopened > 0 ? (
            <div className="mt-2 flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400">
              Kutun var!
            </div>
          ) : (
            <p className="mt-2 text-[10px] text-slate-400">
              Kutu Satın Al
            </p>
          )}
        </Link>

        {/* Achievement Widget */}
        <Link
          to="/achievements"
          className="group rounded-xl border border-slate-200 bg-card p-4 transition-all hover:shadow-md hover:border-purple-300 dark:border-slate-700 dark:bg-card-dark dark:hover:border-purple-600"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 text-white">
              <Trophy className="h-4 w-4" />
            </div>
            <span className="text-lg font-bold text-slate-600 dark:text-slate-300">
              {completedAch}/{totalAch}
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Başarımlar</p>
          <div className="mt-2 h-1.5 rounded-full bg-slate-100 dark:bg-slate-700">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500"
              style={{ width: `${achPercent}%` }}
            />
          </div>
          <p className="mt-1 text-[10px] text-slate-400 font-medium">
            %{achPercent} tamamlandı
          </p>
        </Link>

        {/* Daily Reward Widget */}
        <Link
          to="/daily-rewards"
          className="group rounded-xl border border-slate-200 bg-card p-4 transition-all hover:shadow-md hover:border-orange-300 dark:border-slate-700 dark:bg-card-dark dark:hover:border-orange-600"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-orange-400 to-red-500 text-white">
              <Gift className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-1">
              <Flame className="h-4 w-4 text-orange-500" />
              <span className="text-lg font-bold text-orange-600 dark:text-orange-400">
                {streak}
              </span>
            </div>
          </div>
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Günlük Ödül</p>
          {claimAvailable ? (
            <div className="mt-2 flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400">
              Ödül hazır!
            </div>
          ) : (
            <p className="mt-2 text-[10px] text-slate-400">
              {streak} gün seri
            </p>
          )}
        </Link>

        {/* Task Widget */}
        <Link
          to="/daily-rewards"
          className="group rounded-xl border border-slate-200 bg-card p-4 transition-all hover:shadow-md hover:border-emerald-300 dark:border-slate-700 dark:bg-card-dark dark:hover:border-emerald-600"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 text-white">
              <Target className="h-4 w-4" />
            </div>
            <span className="text-lg font-bold text-slate-600 dark:text-slate-300">
              {tasksCompleted}/{tasks.length}
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Görevler</p>
          <div className="mt-2 h-1.5 rounded-full bg-slate-100 dark:bg-slate-700">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
              style={{ width: `${tasks.length > 0 ? (tasksCompleted / tasks.length) * 100 : 0}%` }}
            />
          </div>
          <p className="mt-1 flex items-center gap-1 text-[10px] text-brand-500">
            Görüntüle <ArrowRight className="h-3 w-3" />
          </p>
        </Link>
      </div>
    </section>
  )
}
