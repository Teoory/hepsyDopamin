import { create } from 'zustand'
import adsData from '@/data/advertisements.json'
import type { Advertisement, AdPlacement } from '@/types'

interface AdvertisementState {
  advertisements: Advertisement[]
  getByPlacement: (placement: AdPlacement) => Advertisement[]
  getHeroAds: () => Advertisement[]
  getInFeedAds: () => Advertisement[]
}

export const useAdvertisementStore = create<AdvertisementState>(() => ({
  advertisements: adsData as Advertisement[],

  getByPlacement: (placement) =>
    (adsData as Advertisement[]).filter((ad) => ad.placement === placement),

  getHeroAds: () =>
    (adsData as Advertisement[]).filter((ad) => ad.placement === 'hero'),

  getInFeedAds: () =>
    (adsData as Advertisement[]).filter((ad) => ad.placement === 'in_feed'),
}))
