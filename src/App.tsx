import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { MainLayout } from '@/layouts/MainLayout'
import { HomePage } from '@/pages/HomePage'
import { StorePage } from '@/pages/StorePage'
import { ProductDetailsPage } from '@/pages/ProductDetailsPage'
import { CartPage } from '@/pages/CartPage'
import { OrdersPage } from '@/pages/OrdersPage'
import { TrackingPage } from '@/pages/TrackingPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { AchievementsPage } from '@/pages/AchievementsPage'
import { DailyRewardsPage } from '@/pages/DailyRewardsPage'
import { CollectionPage } from '@/pages/CollectionPage'
import LootBoxesPage from '@/pages/LootBoxesPage'
import { CouponsPage } from '@/pages/CouponsPage'
import { useShipmentSimulator } from '@/hooks/useShipmentSimulator'
import { useProgressionTracker } from '@/hooks/useProgressionTracker'
import { useCollectionOffers } from '@/hooks/useCollectionOffers'
import { ScrollToTop } from '@/components/layout/ScrollToTop'
import { useEconomyStore } from '@/stores/economyStore'

function AppRoutes() {
  useShipmentSimulator()
  useProgressionTracker()
  useCollectionOffers()

  useEffect(() => {
    useEconomyStore.getState().initializeEvents()
  }, [])

  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/store" element={<StorePage />} />
        <Route path="/product/:id" element={<ProductDetailsPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/tracking/:id" element={<TrackingPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/achievements" element={<AchievementsPage />} />
        <Route path="/daily-rewards" element={<DailyRewardsPage />} />
        <Route path="/collection" element={<CollectionPage />} />
        <Route path="/lootboxes" element={<LootBoxesPage />} />
        <Route path="/coupons" element={<CouponsPage />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AppRoutes />
    </BrowserRouter>
  )
}

