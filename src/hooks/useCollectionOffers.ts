import { useEffect } from 'react'
import { useCollectionStore } from '@/stores/collectionStore'
import { useCollectionOfferStore } from '@/stores/collectionOfferStore'

export function useCollectionOffers() {
  const collectedItems = useCollectionStore((s) => s.collectedItems)
  const checkAndGenerateOffers = useCollectionOfferStore((s) => s.checkAndGenerateOffers)

  useEffect(() => {
    // Run immediately on mount
    checkAndGenerateOffers(collectedItems)

    // Run check every 10 seconds to auto-refresh expired offers in real time
    const interval = setInterval(() => {
      checkAndGenerateOffers(collectedItems)
    }, 10000)

    return () => clearInterval(interval)
  }, [collectedItems, checkAndGenerateOffers])
}
