import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Coupon, LootBoxType, ProductRarity, Product } from '@/types'
import { useUserStore } from './userStore'
import { useProductStore } from './productStore'
import { useLevelStore } from './levelStore'
import { useCollectionStore } from './collectionStore'

import { useCouponStore } from './couponStore'

const BOX_COUPONS: Record<LootBoxType, number[]> = {
  basic_box: [5, 10, 15],
  premium_box: [10, 20, 25, 30],
  legend_box: [10, 25, 35, 50, 100],
}

interface LootBoxState {
  unopenedBoxes: Record<LootBoxType, number>
  openedBoxes: Record<LootBoxType, number>
  earnedCoupons: Coupon[]
  totalLevelBoxesEarned: number
  addBox: (boxType: LootBoxType, count?: number, isLevelReward?: boolean) => void
  buyBox: (boxType: LootBoxType, price: number) => boolean
  openBox: (boxType: LootBoxType) =>
    | { type: 'coupon'; reward: Coupon }
    | { type: 'product'; reward: Product; rarity: ProductRarity }
    | { type: 'both'; reward: { product: Product; rarity: ProductRarity; coupon: Coupon } }
    | null
  useCoupon: (couponId: string) => boolean
}

export const useLootBoxStore = create<LootBoxState>()(
  persist(
    (set, get) => ({
      unopenedBoxes: {
        basic_box: 0,
        premium_box: 0,
        legend_box: 0,
      },
      openedBoxes: {
        basic_box: 0,
        premium_box: 0,
        legend_box: 0,
      },
      earnedCoupons: [],
      totalLevelBoxesEarned: 0,

      addBox: (boxType, count = 1, isLevelReward = false) =>
        set((s) => ({
          unopenedBoxes: {
            ...s.unopenedBoxes,
            [boxType]: (s.unopenedBoxes[boxType] ?? 0) + count,
          },
          totalLevelBoxesEarned: isLevelReward
            ? s.totalLevelBoxesEarned + count
            : s.totalLevelBoxesEarned,
        })),

      buyBox: (boxType, price) => {
        const userStore = useUserStore.getState()
        if (userStore.deductCredits(price)) {
          get().addBox(boxType, 1)
          return true
        }
        return false
      },

      openBox: (boxType) => {
        const unopened = get().unopenedBoxes[boxType] ?? 0
        if (unopened <= 0) return null

        // Decrement unopened and increment opened
        set((s) => ({
          unopenedBoxes: {
            ...s.unopenedBoxes,
            [boxType]: unopened - 1,
          },
          openedBoxes: {
            ...s.openedBoxes,
            [boxType]: (s.openedBoxes[boxType] ?? 0) + 1,
          },
        }))

        // Efsanevi Loot Kutusu (legend_box) özel kuralı:
        // Her zaman HEM kupon HEM ürün verir! (guaranteed_coupon: true)
        if (boxType === 'legend_box') {
          // 1. Kupon çekilişi (En az %10 indirim, %100'e kadar çıkabilir)
          const discountOptions = BOX_COUPONS.legend_box
          const discount = discountOptions[Math.floor(Math.random() * discountOptions.length)]
          const coupon = useCouponStore.getState().addCoupon(discount)
          
          set((s) => ({
            earnedCoupons: [coupon, ...s.earnedCoupons],
          }))

          // 2. Ürün çekilişi
          const products = useProductStore.getState().products
          if (!products || products.length === 0) return null
          const product = products[Math.floor(Math.random() * products.length)]

          // 3. Nadirlik çekilişi
          // Eğer çekilen kupon minimum değerde (%10) ise, en az bir yüksek kademe ödül
          // garantisi (Epic veya Legendary) sağlamak için ürünün nadirliği kesinlikle Epic/Legendary olur.
          const rarityRoll = Math.random() * 100
          let rarity: ProductRarity = 'common'

          if (discount === 10) {
            // Yüksek kademe ödül garantisi (Epic: %63, Legendary: %37) - Kötü sonuç ihtimali %0!
            if (rarityRoll < 37) {
              rarity = 'legendary'
            } else {
              rarity = 'epic'
            }
          } else {
            // Normal Efsanevi kutu olasılığı (%95 Epic/Legendary, %5 Kötü sonuç [Rare/Common] şansı)
            if (rarityRoll < 35) {
              rarity = 'legendary'
            } else if (rarityRoll < 95) {
              rarity = 'epic'
            } else if (rarityRoll < 99) {
              rarity = 'rare'
            } else {
              rarity = 'common'
            }
          }

          useCollectionStore.getState().addToCollection(product.id, rarity, product.price)
          useLevelStore.getState().addXp(100)

          return {
            type: 'both',
            reward: {
              product,
              rarity,
              coupon,
            },
          }
        }

        // Basic ve Premium Kutu Açma Mantığı
        const roll = Math.random() * 100
        let isCoupon = false
        
        if (boxType === 'basic_box') {
          isCoupon = roll < 60 // %60 kupon, %40 ürün
        } else if (boxType === 'premium_box') {
          isCoupon = roll < 60 // %60 kupon (yüksek olasılık), %40 ürün
        }

        if (isCoupon) {
          let discount = 5
          if (boxType === 'premium_box') {
            // Premium kutu için ağırlıklı kuponlar (20, 25, 30 değerleri 10'a göre daha olası)
            const rollCoupon = Math.random() * 100
            if (rollCoupon < 10) discount = 10
            else if (rollCoupon < 40) discount = 20
            else if (rollCoupon < 70) discount = 25
            else discount = 30
          } else {
            const discountOptions = BOX_COUPONS.basic_box
            discount = discountOptions[Math.floor(Math.random() * discountOptions.length)]
          }
          
          const coupon = useCouponStore.getState().addCoupon(discount)

          set((s) => ({
            earnedCoupons: [coupon, ...s.earnedCoupons],
          }))

          return { type: 'coupon', reward: coupon }
        } else {
          const products = useProductStore.getState().products
          if (!products || products.length === 0) return null

          const product = products[Math.floor(Math.random() * products.length)]

          const rarityRoll = Math.random() * 100
          let rarity: ProductRarity = 'common'

          if (boxType === 'premium_box') {
            // Premium kutuda nadir ürün olasılıkları artırıldı (Nadir ve üzeri şansı yüksek)
            if (rarityRoll < 3) rarity = 'legendary'
            else if (rarityRoll < 28) rarity = 'epic'
            else if (rarityRoll < 68) rarity = 'rare'
            else rarity = 'common'
          } else {
            // Standart basic_box oranları
            if (rarityRoll < 1) rarity = 'legendary'
            else if (rarityRoll < 16) rarity = 'epic'
            else if (rarityRoll < 40) rarity = 'rare'
            else rarity = 'common'
          }

          useCollectionStore.getState().addToCollection(product.id, rarity, product.price)
          useLevelStore.getState().addXp(100)

          return { type: 'product', reward: product, rarity }
        }
      },

      useCoupon: (couponId) => {
        const success = useCouponStore.getState().useCoupon(couponId)
        if (success) {
          set((s) => ({
            earnedCoupons: s.earnedCoupons.map((c) =>
              c.id === couponId ? { ...c, used: true } : c
            ),
          }))
        }
        return success
      },
    }),
    { name: 'hepsydopamin-lootboxes' },
  ),
)
