import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CollectibleItem, CollectionOffer, SoldItem, ProductRarity } from '@/types'
import { useUserStore } from './userStore'
import { useLevelStore } from './levelStore'
import { useCollectionStore } from './collectionStore'
import { useAchievementStore } from './achievementStore'
import { useProductStore } from './productStore'
import { useEconomyStore } from './economyStore'

const RARITY_MULTIPLIERS: Record<ProductRarity, number> = {
  legendary: 10,
  epic: 6,
  rare: 4,
  uncommon: 3,
  common: 2,
}

const POSSIBLE_OFFERS = [
  { modifier: -25, label: 'Düşük Talep Teklifi', chance: 10 },
  { modifier: -10, label: 'İndirimli Teklif', chance: 15 },
  { modifier: -5, label: 'Zayıf Teklif', chance: 20 },
  { modifier: 0, label: 'Piyasa Fiyatı', chance: 20 },
  { modifier: 5, label: 'İyi Teklif', chance: 15 },
  { modifier: 10, label: 'Yüksek Talep Teklifi', chance: 15 },
  { modifier: 25, label: 'Premium Alıcı Teklifi', chance: 5 },
]

interface CollectionOfferState {
  offers: Record<string, CollectionOffer>
  soldItemsHistory: SoldItem[]
  checkAndGenerateOffers: (collectedItems: CollectibleItem[]) => void
  generateOffer: (item: CollectibleItem) => void
  acceptOffer: (itemId: string, item: CollectibleItem) => boolean
  declineOffer: (itemId: string, item: CollectibleItem) => void
}

export const useCollectionOfferStore = create<CollectionOfferState>()(
  persist(
    (set, get) => ({
      offers: {},
      soldItemsHistory: [],

      generateOffer: (item) => {
        // Roll offer modifier based on chances
        const roll = Math.random() * 100
        let cumulative = 0
        let selectedOffer = POSSIBLE_OFFERS[3] // Fallback to market price

        for (const offer of POSSIBLE_OFFERS) {
          cumulative += offer.chance
          if (roll <= cumulative) {
            selectedOffer = offer
            break
          }
        }

        const now = new Date()
        // Random duration between 1 and 3 hours
        const durationHours = 1 + Math.random() * 2
        const expiresAt = new Date(now.getTime() + durationHours * 60 * 60 * 1000)

        const product = useProductStore.getState().getProductById(item.productId)
        const currentPrice = product ? useEconomyStore.getState().getProductPriceInfo(product).finalPrice : item.value / (RARITY_MULTIPLIERS[item.rarity] ?? 2)
        const multiplier = RARITY_MULTIPLIERS[item.rarity] ?? 2
        const adjustedValue = currentPrice * multiplier

        const offerPrice = Math.max(
          1,
          Math.round(adjustedValue * (1 + selectedOffer.modifier / 100))
        )

        const newOffer: CollectionOffer = {
          id: `off_${Date.now()}_${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
          collectibleItemId: item.id,
          productId: item.productId,
          modifier: selectedOffer.modifier,
          label: selectedOffer.label,
          price: offerPrice,
          createdAt: now.toISOString(),
          expiresAt: expiresAt.toISOString(),
        }

        set((state) => ({
          offers: {
            ...state.offers,
            [item.id]: newOffer,
          },
        }))
      },

      checkAndGenerateOffers: (collectedItems) => {
        const { offers } = get()
        let hasChanges = false
        const updatedOffers = { ...offers }

        // Clean up offers for items no longer in the collection
        const collectedIds = new Set(collectedItems.map((i) => i.id))
        for (const itemId in updatedOffers) {
          if (!collectedIds.has(itemId)) {
            delete updatedOffers[itemId]
            hasChanges = true
          }
        }

        // Check if any collected item needs a new offer (expired or missing)
        for (const item of collectedItems) {
          const existing = updatedOffers[item.id]
          const isExpired = existing
            ? new Date(existing.expiresAt).getTime() < Date.now()
            : false

          if (!existing || isExpired) {
            // Roll new offer
            const roll = Math.random() * 100
            let cumulative = 0
            let selectedOffer = POSSIBLE_OFFERS[3]

            for (const offer of POSSIBLE_OFFERS) {
              cumulative += offer.chance
              if (roll <= cumulative) {
                selectedOffer = offer
                break
              }
            }

            const now = new Date()
            const durationHours = 1 + Math.random() * 2
            const expiresAt = new Date(now.getTime() + durationHours * 60 * 60 * 1000)
            const product = useProductStore.getState().getProductById(item.productId)
            const currentPrice = product ? useEconomyStore.getState().getProductPriceInfo(product).finalPrice : item.value / (RARITY_MULTIPLIERS[item.rarity] ?? 2)
            const multiplier = RARITY_MULTIPLIERS[item.rarity] ?? 2
            const adjustedValue = currentPrice * multiplier
            
            const offerPrice = Math.max(
              1,
              Math.round(adjustedValue * (1 + selectedOffer.modifier / 100))
            )

            updatedOffers[item.id] = {
              id: `off_${Date.now()}_${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
              collectibleItemId: item.id,
              productId: item.productId,
              modifier: selectedOffer.modifier,
              label: selectedOffer.label,
              price: offerPrice,
              createdAt: now.toISOString(),
              expiresAt: expiresAt.toISOString(),
            }
            hasChanges = true
          }
        }

        if (hasChanges) {
          set({ offers: updatedOffers })
        }
      },

      acceptOffer: (itemId, item) => {
        const offer = get().offers[itemId]
        if (!offer) return false

        const isExpired = new Date(offer.expiresAt).getTime() < Date.now()
        if (isExpired) return false

        // 1. Add credits to user store
        useUserStore.getState().addCredits(offer.price)

        // 2. Add XP to level store
        useLevelStore.getState().addXp(50)

        // 3. Remove item from collection
        useCollectionStore.getState().removeFromCollection(itemId)

        // 4. Archive into history
        const now = new Date().toISOString()
        const saleRecord: SoldItem = {
          id: item.id,
          productId: item.productId,
          rarity: item.rarity,
          acquiredAt: item.acquiredAt,
          value: item.value,
          soldPrice: offer.price,
          soldAt: now,
          modifier: offer.modifier,
        }

        set((state) => {
          const updatedOffers = { ...state.offers }
          delete updatedOffers[itemId]
          return {
            offers: updatedOffers,
            soldItemsHistory: [saleRecord, ...state.soldItemsHistory],
          }
        })

        // 5. Trigger Achievements
        const achStore = useAchievementStore.getState()
        achStore.incrementProgress('first_sale', 1)
        achStore.incrementProgress('sales_10', 1)
        if (offer.modifier === 25) {
          achStore.incrementProgress('profit_hunter', 1)
        }

        return true
      },

      declineOffer: (itemId, item) => {
        set((state) => {
          const updatedOffers = { ...state.offers }
          delete updatedOffers[itemId]
          return { offers: updatedOffers }
        })

        // Re-generate a brand new offer immediately
        get().generateOffer(item)
      },
    }),
    {
      name: 'hepsydopamin-collection-offers',
    }
  )
)
