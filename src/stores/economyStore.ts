import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Product } from '@/types'

export interface EconomyEvent {
  id: string
  name: string
  priority: number
  description: string
}

interface EconomyState {
  blackFridayDiscount: number
  techFestivalDiscount: number
  fashionFestivalDiscount: number
  crisisActive: boolean
  lastCrisisRollDate: string | null
  lastRollDate: string | null
  manualOverrides: Record<string, boolean | null> // null means no override, boolean forces active/inactive
  
  initializeEvents: () => void
  isEventActive: (eventId: string) => boolean
  getProductPriceInfo: (product: Product | undefined) => {
    basePrice: number
    finalPrice: number
    activeEvent: { id: string; name: string; modifier: number; isIncrease: boolean } | null
  }
  getTimeRemainingForEvent: (eventId: string) => number
  toggleOverride: (eventId: string, active: boolean | null) => void
  rollCrisis: () => void
}

export const useEconomyStore = create<EconomyState>()(
  persist(
    (set, get) => ({
      blackFridayDiscount: 15,
      techFestivalDiscount: 10,
      fashionFestivalDiscount: 12,
      crisisActive: false,
      lastCrisisRollDate: null,
      lastRollDate: null,
      manualOverrides: {
        black_friday: null,
        technology_festival: null,
        fashion_festival: null,
        economic_crisis: null,
      },

      initializeEvents: () => {
        const now = new Date()
        const todayStr = now.toDateString() // e.g. "Sat Jun 13 2026"
        const { lastRollDate, lastCrisisRollDate } = get()
        let hasChanges = false
        const updates: Partial<EconomyState> = {}

        // 1. Roll daily event discount amounts if date changed
        if (lastRollDate !== todayStr) {
          updates.blackFridayDiscount = Math.floor(10 + Math.random() * 11) // 10% - 20%
          updates.techFestivalDiscount = Math.floor(5 + Math.random() * 11) // 5% - 15%
          updates.fashionFestivalDiscount = Math.floor(5 + Math.random() * 17) // 5% - 20%
          updates.lastRollDate = todayStr
          hasChanges = true
        }

        // 2. Roll Economic Crisis every 5 days (120 hours)
        const fiveDaysMs = 5 * 24 * 60 * 60 * 1000
        const shouldRollCrisis =
          !lastCrisisRollDate ||
          Date.now() - new Date(lastCrisisRollDate).getTime() >= fiveDaysMs

        if (shouldRollCrisis) {
          const active = Math.random() < 0.40 // 40% chance of crisis
          updates.crisisActive = active
          updates.lastCrisisRollDate = new Date().toISOString()
          hasChanges = true
        }

        if (hasChanges) {
          set(updates)
        }
      },

      isEventActive: (eventId) => {
        const { manualOverrides, crisisActive, lastCrisisRollDate } = get()

        // Check developer manual override
        if (manualOverrides[eventId] !== null && manualOverrides[eventId] !== undefined) {
          return manualOverrides[eventId] as boolean
        }

        const now = new Date()
        const day = now.getDate()
        const month = now.getMonth() // 0-indexed, Nov is 10

        switch (eventId) {
          case 'black_friday':
            // Nov 9-11
            return month === 10 && day >= 9 && day <= 11
            
          case 'technology_festival':
            // Day 1-14 of any month
            return day >= 1 && day <= 14

          case 'fashion_festival':
            // Day 18-20 of any month
            return day >= 18 && day <= 20

          case 'economic_crisis':
            // Active if rolled active AND within 48 hours of last roll
            if (!crisisActive || !lastCrisisRollDate) return false
            const crisisDurationMs = 48 * 60 * 60 * 1000 // 48 hours
            const timePassed = Date.now() - new Date(lastCrisisRollDate).getTime()
            return timePassed < crisisDurationMs

          default:
            return false
        }
      },

      getProductPriceInfo: (product) => {
        if (!product) {
          return {
            basePrice: 0,
            finalPrice: 0,
            activeEvent: null,
          }
        }
        const basePrice = product.price
        
        // 1. Black Friday (Priority 1)
        if (get().isEventActive('black_friday')) {
          const discount = get().blackFridayDiscount
          const finalPrice = Math.max(1, Math.round(basePrice * (1 - discount / 100)))
          return {
            basePrice,
            finalPrice,
            activeEvent: { id: 'black_friday', name: 'Black Friday İndirimi', modifier: discount, isIncrease: false },
          }
        }

        // 2. Technology Festival (Priority 2)
        if (get().isEventActive('technology_festival') && product.category === 'electronics') {
          const discount = get().techFestivalDiscount
          const finalPrice = Math.max(1, Math.round(basePrice * (1 - discount / 100)))
          return {
            basePrice,
            finalPrice,
            activeEvent: { id: 'technology_festival', name: 'Teknoloji Festivali', modifier: discount, isIncrease: false },
          }
        }

        // 3. Fashion Festival (Priority 3)
        if (get().isEventActive('fashion_festival') && product.category === 'fashion') {
          const discount = get().fashionFestivalDiscount
          const finalPrice = Math.max(1, Math.round(basePrice * (1 - discount / 100)))
          return {
            basePrice,
            finalPrice,
            activeEvent: { id: 'fashion_festival', name: 'Moda Festivali', modifier: discount, isIncrease: false },
          }
        }

        // 4. Economic Crisis (Priority 4)
        if (get().isEventActive('economic_crisis')) {
          const increase = 25
          const finalPrice = Math.max(1, Math.round(basePrice * (1 + increase / 100)))
          return {
            basePrice,
            finalPrice,
            activeEvent: { id: 'economic_crisis', name: 'Ekonomik Kriz Zammı', modifier: increase, isIncrease: true },
          }
        }

        // Default: base price, no active event
        return {
          basePrice,
          finalPrice: basePrice,
          activeEvent: null,
        }
      },

      getTimeRemainingForEvent: (eventId) => {
        const now = new Date()
        const year = now.getFullYear()
        const month = now.getMonth()

        if (eventId === 'black_friday') {
          const end = new Date(year, 10, 11, 23, 59, 59, 999) // Nov 11 23:59:59
          return Math.max(0, end.getTime() - now.getTime())
        }

        if (eventId === 'technology_festival') {
          const end = new Date(year, month, 14, 23, 59, 59, 999) // 14th of current month
          return Math.max(0, end.getTime() - now.getTime())
        }

        if (eventId === 'fashion_festival') {
          const end = new Date(year, month, 20, 23, 59, 59, 999) // 20th of current month
          return Math.max(0, end.getTime() - now.getTime())
        }

        if (eventId === 'economic_crisis') {
          const lastCrisis = get().lastCrisisRollDate
          if (!lastCrisis) return 0
          const end = new Date(lastCrisis).getTime() + 48 * 60 * 60 * 1000 // 48 hours
          return Math.max(0, end - Date.now())
        }

        return 0
      },

      toggleOverride: (eventId, active) => {
        set((s) => ({
          manualOverrides: {
            ...s.manualOverrides,
            [eventId]: active,
          },
        }))
      },

      rollCrisis: () => {
        set({
          crisisActive: true,
          lastCrisisRollDate: new Date().toISOString(),
        })
      },
    }),
    {
      name: 'hepsydopamin-economy',
    },
  ),
)
