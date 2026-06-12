import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Coupon } from '@/types'

interface CouponState {
  coupons: Coupon[]
  addCoupon: (discount: number) => Coupon
  useCoupon: (couponId: string) => boolean
  validateAndApplyCoupon: (
    code: string,
    cartTotal: number
  ) => {
    success: boolean
    discountAmount?: number
    finalPrice?: number
    coupon?: Coupon
    error?: string
  }
}

export const useCouponStore = create<CouponState>()(
  persist(
    (set, get) => ({
      coupons: [],

      addCoupon: (discount) => {
        const now = new Date()
        const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000) // 24 hours validity
        const couponId = `cp_${Date.now()}_${Math.random().toString(36).substring(2, 6).toUpperCase()}`
        const couponCode = `DOPAMİN-${discount}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`

        const coupon: Coupon = {
          id: couponId,
          code: couponCode,
          discount,
          name: `%${discount} İndirim Kuponu`,
          used: false,
          createdAt: now.toISOString(),
          expiresAt: expiresAt.toISOString(),
        }

        set((state) => ({
          coupons: [coupon, ...state.coupons],
        }))

        return coupon
      },

      useCoupon: (couponId) => {
        let success = false
        set((state) => {
          const updatedCoupons = state.coupons.map((c) => {
            if (c.id === couponId && !c.used) {
              success = true
              return { ...c, used: true }
            }
            return c
          })
          return { coupons: updatedCoupons }
        })
        return success
      },

      validateAndApplyCoupon: (code, cartTotal) => {
        const coupons = get().coupons
        const cleanCode = code.trim().toUpperCase()
        const coupon = coupons.find((c) => c.code.toUpperCase() === cleanCode)

        if (!coupon) {
          return { success: false, error: 'Geçersiz kupon kodu.' }
        }

        if (coupon.used) {
          return { success: false, error: 'Bu kupon zaten kullanılmış.' }
        }

        const isExpired = new Date(coupon.expiresAt).getTime() < Date.now()
        if (isExpired) {
          return { success: false, error: 'Kuponun kullanım süresi dolmuş.' }
        }

        const discountAmount = Math.round(cartTotal * (coupon.discount / 100))
        const finalPrice = Math.max(0, cartTotal - discountAmount)

        return {
          success: true,
          discountAmount,
          finalPrice,
          coupon,
        }
      },
    }),
    {
      name: 'hepsydopamin-coupons',
    }
  )
)
