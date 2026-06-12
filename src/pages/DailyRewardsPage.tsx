import { useState, useEffect } from 'react'
import {
  Gift,
  Flame,
  Clock,
  Check,
  Coins,
  Sparkles,
  Target,
  ArrowRight,
  Lock,
} from 'lucide-react'
import { useDailyRewardStore, REWARD_CYCLE } from '@/stores/dailyRewardStore'
import { useTaskStore } from '@/stores/taskStore'
import { useLevelStore } from '@/stores/levelStore'
import { useUserStore } from '@/stores/userStore'
import { formatCredits } from '@/utils/formatters'

export function DailyRewardsPage() {
  const { streak, canClaim, claimReward, getCurrentReward } =
    useDailyRewardStore()
  const { tasks, claimTask, getCompletedCount, resetIfNewDay } = useTaskStore()
  const addXp = useLevelStore((s) => s.addXp)
  const addCredits = useUserStore((s) => s.addCredits)

  const [countdown, setCountdown] = useState('')

  // Reset tasks on new day
  useEffect(() => {
    resetIfNewDay()
  }, [resetIfNewDay])

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      const ms = useDailyRewardStore.getState().getTimeUntilNextClaim()
      if (ms <= 0) {
        setCountdown('')
        return
      }
      const h = Math.floor(ms / 3600000)
      const m = Math.floor((ms % 3600000) / 60000)
      const s = Math.floor((ms % 60000) / 1000)
      setCountdown(
        `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`,
      )
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const currentReward = getCurrentReward()
  const isClaimable = canClaim()
  const currentDayIndex = streak % 7

  function handleClaimReward() {
    const reward = claimReward()
    if (reward) {
      addCredits(reward.credits)
      addXp(reward.xp)
      addXp(10) // daily login XP bonus
    }
  }

  function handleClaimTask(taskId: string) {
    const reward = claimTask(taskId)
    if (reward) {
      addCredits(reward.credits)
      addXp(reward.xp)
    }
  }

  function getDayState(index: number): 'claimed' | 'current' | 'locked' {
    if (index < currentDayIndex) return 'claimed'
    if (index === currentDayIndex) return 'current'
    return 'locked'
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      {/* ── Section 1: Daily Reward Calendar ── */}
      <section>
        {/* Header */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-orange-600 shadow-lg shadow-brand-500/25">
              <Gift className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                Günlük Ödüller
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Her gün giriş yap, ödül kazan
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-50 to-amber-50 px-4 py-2 dark:from-orange-950/40 dark:to-amber-950/40">
            <Flame className="h-5 w-5 text-brand-500" />
            <span className="font-bold text-brand-500">
              {streak} Gün Serisi
            </span>
          </div>
        </div>

        {/* 7-Day Calendar Grid */}
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
          {REWARD_CYCLE.map((reward, index) => {
            const state = getDayState(index)

            return (
              <div
                key={reward.day}
                className={`relative flex flex-col items-center rounded-xl border p-3 text-center transition-all ${
                  state === 'claimed'
                    ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30'
                    : state === 'current'
                      ? 'border-brand-300 bg-brand-50 shadow-lg shadow-brand-500/20 dark:border-brand-600 dark:bg-brand-950/30'
                      : 'border-slate-200 bg-slate-50 opacity-50 dark:border-slate-700 dark:bg-slate-800/50'
                }`}
              >
                {/* Pulsing glow for current day */}
                {state === 'current' && (
                  <div className="absolute inset-0 animate-pulse rounded-xl border-2 border-brand-400/50" />
                )}

                {/* Day label */}
                <span
                  className={`text-xs font-semibold ${
                    state === 'claimed'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : state === 'current'
                        ? 'text-brand-600 dark:text-brand-400'
                        : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  Gün {reward.day}
                </span>

                {/* Icon area */}
                <div className="my-2">
                  {state === 'claimed' ? (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500">
                      <Check className="h-4 w-4 text-white" />
                    </div>
                  ) : state === 'current' ? (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600">
                      <Sparkles className="h-4 w-4 text-white" />
                    </div>
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700">
                      <Lock className="h-4 w-4 text-slate-400 dark:text-slate-500" />
                    </div>
                  )}
                </div>

                {/* Credit amount */}
                <span
                  className={`text-sm font-bold ${
                    state === 'claimed'
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : state === 'current'
                        ? 'text-brand-700 dark:text-brand-300'
                        : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {formatCredits(reward.credits)} ₺
                </span>

                {/* XP amount */}
                <span
                  className={`text-[11px] font-medium ${
                    state === 'claimed'
                      ? 'text-emerald-500 dark:text-emerald-500'
                      : state === 'current'
                        ? 'text-brand-500'
                        : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  +{reward.xp} XP
                </span>
              </div>
            )
          })}
        </div>

        {/* Claim Button */}
        <div className="mt-6">
          {isClaimable ? (
            <button
              onClick={handleClaimReward}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-brand-500 to-orange-600 px-6 py-4 font-bold text-white shadow-lg shadow-brand-500/30 transition-all hover:shadow-xl hover:shadow-brand-500/40 active:scale-[0.98]"
            >
              <Gift className="h-5 w-5" />
              <span>Günlük Ödülü Al</span>
              <span className="rounded-full bg-white/20 px-3 py-0.5 text-sm">
                {formatCredits(currentReward.credits)} ₺ + {currentReward.xp}{' '}
                XP
              </span>
            </button>
          ) : (
            <button
              disabled
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-slate-100 px-6 py-4 font-medium text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500"
            >
              <Clock className="h-5 w-5" />
              <span>Sonraki ödül: {countdown || '...'}</span>
            </button>
          )}
        </div>
      </section>

      {/* ── Section 2: Daily Tasks ── */}
      <section className="mt-10">
        {/* Tasks Header */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/25">
              <Target className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Günlük Görevler
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {getCompletedCount()}/{tasks.length} görev tamamlandı
              </p>
            </div>
          </div>
        </div>

        {/* Task Cards */}
        <div className="space-y-3">
          {tasks.map((task) => {
            const progress = Math.min(
              100,
              Math.floor((task.current / task.target) * 100),
            )

            return (
              <div
                key={task.id}
                className={`flex items-center gap-4 rounded-xl border p-4 transition-all ${
                  task.claimed
                    ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-800/50 dark:bg-emerald-950/20'
                    : 'border-slate-200 bg-card hover:border-slate-300 dark:border-slate-700 dark:bg-card-dark dark:hover:border-slate-600'
                }`}
              >
                {/* Task Icon */}
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                    task.claimed
                      ? 'bg-emerald-100 dark:bg-emerald-900/40'
                      : task.completed
                        ? 'bg-brand-100 dark:bg-brand-900/40'
                        : 'bg-slate-100 dark:bg-slate-800'
                  }`}
                >
                  {task.claimed ? (
                    <Check className="h-5 w-5 text-emerald-500" />
                  ) : (
                    <Target
                      className={`h-5 w-5 ${task.completed ? 'text-brand-500' : 'text-slate-400'}`}
                    />
                  )}
                </div>

                {/* Task Info */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <h3
                      className={`text-sm font-semibold ${
                        task.claimed
                          ? 'text-emerald-700 line-through dark:text-emerald-400'
                          : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {task.title}
                    </h3>
                    <span className="ml-2 shrink-0 text-xs text-slate-400 dark:text-slate-500">
                      {task.current}/{task.target}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        task.claimed
                          ? 'bg-emerald-500'
                          : task.completed
                            ? 'bg-brand-500'
                            : 'bg-gradient-to-r from-brand-400 to-brand-500'
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  {/* Reward Badges */}
                  <div className="mt-2 flex items-center gap-3">
                    <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <Coins className="h-3 w-3" />
                      {formatCredits(task.rewardCredits)} ₺
                    </span>
                    <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <Sparkles className="h-3 w-3" />+{task.rewardXp} XP
                    </span>
                  </div>
                </div>

                {/* Action */}
                <div className="shrink-0">
                  {task.completed && !task.claimed ? (
                    <button
                      onClick={() => handleClaimTask(task.id)}
                      className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-brand-500 to-orange-600 px-3 py-2 text-xs font-bold text-white shadow-md shadow-brand-500/20 transition-all hover:shadow-lg hover:shadow-brand-500/30 active:scale-95"
                    >
                      Ödülü Al
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : task.claimed ? (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/40">
                      <Check className="h-4 w-4 text-emerald-500" />
                    </div>
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
