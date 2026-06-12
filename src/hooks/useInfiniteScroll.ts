import { useRef, useState, useCallback } from 'react'

export function useInfiniteScroll<T>(items: T[], pageSize = 8) {
  const [visibleCount, setVisibleCount] = useState(pageSize)
  const observerRef = useRef<IntersectionObserver | null>(null)

  const sentinelRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (observerRef.current) observerRef.current.disconnect()
      if (!node) return

      observerRef.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            setVisibleCount((prev) => Math.min(prev + pageSize, items.length))
          }
        },
        { threshold: 0.1 },
      )
      observerRef.current.observe(node)
    },
    [items.length, pageSize],
  )

  const visibleItems = items.slice(0, visibleCount)
  const hasMore = visibleCount < items.length

  return { visibleItems, sentinelRef, hasMore, visibleCount, total: items.length }
}
