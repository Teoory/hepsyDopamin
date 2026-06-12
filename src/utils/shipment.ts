import type { ShipmentStage } from '@/types'

export const SHIPMENT_STAGES: { stage: ShipmentStage; label: string; description: string }[] = [
  { stage: 'processing', label: 'İşleniyor', description: 'Siparişiniz hazırlanıyor' },
  { stage: 'warehouse', label: 'Depo', description: 'Ürün depoda paketlendi' },
  { stage: 'export_center', label: 'İhracat Merkezi', description: 'Uluslararası gönderim merkezine ulaştı' },
  { stage: 'flight_transfer', label: 'Uçuş Transferi', description: 'Uçakla taşınıyor' },
  { stage: 'customs', label: 'Gümrük', description: 'Gümrük işlemleri tamamlanıyor' },
  { stage: 'local_distribution', label: 'Yerel Dağıtım', description: 'Kargo şubenize yönlendirildi' },
  { stage: 'delivered', label: 'Teslim Edildi', description: 'Siparişiniz teslim edildi' },
]

export function getStageIndex(stage: ShipmentStage): number {
  return SHIPMENT_STAGES.findIndex((s) => s.stage === stage)
}

export function advanceShipmentStage(current: ShipmentStage): ShipmentStage {
  const index = getStageIndex(current)
  if (index < SHIPMENT_STAGES.length - 1) {
    return SHIPMENT_STAGES[index + 1].stage
  }
  return current
}

export function getShipmentProgress(stage: ShipmentStage): number {
  const index = getStageIndex(stage)
  return Math.round(((index + 1) / SHIPMENT_STAGES.length) * 100)
}
