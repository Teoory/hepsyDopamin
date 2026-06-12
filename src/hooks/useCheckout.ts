import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCartStore } from '@/stores/cartStore'
import { useUserStore } from '@/stores/userStore'
import { useProductStore } from '@/stores/productStore'
import { useOrderStore } from '@/stores/orderStore'
import { useLevelStore } from '@/stores/levelStore'
import { useAchievementStore } from '@/stores/achievementStore'
import { useTaskStore } from '@/stores/taskStore'
import type { OrderItem } from '@/types'

import { useCouponStore } from '@/stores/couponStore'
import { useEconomyStore } from '@/stores/economyStore'

export function useCheckout() {
  const navigate = useNavigate()
  const { items, clearCart } = useCartStore()
  const { deductCredits, recordPurchase, collectProduct } = useUserStore()
  const { getProductById, decrementStock } = useProductStore()
  const { createOrder } = useOrderStore()
  const addXp = useLevelStore((s) => s.addXp)
  const incrementAchievement = useAchievementStore((s) => s.incrementProgress)
  const incrementTask = useTaskStore((s) => s.incrementTask)

  const getCartTotal = useCallback(() => {
    const economyStore = useEconomyStore.getState()
    return items.reduce((sum, item) => {
      const product = getProductById(item.productId)
      if (!product) return sum
      const priceInfo = economyStore.getProductPriceInfo(product)
      return sum + priceInfo.finalPrice * item.quantity
    }, 0)
  }, [items, getProductById])

  const checkout = useCallback(
    (productIds?: { productId: string; quantity: number }[], couponId?: string) => {
      const checkoutItems = productIds ?? items
      if (checkoutItems.length === 0) return { success: false, error: 'Sepet boş' }

      const orderItems: OrderItem[] = []
      let total = 0
      let totalQuantity = 0
      const economyStore = useEconomyStore.getState()

      for (const item of checkoutItems) {
        const product = getProductById(item.productId)
        if (!product) return { success: false, error: 'Ürün bulunamadı' }
        if (product.stock < item.quantity) {
          return { success: false, error: `${product.name} için yeterli stok yok` }
        }
        const priceInfo = economyStore.getProductPriceInfo(product)
        orderItems.push({
          productId: item.productId,
          quantity: item.quantity,
          priceAtPurchase: priceInfo.finalPrice,
        })
        total += priceInfo.finalPrice * item.quantity
        totalQuantity += item.quantity
      }

      let finalTotal = total
      let discountAmount = 0
      if (couponId) {
        const coupon = useCouponStore.getState().coupons.find((c) => c.id === couponId)
        if (coupon && !coupon.used && new Date(coupon.expiresAt).getTime() >= Date.now()) {
          discountAmount = Math.round(total * (coupon.discount / 100))
          finalTotal = Math.max(0, total - discountAmount)
        } else {
          return { success: false, error: 'Geçersiz veya süresi dolmuş kupon.' }
        }
      }

      if (!deductCredits(finalTotal)) {
        return { success: false, error: 'Yetersiz kredi bakiyesi' }
      }

      for (const item of checkoutItems) {
        decrementStock(item.productId, item.quantity)
        collectProduct(item.productId)
      }

      if (couponId) {
        useCouponStore.getState().useCoupon(couponId)
      }

      const order = createOrder(orderItems, finalTotal)
      recordPurchase(finalTotal)

      // ── Progression tracking ──
      // XP for each product purchased
      addXp(25 * totalQuantity)

      // Achievement progress
      incrementAchievement('first_purchase', totalQuantity)
      incrementAchievement('shopaholic_10', totalQuantity)
      incrementAchievement('shopaholic_50', totalQuantity)

      // Task progress
      incrementTask('purchase_1', totalQuantity)
      incrementTask('purchase_3', totalQuantity)

      if (!productIds) clearCart()

      return { success: true, orderId: order.id }
    },
    [
      items,
      getProductById,
      deductCredits,
      decrementStock,
      collectProduct,
      createOrder,
      recordPurchase,
      clearCart,
      addXp,
      incrementAchievement,
      incrementTask,
    ],
  )

  const buyNow = useCallback(
    (productId: string, quantity = 1) => {
      const result = checkout([{ productId, quantity }])
      if (result.success && result.orderId) {
        navigate(`/tracking/${result.orderId}`)
      }
      return result
    },
    [checkout, navigate],
  )

  const checkoutCart = useCallback(() => {
    const result = checkout()
    if (result.success && result.orderId) {
      navigate(`/orders`)
    }
    return result
  }, [checkout, navigate])

  return { getCartTotal, checkout, buyNow, checkoutCart }
}

