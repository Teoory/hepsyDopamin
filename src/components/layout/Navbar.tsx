import { Link, useLocation } from 'react-router-dom'
import {
  ShoppingCart,
  Package,
  User,
  Moon,
  Sun,
  Coins,
  Store,
  Home,
  Menu,
  X,
  Trophy,
  Gift,
  Award,
  Box,
  Percent,
} from 'lucide-react'
import { useState, useMemo } from 'react'
import { useUserStore } from '@/stores/userStore'
import { useCartStore } from '@/stores/cartStore'
import { formatCredits } from '@/utils/formatters'
import { SearchBar } from '@/components/product/SearchBar'
import { useProductStore } from '@/stores/productStore'
import { useCollectionOfferStore } from '@/stores/collectionOfferStore'

const navLinks = [
  { to: '/', label: 'Ana Sayfa', icon: Home },
  { to: '/store', label: 'Mağaza', icon: Store },
  { to: '/collection', label: 'Koleksiyon', icon: Award },
  { to: '/lootboxes', label: 'Loot Kutuları', icon: Box },
  { to: '/coupons', label: 'Kuponlarım', icon: Percent },
  { to: '/achievements', label: 'Başarımlar', icon: Trophy },
  { to: '/daily-rewards', label: 'Günlük Ödüller', icon: Gift },
  { to: '/orders', label: 'Siparişler', icon: Package },
  { to: '/profile', label: 'Profil', icon: User },
]

export function Navbar() {
  const location = useLocation()
  const { credits, isDarkMode, toggleDarkMode } = useUserStore()
  const { getItemCount, toggleCart } = useCartStore()
  const { searchQuery, setSearchQuery } = useProductStore()
  const [mobileOpen, setMobileOpen] = useState(false)
  const itemCount = getItemCount()

  const offers = useCollectionOfferStore((s) => s.offers)
  const valuableOffersCount = useMemo(() => {
    const now = Date.now()
    return Object.values(offers).filter(
      (o) => (o.modifier === 10 || o.modifier === 25) && new Date(o.expiresAt).getTime() > now
    ).length
  }, [offers])

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-lg dark:border-slate-700 dark:bg-slate-900/80">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex h-16 items-center gap-4">
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white">
              {/* <Store className="h-5 w-5" /> */}
              <img src="/icon_low.png" alt="HepsyDopamin" className="h-10 w-10"/>
            </div>
            <span className="hidden text-lg font-bold text-slate-900 dark:text-white sm:block">
              Hepsy<span className="text-brand-500">Dopamin</span>
            </span>
          </Link>

          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            className="hidden max-w-md flex-1 md:block"
          />

          <div className="ml-auto flex items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 dark:bg-amber-900/30">
              <Coins className="h-4 w-4 text-amber-500" />
              <span className="text-sm font-bold text-amber-700 dark:text-amber-300">
                {formatCredits(credits)}
              </span>
            </div>

            <button
              type="button"
              onClick={toggleDarkMode}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Tema değiştir"
            >
              {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={toggleCart}
              className="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Sepet"
            >
              <ShoppingCart className="h-4 w-4" key={`icon-${itemCount}`} />
              {itemCount > 0 && (
                <span
                  key={`badge-${itemCount}`}
                  className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-brand-500 text-[10px] font-bold text-white animate-cart-pop"
                >
                  {itemCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 md:hidden dark:text-slate-300"
              aria-label="Menü"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <nav className="hidden items-center gap-1 border-t border-slate-100 py-2 md:flex dark:border-slate-800">
          {navLinks.map(({ to, label, icon: Icon }) => {
            const showBadge = (to === '/collection' || to === '/profile') && valuableOffersCount > 0
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  location.pathname === to
                    ? 'bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                <div className="relative flex items-center gap-1.5">
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                  {showBadge && (
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                  )}
                </div>
              </Link>
            )
          })}
        </nav>

        {mobileOpen && (
          <div className="border-t border-slate-100 py-3 md:hidden dark:border-slate-800">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              className="mb-3"
            />
            <nav className="flex flex-col gap-1">
              {navLinks.map(({ to, label, icon: Icon }) => {
                const showBadge = (to === '/collection' || to === '/profile') && valuableOffersCount > 0
                return (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium ${
                      location.pathname === to
                        ? 'bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4" />
                      <span>{label}</span>
                    </div>
                    {showBadge && (
                      <span className="relative flex h-2 w-2 mr-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                      </span>
                    )}
                  </Link>
                )
              })}
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}
