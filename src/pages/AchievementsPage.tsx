import { useState } from 'react'
import { Trophy, Coins, Sparkles, Check, Lock, Star } from 'lucide-react'
import { useAchievementStore, ACHIEVEMENTS } from '@/stores/achievementStore'
import { useLevelStore } from '@/stores/levelStore'
import { useUserStore } from '@/stores/userStore'
import type { AchievementCategory } from '@/types'

const CATEGORY_TABS: { key: AchievementCategory; label: string }[] = [
  { key: 'purchases', label: 'Satın Alma' },
  { key: 'orders', label: 'Siparişler' },
  { key: 'login', label: 'Giriş' },
]

export function AchievementsPage() {
  const [activeTab, setActiveTab] = useState<AchievementCategory | null>(null)

  const { progress, claimReward, getCompletedCount, getTotalCount } =
    useAchievementStore()

  const filtered = activeTab
    ? ACHIEVEMENTS.filter((a) => a.category === activeTab)
    : ACHIEVEMENTS

  const completedCount = getCompletedCount()
  const totalCount = getTotalCount()

  const handleClaim = (id: string) => {
    const reward = claimReward(id)
    if (!reward) return
    useUserStore.getState().addCredits(reward.credits)
    useLevelStore.getState().addXp(reward.xp + 100)
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      {/* ── Header ── */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-500/10">
            <Trophy className="h-5 w-5 text-brand-500" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Başarımlar
            </h1>
            <p className="text-sm text-slate-500">
              {completedCount}/{totalCount} Tamamlandı
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
          <Star className="h-4 w-4" />
          %{totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0}
        </div>
      </div>

      {/* ── Category Tabs ── */}
      <div className="mb-6 flex gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab(null)}
          className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
            activeTab === null
              ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400'
              : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800'
          }`}
        >
          Tümü
        </button>
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400'
                : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Achievement Cards Grid ── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {filtered.map((achievement) => {
          const prog = progress[achievement.id] ?? {
            current: 0,
            completed: false,
            claimed: false,
          }
          const percent = Math.min(
            100,
            Math.round((prog.current / achievement.target) * 100),
          )
          const remaining = Math.max(0, achievement.target - prog.current)

          return (
            <div
              key={achievement.id}
              className={`rounded-xl border p-5 transition-shadow ${
                prog.claimed
                  ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/20'
                  : 'border-slate-200 bg-card dark:border-slate-700 dark:bg-card-dark'
              }`}
            >
              {/* Top row: icon + info */}
              <div className="flex items-start gap-4">
                <span className="text-3xl leading-none">{achievement.icon}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-slate-900 dark:text-white">
                    {achievement.title}
                  </h3>
                  <p className="mt-0.5 text-sm text-slate-500">
                    {achievement.description}
                  </p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-4">
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      prog.completed ? 'bg-emerald-500' : 'bg-brand-500'
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <p className="mt-1.5 text-xs font-medium text-slate-500">
                  {prog.current}/{achievement.target}
                </p>
              </div>

              {/* Bottom row: rewards + action */}
              <div className="mt-3 flex items-center justify-between">
                {/* Reward badges */}
                <div className="flex gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
                    <Coins className="h-3 w-3" />
                    {achievement.rewardCredits} Kredi
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2 py-0.5 text-xs font-medium text-purple-600 dark:bg-purple-500/10 dark:text-purple-400">
                    <Sparkles className="h-3 w-3" />
                    {achievement.rewardXp} XP
                  </span>
                </div>

                {/* Status / action */}
                {prog.claimed ? (
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                    <Check className="h-4 w-4" />
                    Tamamlandı
                  </span>
                ) : prog.completed ? (
                  <button
                    onClick={() => handleClaim(achievement.id)}
                    className="rounded-lg bg-emerald-500 px-3 py-1.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-600 active:scale-95"
                  >
                    Ödülü Al
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 text-sm text-slate-400">
                    <Lock className="h-3.5 w-3.5" />
                    {remaining} kaldı
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
