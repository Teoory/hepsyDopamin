import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useLevelStore } from '@/stores/levelStore'
import { useAchievementStore } from '@/stores/achievementStore'
import { useTaskStore } from '@/stores/taskStore'
import { useOrderStore, enrichOrder } from '@/stores/orderStore'
import { useCollectionStore } from '@/stores/collectionStore'
import type { ProductRarity } from '@/types'

export function useProgressionTracker() {
  const location = useLocation()
  const lastPathRef = useRef('')

  const incrementProgress = useAchievementStore((s) => s.incrementProgress)
  const resetIfNewDay = useTaskStore((s) => s.resetIfNewDay)
  const incrementTask = useTaskStore((s) => s.incrementTask)
  const rawOrders = useOrderStore((s) => s.orders)

  // Reset tasks on day change
  useEffect(() => {
    resetIfNewDay()
  }, [resetIfNewDay])

  // Track login days for achievements
  useEffect(() => {
    const today = new Date().toDateString()
    const storageKey = 'hepsydopamin-login-days'
    const raw = localStorage.getItem(storageKey)
    const data: { days: string[] } = raw ? JSON.parse(raw) : { days: [] }

    if (!data.days.includes(today)) {
      data.days.push(today)
      localStorage.setItem(storageKey, JSON.stringify(data))
    }

    // Increment login achievements based on total unique days
    incrementProgress('login_7', 0) // ensure initialized
    incrementProgress('login_30', 0)

    // Set progress to the actual count of unique login days
    const totalDays = data.days.length
    const achStore = useAchievementStore.getState()
    const login7Progress = achStore.progress['login_7']
    if (!login7Progress || login7Progress.current < totalDays) {
      // Use direct state update for setting absolute value
      useAchievementStore.setState((s) => ({
        progress: {
          ...s.progress,
          login_7: {
            current: Math.min(totalDays, 7),
            completed: totalDays >= 7,
            claimed: s.progress['login_7']?.claimed ?? false,
            completedAt: totalDays >= 7 ? (s.progress['login_7']?.completedAt ?? new Date().toISOString()) : undefined,
          },
          login_30: {
            current: Math.min(totalDays, 30),
            completed: totalDays >= 30,
            claimed: s.progress['login_30']?.claimed ?? false,
            completedAt: totalDays >= 30 ? (s.progress['login_30']?.completedAt ?? new Date().toISOString()) : undefined,
          },
        },
      }))
    }
  }, [incrementProgress])

  // Track product page visits for tasks
  useEffect(() => {
    const path = location.pathname
    if (path.startsWith('/product/') && path !== lastPathRef.current) {
      lastPathRef.current = path
      incrementTask('visit_products_5', 1)
    }
  }, [location.pathname, incrementTask])

  // Track delivered orders for achievements & collection rarity assignment
  useEffect(() => {
    const enrichedOrders = rawOrders.map(enrichOrder)
    const undeliveredButRarityUnassigned = enrichedOrders.filter(
      (o) => o.currentStage === 'delivered' && !o.rarityAssigned,
    )

    if (undeliveredButRarityUnassigned.length > 0) {
      for (const order of undeliveredButRarityUnassigned) {
        const itemRarities: Record<string, ProductRarity> = {}

        for (const item of order.items) {
          // Roll rarity: Legendary (1%), Epic (15%), Rare (24%), Common (60%)
          const roll = Math.random() * 100
          let rarity: ProductRarity = 'common'
          if (roll < 1) {
            rarity = 'legendary'
          } else if (roll < 16) {
            rarity = 'epic'
          } else if (roll < 40) {
            rarity = 'rare'
          }

          itemRarities[item.productId] = rarity

          // Add item to collection store
          useCollectionStore.getState().addToCollection(item.productId, rarity, item.priceAtPurchase)

          // Increment achievement progression for collection counts
          useAchievementStore.getState().incrementProgress('collection_first', 1)
          useAchievementStore.getState().incrementProgress('collection_10', 1)
          useAchievementStore.getState().incrementProgress('collection_50', 1)

          // Rarity specific hunter achievements
          if (rarity === 'rare') {
            useAchievementStore.getState().incrementProgress('rare_first', 1)
          } else if (rarity === 'epic') {
            useAchievementStore.getState().incrementProgress('epic_first', 1)
          } else if (rarity === 'legendary') {
            useAchievementStore.getState().incrementProgress('legendary_first', 1)
          }

          // XP for delivery
          useLevelStore.getState().addXp(50)
        }

        // Mark rarity as assigned on the order
        useOrderStore.getState().markRarityAssigned(order.id, itemRarities)

        // Increment general order achievements
        const achStore = useAchievementStore.getState()
        if (!achStore.progress['delivery_1']?.completed) {
          useAchievementStore.getState().incrementProgress('delivery_1', 1)
        }
        useAchievementStore.getState().incrementProgress('delivery_25', 1)
      }
    }
  }, [rawOrders])
}
