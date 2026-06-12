import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { UserProfile } from '@/types'

const STARTING_CREDITS = 10000

interface UserState extends UserProfile {
  isDarkMode: boolean
  favorites: string[]
  toggleDarkMode: () => void
  addCredits: (amount: number) => void
  deductCredits: (amount: number) => boolean
  collectProduct: (productId: string) => void
  recordPurchase: (amount: number) => void
  updateAvatar: (avatar: string) => void
  updateName: (name: string) => void
  toggleFavorite: (productId: string) => void
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      name: 'Alışveriş Tutkunu',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=niceguy',
      credits: STARTING_CREDITS,
      level: 1,
      collectedProducts: [],
      totalSpent: 0,
      totalOrders: 0,
      isDarkMode: false,
      favorites: [],

      toggleDarkMode: () => {
        const next = !get().isDarkMode
        document.documentElement.classList.toggle('dark', next)
        set({ isDarkMode: next })
      },

      addCredits: (amount) => set((s) => ({ credits: s.credits + amount })),

      deductCredits: (amount) => {
        if (get().credits < amount) return false
        set((s) => ({ credits: s.credits - amount }))
        return true
      },

      collectProduct: (productId) =>
        set((s) => ({
          collectedProducts: s.collectedProducts.includes(productId)
            ? s.collectedProducts
            : [...s.collectedProducts, productId],
        })),

      recordPurchase: (amount) =>
        set((s) => ({
          totalSpent: s.totalSpent + amount,
          totalOrders: s.totalOrders + 1,
        })),

      updateAvatar: (avatar) => set({ avatar }),
      updateName: (name) => set({ name }),
      toggleFavorite: (productId) =>
        set((s) => {
          const currentFavs = s.favorites || []
          return {
            favorites: currentFavs.includes(productId)
              ? currentFavs.filter((id) => id !== productId)
              : [...currentFavs, productId],
          }
        }),
    }),
    {
      name: 'hepsydopamin-user',
      onRehydrateStorage: () => (state) => {
        if (state?.isDarkMode) {
          document.documentElement.classList.add('dark')
        }
      },
    },
  ),
)
