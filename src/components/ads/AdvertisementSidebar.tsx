import type { Advertisement } from '@/types'

interface AdvertisementSidebarProps {
  ads: Advertisement[]
}

export function AdvertisementSidebar({ ads }: AdvertisementSidebarProps) {
  if (ads.length === 0) return null

  return (
    <div className="flex flex-col gap-4">
      {ads.map((ad) => (
        <div
          key={ad.id}
          className="group relative overflow-hidden rounded-xl transition-transform hover:scale-[1.02]"
          style={{ background: ad.background }}
        >
          <img
            src={ad.image}
            alt={ad.title}
            className="h-32 w-full object-cover opacity-60"
          />
          <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 to-transparent p-4">
            <span className="mb-1 text-[10px] font-medium text-white/60">Reklam</span>
            <h4 className="text-sm font-bold text-white">{ad.title}</h4>
            {ad.subtitle && (
              <p className="text-xs text-white/70">{ad.subtitle}</p>
            )}
            {ad.cta && (
              <button
                type="button"
                className="mt-2 w-fit rounded-md bg-white/20 px-3 py-1 text-xs font-semibold text-white transition-colors group-hover:bg-white/30"
              >
                {ad.cta}
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
