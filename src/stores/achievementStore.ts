import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AchievementDefinition, AchievementProgress } from '@/types'

export const ACHIEVEMENTS: AchievementDefinition[] = [
  // ── Purchases ──
  {
    id: 'first_purchase',
    title: 'İlk Alışveriş',
    description: 'İlk ürününü satın al.',
    category: 'purchases',
    target: 1,
    rewardCredits: 500, // Doubled (was 250)
    rewardXp: 500, // Doubled (was 250)
    icon: '🛍️',
  },
  {
    id: 'shopaholic_10',
    title: 'Alışveriş Tutkunu',
    description: '10 ürün satın al.',
    category: 'purchases',
    target: 10,
    rewardCredits: 2500, // Doubled (was 1250)
    rewardXp: 1250, // Doubled (was 625)
    icon: '🛒',
  },
  {
    id: 'shopaholic_50',
    title: 'Alışveriş Uzmanı',
    description: '50 ürün satın al.',
    category: 'purchases',
    target: 50,
    rewardCredits: 7500, // Doubled (was 3750)
    rewardXp: 2500, // Doubled (was 1250)
    icon: '💎',
  },

  // ── Orders ──
  {
    id: 'delivery_1',
    title: 'Paket Geldi',
    description: 'İlk kargonuzu teslim alın.',
    category: 'orders',
    target: 1,
    rewardCredits: 750, // Doubled (was 375)
    rewardXp: 500, // Doubled (was 250)
    icon: '📦',
  },
  {
    id: 'delivery_25',
    title: 'Koleksiyoncu',
    description: '25 kargo teslim alın.',
    category: 'orders',
    target: 25,
    rewardCredits: 5000, // Doubled (was 2500)
    rewardXp: 2500, // Doubled (was 1250)
    icon: '🏆',
  },

  // ── Login ──
  {
    id: 'login_7',
    title: 'Haftalık Ziyaretçi',
    description: '7 gün giriş yapın.',
    category: 'login',
    target: 7,
    rewardCredits: 1500, // Doubled (was 750)
    rewardXp: 750, // Doubled (was 375)
    icon: '📅',
  },
  {
    id: 'login_30',
    title: 'Sadık Müşteri',
    description: '30 gün giriş yapın.',
    category: 'login',
    target: 30,
    rewardCredits: 7500, // Doubled (was 3750)
    rewardXp: 3750, // Doubled (was 1875)
    icon: '👑',
  },

  // ── Collection & Sales ──
  {
    id: 'collection_first',
    title: 'İlk Koleksiyon Parçası',
    description: 'Koleksiyonuna ilk ürününü ekle.',
    category: 'collection',
    target: 1,
    rewardCredits: 1000, // Doubled (was 500)
    rewardXp: 300, // Doubled (was 150)
    icon: '📁',
  },
  {
    id: 'collection_10',
    title: 'Koleksiyon Meraklısı',
    description: 'Koleksiyonunda 10 farklı ürün topla.',
    category: 'collection',
    target: 10,
    rewardCredits: 3000, // Doubled (was 1500)
    rewardXp: 600, // Doubled (was 300)
    icon: '🗂️',
  },
  {
    id: 'collection_50',
    title: 'Usta Koleksiyoncu',
    description: 'Koleksiyonunda 50 farklı ürün topla.',
    category: 'collection',
    target: 50,
    rewardCredits: 10000, // Doubled (was 5000)
    rewardXp: 1500, // Doubled (was 750)
    icon: '🏛️',
  },
  {
    id: 'rare_first',
    title: 'Nadir Avcısı',
    description: 'İlk Nadir (Rare) seviye ürününü elde et.',
    category: 'collection',
    target: 1,
    rewardCredits: 1500, // Doubled (was 750)
    rewardXp: 500, // Doubled (was 250)
    icon: '🔵',
  },
  {
    id: 'epic_first',
    title: 'Epik Avcısı',
    description: 'İlk Epik (Epic) seviye ürününü elde et.',
    category: 'collection',
    target: 1,
    rewardCredits: 3000, // Doubled (was 1500)
    rewardXp: 800, // Doubled (was 400)
    icon: '🟣',
  },
  {
    id: 'legendary_first',
    title: 'Efsane Avcısı',
    description: 'İlk Efsanevi (Legendary) seviye ürününü elde et.',
    category: 'collection',
    target: 1,
    rewardCredits: 10000, // Doubled (was 5000)
    rewardXp: 2000, // Doubled (was 1000)
    icon: '🟡',
  },

  // ── New Sales Achievements ──
  {
    id: 'first_sale',
    title: 'İlk Satış',
    description: 'Koleksiyonundaki bir ürün için gelen teklifi kabul et.',
    category: 'collection',
    target: 1,
    rewardCredits: 2000, // Base 1000 * 2 multiplier
    rewardXp: 400, // Base 200 * 2 multiplier
    icon: '🤝',
  },
  {
    id: 'sales_10',
    title: 'Tüccar',
    description: 'Koleksiyonundan 10 ürün sat.',
    category: 'collection',
    target: 10,
    rewardCredits: 10000, // Base 5000 * 2 multiplier
    rewardXp: 1500, // Base 750 * 2 multiplier
    icon: '⚖️',
  },
  {
    id: 'profit_hunter',
    title: 'Kâr Avcısı',
    description: '+25% teklifli bir satış yap.',
    category: 'collection',
    target: 1,
    rewardCredits: 6000, // Base 3000 * 2 multiplier
    rewardXp: 1000, // Base 500 * 2 multiplier
    icon: '📈',
  },
]

interface AchievementState {
  progress: Record<string, AchievementProgress>
  incrementProgress: (achievementId: string, amount?: number) => void
  recalculateCollectionAchievements: (stats: {
    totalValue: number
    totalCollected: number
    uniqueCount: number
    duplicateCount: number
    rarityCounts: Record<string, number>
  }) => void
  claimReward: (achievementId: string) => { credits: number; xp: number } | null
  getCompletedCount: () => number
  getClaimedCount: () => number
  getTotalCount: () => number
}

export const useAchievementStore = create<AchievementState>()(
  persist(
    (set, get) => ({
      progress: {},

      incrementProgress: (achievementId, amount = 1) =>
        set((s) => {
          const def = ACHIEVEMENTS.find((a) => a.id === achievementId)
          if (!def) return s

          const existing = s.progress[achievementId] ?? {
            current: 0,
            completed: false,
            claimed: false,
          }

          // Already completed, no further increment needed
          if (existing.completed) return s

          const newCurrent = existing.current + amount
          const completed = newCurrent >= def.target

          return {
            progress: {
              ...s.progress,
              [achievementId]: {
                ...existing,
                current: newCurrent,
                completed,
                ...(completed ? { completedAt: new Date().toISOString() } : {}),
              },
            },
          }
        }),

      recalculateCollectionAchievements: (stats) => {
        set((state) => {
          const updatedProgress = { ...state.progress }

          const sync = (id: string, current: number, target: number) => {
            const existing = updatedProgress[id] ?? {
              current: 0,
              completed: false,
              claimed: false,
            }
            if (existing.claimed) return
            
            const completed = current >= target
            updatedProgress[id] = {
              ...existing,
              current: Math.min(current, target),
              completed,
              ...(completed && !existing.completed
                ? { completedAt: new Date().toISOString() }
                : {}),
            }
          }

          // Sync collection count achievements
          sync('collection_first', stats.totalCollected, 1)
          sync('collection_10', stats.uniqueCount, 10)
          sync('collection_50', stats.uniqueCount, 50)

          // Sync rarity-based achievements
          sync('rare_first', stats.rarityCounts.rare ?? 0, 1)
          sync('epic_first', stats.rarityCounts.epic ?? 0, 1)
          sync('legendary_first', stats.rarityCounts.legendary ?? 0, 1)

          return { progress: updatedProgress }
        })
      },

      claimReward: (achievementId) => {
        const state = get()
        const entry = state.progress[achievementId]
        if (!entry || !entry.completed || entry.claimed) return null

        const def = ACHIEVEMENTS.find((a) => a.id === achievementId)
        if (!def) return null

        set((s) => ({
          progress: {
            ...s.progress,
            [achievementId]: {
              ...s.progress[achievementId],
              claimed: true,
            },
          },
        }))

        return { credits: def.rewardCredits, xp: def.rewardXp }
      },

      getCompletedCount: () =>
        Object.values(get().progress).filter((p) => p.completed).length,

      getClaimedCount: () =>
        Object.values(get().progress).filter((p) => p.claimed).length,

      getTotalCount: () => ACHIEVEMENTS.length,
    }),
    { name: 'hepsydopamin-achievements' },
  ),
)
