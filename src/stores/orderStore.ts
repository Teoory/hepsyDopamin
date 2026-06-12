import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Order, OrderItem, ShipmentStage, OrderStatus, ProductRarity } from '@/types'

export interface OrderState {
  orders: Order[]
  createOrder: (items: OrderItem[], total: number) => Order
  getOrderById: (id: string) => Order | undefined
  setOrderCreatedAt: (orderId: string, hoursAgo: number) => void
  markRarityAssigned: (orderId: string, itemRarities: Record<string, ProductRarity>) => void
}

function generateOrderId(): string {
  return `ORD-${Date.now().toString(36).toUpperCase()}`
}

export function generateStageTimestamps(createdAtStr: string): Record<ShipmentStage, string> {
  const baseTime = new Date(createdAtStr).getTime()
  
  // 1. processing to warehouse: 1 day (24 hours)
  const warehouseTime = baseTime + 24 * 60 * 60 * 1000
  
  // 2. warehouse to export_center: 1-3 hours
  const exportCenterTime = warehouseTime + (1 + Math.random() * 2) * 60 * 60 * 1000
  
  // 3. export_center to flight_transfer: 1-3 hours
  const flightTransferTime = exportCenterTime + (1 + Math.random() * 2) * 60 * 60 * 1000
  
  // 4. flight_transfer to customs: 2-5 days
  const customsTime = flightTransferTime + (2 + Math.random() * 3) * 24 * 60 * 60 * 1000
  
  // 5. customs to local_distribution: 1 hour
  const localDistributionTime = customsTime + 1 * 60 * 60 * 1000
  
  // 6. local_distribution to delivered: 1-3 hours
  const deliveredTime = localDistributionTime + (1 + Math.random() * 2) * 60 * 60 * 1000
  
  return {
    processing: new Date(baseTime).toISOString(),
    warehouse: new Date(warehouseTime).toISOString(),
    export_center: new Date(exportCenterTime).toISOString(),
    flight_transfer: new Date(flightTransferTime).toISOString(),
    customs: new Date(customsTime).toISOString(),
    local_distribution: new Date(localDistributionTime).toISOString(),
    delivered: new Date(deliveredTime).toISOString(),
  }
}

export function enrichOrder(order: Order): Order {
  const now = Date.now()
  const stages: ShipmentStage[] = [
    'processing',
    'warehouse',
    'export_center',
    'flight_transfer',
    'customs',
    'local_distribution',
    'delivered',
  ]
  
  let currentStage: ShipmentStage = 'processing'
  for (const stage of stages) {
    const stageTime = order.stageTimestamps[stage]
    if (stageTime && new Date(stageTime).getTime() <= now) {
      currentStage = stage
    } else {
      break
    }
  }
  
  let status: OrderStatus = 'processing'
  if (currentStage === 'delivered') {
    status = 'delivered'
  } else if (currentStage === 'local_distribution') {
    status = 'in_transit'
  } else if (currentStage === 'processing') {
    status = 'processing'
  } else {
    // warehouse, export_center, flight_transfer, customs
    status = 'shipped'
  }
  
  return {
    ...order,
    currentStage,
    status,
  }
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
      orders: [],

      createOrder: (items, total) => {
        const createdAt = new Date().toISOString()
        const stageTimestamps = generateStageTimestamps(createdAt)
        
        const order: Order = {
          id: generateOrderId(),
          items,
          total,
          createdAt,
          status: 'processing',
          currentStage: 'processing',
          stageTimestamps,
        }
        
        set((s) => ({ orders: [order, ...s.orders] }))
        return order
      },

      getOrderById: (id) => {
        const order = get().orders.find((o) => o.id === id)
        return order ? enrichOrder(order) : undefined
      },

      setOrderCreatedAt: (orderId, hoursAgo) => {
        set((s) => {
          const updatedOrders = s.orders.map((o) => {
            if (o.id !== orderId) return o
            const mockCreatedAt = new Date(Date.now() - hoursAgo * 60 * 60 * 1000).toISOString()
            const stageTimestamps = generateStageTimestamps(mockCreatedAt)
            return {
              ...o,
              createdAt: mockCreatedAt,
              stageTimestamps,
            }
          })
          return { orders: updatedOrders }
        })
      },

      markRarityAssigned: (orderId, itemRarities) => {
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId
              ? { ...o, rarityAssigned: true, itemRarities }
              : o
          ),
        }))
      },
    }),
    { name: 'hepsydopamin-orders' },
  ),
)

export function getOrderStatusLabel(status: Order['status']): string {
  const labels: Record<Order['status'], string> = {
    processing: 'İşleniyor',
    shipped: 'Kargoya Verildi',
    in_transit: 'Yolda',
    delivered: 'Teslim Edildi',
  }
  return labels[status]
}

export function getStageLabel(stage: ShipmentStage): string {
  const labels: Record<ShipmentStage, string> = {
    processing: 'İşleniyor',
    warehouse: 'Depoda',
    export_center: 'İhracat Merkezi',
    flight_transfer: 'Uçuşta',
    customs: 'Gümrükte',
    local_distribution: 'Dağıtımda',
    delivered: 'Teslim Edildi',
  }
  return labels[stage]
}
