import { Link } from 'react-router-dom'
import type { Category } from '@/types'

interface SidebarCategoriesProps {
  categories: Category[]
  selectedCategory: string | null
  onSelect: (categoryId: string | null) => void
}

export function SidebarCategories({
  categories,
  selectedCategory,
  onSelect,
}: SidebarCategoriesProps) {
  return (
    <aside className="w-full shrink-0 lg:w-56">
      <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
        Kategoriler
      </h3>
      <ul className="space-y-1">
        <li>
          <button
            type="button"
            onClick={() => onSelect(null)}
            className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
              selectedCategory === null
                ? 'bg-brand-50 font-medium text-brand-600 dark:bg-brand-900/30 dark:text-brand-400'
                : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            <span>🏪</span>
            Tümü
          </button>
        </li>
        {categories.map((cat) => (
          <li key={cat.id}>
            <button
              type="button"
              onClick={() => onSelect(cat.id)}
              className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-brand-50 font-medium text-brand-600 dark:bg-brand-900/30 dark:text-brand-400'
                  : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              <span>{cat.icon}</span>
              {cat.name}
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-6 hidden lg:block">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Hızlı Erişim
        </h3>
        <div className="space-y-1 text-sm">
          <Link
            to="/store?sort=popularity"
            className="block rounded-lg px-3 py-1.5 text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            🔥 Popüler Ürünler
          </Link>
          <Link
            to="/store?sort=price_asc"
            className="block rounded-lg px-3 py-1.5 text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            💰 En Ucuz
          </Link>
        </div>
      </div>
    </aside>
  )
}
