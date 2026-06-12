import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'

const futureFeatures = [
  'Başarımlar',
  'Günlük Ödüller',
  'Loot Kutuları',
  'Etkinlikler',
  'Koleksiyonlar',
  'Wishlist',
  'Kuponlar',
  'Flash Sale',
]

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-white">
                {/* <Store className="h-4 w-4" /> */}
                <img src="/icon_low.png" alt="HepsyDopamin" className="h-8 w-8"/>
              </div>
              <span className="text-lg font-bold">
                Hepsy<span className="text-brand-500">Dopamin</span>
              </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Gerçek para harcamadan alışveriş deneyimi simülasyonu. Tüm işlemler sanal kredilerle yapılır.
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
              Sayfalar
            </h4>
            <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
              <li><Link to="/" className="hover:text-brand-500">Ana Sayfa</Link></li>
              <li><Link to="/store" className="hover:text-brand-500">Mağaza</Link></li>
              <li><Link to="/cart" className="hover:text-brand-500">Sepet</Link></li>
              <li><Link to="/orders" className="hover:text-brand-500">Siparişler</Link></li>
              <li><Link to="/profile" className="hover:text-brand-500">Profil</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
              Yakında Gelecek
            </h4>
            <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
              {futureFeatures.map((feature) => (
                <li key={feature} className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
                  {feature}
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-400 dark:bg-slate-800">
                    Yakında
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
              Hakkında
            </h4>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Bu uygulama tamamen frontend tabanlıdır. Backend, veritabanı veya gerçek ödeme sistemi içermez.
              Tüm veriler LocalStorage'da saklanır.
            </p>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-center gap-1 border-t border-slate-100 pt-6 text-xs text-slate-400 dark:border-slate-800">
          <span>HepsyDopamin Simulator</span>
          <Heart className="h-3 w-3 fill-red-400 text-red-400" />
          <span>2026</span>
        </div>
      </div>
    </footer>
  )
}
