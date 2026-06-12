import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CollectibleItem, ProductRarity } from '@/types'
import { useAchievementStore } from './achievementStore'

const RARITY_MULTIPLIERS: Record<ProductRarity, number> = {
  legendary: 10,
  epic: 6,
  rare: 4,
  uncommon: 3,
  common: 2,
}

interface CollectionState {
  collectedItems: CollectibleItem[]
  addToCollection: (productId: string, rarity: ProductRarity, price: number) => void
  removeFromCollection: (itemId: string) => void
  getStats: () => {
    totalValue: number
    totalCollected: number
    uniqueCount: number
    duplicateCount: number
    rarityCounts: Record<ProductRarity, number>
  }
}

export const useCollectionStore = create<CollectionState>()(
  persist(
    (set, get) => ({
      collectedItems: [],

      addToCollection: (productId, rarity, price) => {
        const multiplier = RARITY_MULTIPLIERS[rarity] ?? 2
        const randomSuffix = Math.random().toString(36).substring(2, 6)
        const newItem: CollectibleItem = {
          id: `col_${Date.now()}_${randomSuffix}`,
          productId,
          rarity,
          acquiredAt: new Date().toISOString(),
          value: price * multiplier,
        }

        set((state) => ({
          collectedItems: [...state.collectedItems, newItem],
        }))

        // Recalculate achievement progress after collection updates
        setTimeout(() => {
          const stats = get().getStats()
          useAchievementStore.getState().recalculateCollectionAchievements(stats)
        }, 0)
      },

      removeFromCollection: (itemId) => {
        set((state) => ({
          collectedItems: state.collectedItems.filter((item) => item.id !== itemId),
        }))

        // Recalculate achievement progress after collection updates
        setTimeout(() => {
          const stats = get().getStats()
          useAchievementStore.getState().recalculateCollectionAchievements(stats)
        }, 0)
      },

      getStats: () => {
        const collectedItems = get().collectedItems
        const totalCollected = collectedItems.length
        let totalValue = 0
        const uniqueProductIds = new Set<string>()

        const rarityCounts: Record<ProductRarity, number> = {
          legendary: 0,
          epic: 0,
          rare: 0,
          uncommon: 0,
          common: 0,
        }

        for (const item of collectedItems) {
          totalValue += item.value
          uniqueProductIds.add(item.productId)
          if (item.rarity in rarityCounts) {
            rarityCounts[item.rarity]++
          }
        }

        const uniqueCount = uniqueProductIds.size
        const duplicateCount = totalCollected - uniqueCount

        return {
          totalValue,
          totalCollected,
          uniqueCount,
          duplicateCount,
          rarityCounts,
        }
      },
    }),
    {
      name: 'hepsydopamin-collection',
    },
  ),
)
