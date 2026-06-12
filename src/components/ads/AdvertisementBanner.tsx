import type { Advertisement } from '@/types'

interface AdvertisementBannerProps {
  ad: Advertisement
  variant?: 'top_banner' | 'in_feed' | 'promo_section' | 'hero'
  className?: string
}

export function AdvertisementBanner({
  ad,
  variant = 'top_banner',
  className = '',
}: AdvertisementBannerProps) {
  if (variant === 'in_feed') {
    return (
      <div
        className={`relative overflow-hidden rounded-xl ${className}`}
        style={{ background: ad.background }}
      >
        <div className="flex items-center gap-4 p-4 sm:p-6">
          <img
            src={ad.image}
            alt={ad.title}
            className="h-20 w-32 shrink-0 rounded-lg object-cover sm:h-24 sm:w-40"
          />
          <div className="flex-1">
            <span className="mb-1 inline-block rounded bg-white/20 px-2 py-0.5 text-xs font-medium text-white">
              Reklam
            </span>
            <h3 className="text-lg font-bold text-white sm:text-xl">{ad.title}</h3>
            {ad.subtitle && (
              <p className="text-sm text-white/80">{ad.subtitle}</p>
            )}
          </div>
          {ad.cta && (
            <button
              type="button"
              className="hidden shrink-0 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition-transform hover:scale-105 sm:block"
            >
              {ad.cta}
            </button>
          )}
        </div>
      </div>
    )
  }

  if (variant === 'promo_section') {
    return (
      <div
        className={`relative overflow-hidden rounded-2xl ${className}`}
        style={{ background: ad.background }}
      >
        <div className="flex min-h-[160px] items-center justify-between p-6 sm:p-8">
          <div className="z-10 max-w-md">
            <span className="mb-2 inline-block rounded bg-white/20 px-2 py-0.5 text-xs font-medium text-white">
              Kampanya
            </span>
            <h3 className="text-2xl font-bold text-white sm:text-3xl">{ad.title}</h3>
            {ad.subtitle && (
              <p className="mt-1 text-white/80">{ad.subtitle}</p>
            )}
            {ad.cta && (
              <button
                type="button"
                className="mt-4 rounded-lg bg-white px-6 py-2.5 text-sm font-semibold text-slate-900 transition-transform hover:scale-105"
              >
                {ad.cta}
              </button>
            )}
          </div>
          <img
            src={ad.image}
            alt=""
            className="absolute right-0 top-0 h-full w-1/2 object-cover opacity-40"
          />
        </div>
      </div>
    )
  }

  return (
    <div
      className={`relative overflow-hidden rounded-lg ${className}`}
      style={{ background: ad.background }}
    >
      <div className="flex items-center justify-between px-4 py-2">
        <div className="flex items-center gap-3">
          <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-medium text-white">
            Reklam
          </span>
          <p className="text-sm font-medium text-white">{ad.title}</p>
          {ad.subtitle && (
            <p className="hidden text-xs text-white/70 sm:block">{ad.subtitle}</p>
          )}
        </div>
        {ad.cta && (
          <button
            type="button"
            className="rounded-md bg-white/20 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-white/30"
          >
            {ad.cta}
          </button>
        )}
      </div>
    </div>
  )
}
