export type ProductRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'

export type ShipmentStage =
  | 'processing'
  | 'warehouse'
  | 'export_center'
  | 'flight_transfer'
  | 'customs'
  | 'local_distribution'
  | 'delivered'

export interface Review {
  id: string
  author: string
  rating: number
  comment: string
  date: string
  helpful: number
}

export interface Product {
  id: string
  name: string
  description: string
  price: number
  originalPrice?: number
  category: string
  rarity: ProductRarity
  popularity: number
  stock: number
  salesCount: number
  rating: number
  images: string[]
  reviews: Review[]
  tags: string[]
}

export interface Category {
  id: string
  name: string
  icon: string
  color: string
}

export type AdPlacement = 'top_banner' | 'sidebar' | 'in_feed' | 'hero' | 'promo_section'

export interface Advertisement {
  id: string
  title: string
  subtitle?: string
  image: string
  link?: string
  placement: AdPlacement
  cta?: string
  background?: string
}

export interface CartItem {
  productId: string
  quantity: number
}

export interface OrderItem {
  productId: string
  quantity: number
  priceAtPurchase: number
}

export type OrderStatus = 'processing' | 'shipped' | 'in_transit' | 'delivered'

export interface Order {
  id: string
  items: OrderItem[]
  total: number
  createdAt: string
  status: OrderStatus
  currentStage: ShipmentStage
  stageTimestamps: Partial<Record<ShipmentStage, string>>
  rarityAssigned?: boolean
  itemRarities?: Record<string, ProductRarity>
}

export interface UserProfile {
  name: string
  avatar: string
  credits: number
  level: number
  collectedProducts: string[]
  totalSpent: number
  totalOrders: number
}

export type SortOption = 'default' | 'price_asc' | 'price_desc' | 'popularity'

// ── Progression System Types ──

export type AchievementCategory = 'purchases' | 'orders' | 'login' | 'collection'

export interface AchievementDefinition {
  id: string
  title: string
  description: string
  category: AchievementCategory
  target: number
  rewardCredits: number
  rewardXp: number
  icon: string
}

export interface AchievementProgress {
  current: number
  completed: boolean
  claimed: boolean
  completedAt?: string
}

export interface DailyReward {
  day: number
  credits: number
  xp: number
  bonus?: string
}

export interface DailyTask {
  id: string
  title: string
  target: number
  current: number
  rewardCredits: number
  rewardXp: number
  completed: boolean
  claimed: boolean
}

// ── Rarity & Collection System ──

export interface CollectibleItem {
  id: string
  productId: string
  rarity: ProductRarity
  acquiredAt: string
  value: number
}

// ── LootBox & Economy ──

export type LootBoxType = 'basic_box' | 'premium_box' | 'legend_box'

export interface Coupon {
  id: string
  code: string
  discount: number
  name: string
  used: boolean
  createdAt: string
  expiresAt: string
}

export interface CollectionOffer {
  id: string
  collectibleItemId: string
  productId: string
  modifier: number // percentage modifier: -25, -10, -5, 0, 5, 10, 25
  label: string // e.g. "Good Offer", "Low Demand Offer"
  price: number
  createdAt: string
  expiresAt: string
}

export interface SoldItem {
  id: string
  productId: string
  rarity: ProductRarity
  acquiredAt: string
  value: number // rarity adjusted base value
  soldPrice: number // final selling price (credits)
  soldAt: string
  modifier: number
}



