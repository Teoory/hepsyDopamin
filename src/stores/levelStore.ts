import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useLootBoxStore } from './lootboxStore'

export function getXpForLevel(level: number): number {
  return Math.floor(100 * Math.pow(1.25, level - 1))
}

interface LevelUpRewardInfo {
  oldLevel: number
  newLevel: number
}

interface LevelState {
  level: number
  currentXp: number
  totalXp: number
  lastLevelUpReward: LevelUpRewardInfo | null
  addXp: (amount: number) => void
  getProgress: () => number
  clearLevelUpReward: () => void
}

export const useLevelStore = create<LevelState>()(
  persist(
    (set, get) => ({
      level: 1,
      currentXp: 0,
      totalXp: 0,
      lastLevelUpReward: null,

      addXp: (amount) =>
        set((s) => {
          const oldLevel = s.level
          let level = s.level
          let currentXp = s.currentXp + amount
          const totalXp = s.totalXp + amount

          let xpToNext = getXpForLevel(level)
          while (currentXp >= xpToNext) {
            currentXp -= xpToNext
            level += 1
            xpToNext = getXpForLevel(level)
          }

          const levelGained = level > oldLevel

          if (levelGained) {
            const boxesToGrant = level - oldLevel
            // Add Basic Loot Boxes dynamically to prevent circular dependencies at load time
            setTimeout(() => {
              useLootBoxStore.getState().addBox('basic_box', boxesToGrant, true)
            }, 0)

            return {
              level,
              currentXp,
              totalXp,
              lastLevelUpReward: { oldLevel, newLevel: level },
            }
          }

          return { level, currentXp, totalXp }
        }),

      getProgress: () => {
        const { currentXp, level } = get()
        const xpToNext = getXpForLevel(level)
        return Math.min(100, Math.floor((currentXp / xpToNext) * 100))
      },

      clearLevelUpReward: () => set({ lastLevelUpReward: null }),
    }),
    { name: 'hepsydopamin-level' },
  ),
)
