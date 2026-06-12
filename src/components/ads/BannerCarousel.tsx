import { useState, useEffect, useCallback } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Advertisement } from '@/types'

interface BannerCarouselProps {
  ads: Advertisement[]
  autoPlayInterval?: number
}

export function BannerCarousel({ ads, autoPlayInterval = 5000 }: BannerCarouselProps) {
  const [current, setCurrent] = useState(0)

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % ads.length)
  }, [ads.length])

  const prev = () => {
    setCurrent((p) => (p - 1 + ads.length) % ads.length)
  }

  useEffect(() => {
    if (ads.length <= 1) return
    const timer = setInterval(next, autoPlayInterval)
    return () => clearInterval(timer)
  }, [ads.length, autoPlayInterval, next])

  if (ads.length === 0) return null

  const ad = ads[current]

  return (
    <div className="group relative overflow-hidden rounded-2xl">
      <div
        className="relative flex min-h-[200px] items-center transition-all duration-700 sm:min-h-[280px] md:min-h-[320px]"
        style={{ background: ad.background }}
      >
        <img
          src={ad.image}
          alt={ad.title}
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="relative z-10 max-w-lg p-6 sm:p-10">
          <span className="mb-2 inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
            Özel Fırsat
          </span>
          <h2 className="text-2xl font-bold text-white sm:text-4xl">{ad.title}</h2>
          {ad.subtitle && (
            <p className="mt-2 text-sm text-white/80 sm:text-base">{ad.subtitle}</p>
          )}
          {ad.cta && (
            <button
              type="button"
              className="mt-4 rounded-xl bg-white px-6 py-2.5 text-sm font-bold text-slate-900 transition-all hover:scale-105 hover:shadow-lg"
            >
              {ad.cta}
            </button>
          )}
        </div>
      </div>

      {ads.length > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 hover:bg-black/50"
            aria-label="Önceki"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={next}
            className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 hover:bg-black/50"
            aria-label="Sonraki"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
            {ads.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setCurrent(i)}
                className={`h-2 rounded-full transition-all ${
                  i === current ? 'w-6 bg-white' : 'w-2 bg-white/50'
                }`}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
