import { create } from 'zustand'
import productsData from '@/data/products.json'
import categoriesData from '@/data/categories.json'
import type { Product, Category, SortOption } from '@/types'

interface ProductState {
  products: Product[]
  categories: Category[]
  searchQuery: string
  selectedCategory: string | null
  sortBy: SortOption
  setSearchQuery: (query: string) => void
  setSelectedCategory: (category: string | null) => void
  setSortBy: (sort: SortOption) => void
  getProductById: (id: string) => Product | undefined
  getFilteredProducts: () => Product[]
  getTrendingProducts: (limit?: number) => Product[]
  getRecommendedProducts: (limit?: number) => Product[]
  getRelatedProducts: (productId: string, limit?: number) => Product[]
  decrementStock: (productId: string, quantity: number) => void
}

export const useProductStore = create<ProductState>((set, get) => ({
  products: productsData as Product[],
  categories: categoriesData as Category[],
  searchQuery: '',
  selectedCategory: null,
  sortBy: 'default',

  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedCategory: (category) => set({ selectedCategory: category }),
  setSortBy: (sort) => set({ sortBy: sort }),

  getProductById: (id) => get().products.find((p) => p.id === id),

  getFilteredProducts: () => {
    const { products, searchQuery, selectedCategory, sortBy } = get()
    let filtered = [...products]

    if (selectedCategory) {
      filtered = filtered.filter((p) => p.category === selectedCategory)
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)),
      )
    }

    switch (sortBy) {
      case 'price_asc':
        filtered.sort((a, b) => a.price - b.price)
        break
      case 'price_desc':
        filtered.sort((a, b) => b.price - a.price)
        break
      case 'popularity':
        filtered.sort((a, b) => b.popularity - a.popularity)
        break
      default:
        break
    }

    return filtered
  },

  getTrendingProducts: (limit = 8) =>
    [...get().products]
      .sort((a, b) => b.popularity - a.popularity)
      .slice(0, limit),

  getRecommendedProducts: (limit = 8) =>
    [...get().products]
      .sort((a, b) => b.rating * b.salesCount - a.rating * a.salesCount)
      .slice(0, limit),

  getRelatedProducts: (productId, limit = 4) => {
    const product = get().getProductById(productId)
    if (!product) return []
    return get()
      .products.filter((p) => p.id !== productId && p.category === product.category)
      .slice(0, limit)
  },

  decrementStock: (productId, quantity) =>
    set((s) => ({
      products: s.products.map((p) =>
        p.id === productId
          ? { ...p, stock: Math.max(0, p.stock - quantity), salesCount: p.salesCount + quantity }
          : p,
      ),
    })),
}))
