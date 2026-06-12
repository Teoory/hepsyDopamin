import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { DailyReward } from '@/types'
import { useLootBoxStore } from './lootboxStore'

export const REWARD_CYCLE: DailyReward[] = [
  { day: 1, credits: 150, xp: 40 },
  { day: 2, credits: 300, xp: 60 },
  { day: 3, credits: 525, xp: 90 },
  { day: 4, credits: 750, xp: 120 },
  { day: 5, credits: 1125, xp: 150 },
  { day: 6, credits: 1500, xp: 190 },
  { day: 7, credits: 3750, xp: 375, bonus: 'Basic Loot Box' },
]

interface DailyRewardState {
  streak: number
  lastClaimDate: string | null
  totalClaimed: number
  claimHistory: string[]
  canClaim: () => boolean
  claimReward: () => DailyReward | null
  getCurrentReward: () => DailyReward
  getTimeUntilNextClaim: () => number
}

export const useDailyRewardStore = create<DailyRewardState>()(
  persist(
    (set, get) => ({
      streak: 0,
      lastClaimDate: null,
      totalClaimed: 0,
      claimHistory: [],

      canClaim: () => {
        const { lastClaimDate } = get()
        if (!lastClaimDate) return true
        const elapsed = Date.now() - new Date(lastClaimDate).getTime()
        return elapsed >= 24 * 60 * 60 * 1000
      },

      claimReward: () => {
        const state = get()
        if (!state.canClaim()) return null

        const now = new Date()
        let newStreak = state.streak + 1

        if (state.lastClaimDate) {
          const elapsed = now.getTime() - new Date(state.lastClaimDate).getTime()
          if (elapsed > 48 * 60 * 60 * 1000) {
            newStreak = 1
          }
        }

        const reward = REWARD_CYCLE[(newStreak - 1) % 7]

        // Grant loot box if day 7
        if (reward.day === 7) {
          useLootBoxStore.getState().addBox('basic_box', 1)
        }

        set({
          streak: newStreak,
          lastClaimDate: now.toISOString(),
          totalClaimed: state.totalClaimed + 1,
          claimHistory: [...state.claimHistory, now.toISOString()],
        })

        return reward
      },

      getCurrentReward: () => {
        const { streak } = get()
        return REWARD_CYCLE[streak % 7]
      },

      getTimeUntilNextClaim: () => {
        const { lastClaimDate } = get()
        if (!lastClaimDate) return 0
        const elapsed = Date.now() - new Date(lastClaimDate).getTime()
        const remaining = 24 * 60 * 60 * 1000 - elapsed
        return remaining > 0 ? remaining : 0
      },
    }),
    { name: 'hepsydopamin-daily-rewards' },
  ),
)
