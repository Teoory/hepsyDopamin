import { Check, Circle, Truck } from 'lucide-react'
import type { Order } from '@/types'
import { SHIPMENT_STAGES, getStageIndex } from '@/utils/shipment'
import { formatDate } from '@/utils/formatters'

interface ShipmentTimelineProps {
  order: Order
}

export function ShipmentTimeline({ order }: ShipmentTimelineProps) {
  const currentIndex = getStageIndex(order.currentStage)

  return (
    <div className="rounded-xl border border-slate-200 bg-card p-6 dark:border-slate-700 dark:bg-card-dark">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 dark:bg-brand-900/30">
          <Truck className="h-5 w-5 text-brand-600 dark:text-brand-400" />
        </div>
        <div>
          <h3 className="font-semibold text-slate-900 dark:text-white">
            Kargo Takibi
          </h3>
          <p className="text-sm text-slate-500">Sipariş: {order.id}</p>
        </div>
      </div>

      <div className="relative space-y-0">
        {SHIPMENT_STAGES.map((stage, index) => {
          const isCompleted = index <= currentIndex
          const isCurrent = index === currentIndex
          const timestamp = order.stageTimestamps[stage.stage]

          return (
            <div key={stage.stage} className="relative flex gap-4 pb-8 last:pb-0">
              {index < SHIPMENT_STAGES.length - 1 && (
                <div
                  className={`absolute left-[15px] top-8 h-full w-0.5 ${
                    index < currentIndex
                      ? 'bg-brand-500'
                      : 'bg-slate-200 dark:bg-slate-700'
                  }`}
                />
              )}

              <div
                className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all ${
                  isCompleted
                    ? 'bg-brand-500 text-white'
                    : 'border-2 border-slate-200 bg-white dark:border-slate-600 dark:bg-slate-800'
                } ${isCurrent ? 'ring-4 ring-brand-500/20' : ''}`}
              >
                {isCompleted ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Circle className="h-3 w-3 text-slate-300" />
                )}
              </div>

              <div className="flex-1 pt-0.5">
                <p
                  className={`text-sm font-medium ${
                    isCompleted
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-400'
                  }`}
                >
                  {stage.label}
                  {isCurrent && (
                    <span className="ml-2 rounded bg-brand-100 px-2 py-0.5 text-xs text-brand-600 dark:bg-brand-900/30 dark:text-brand-400">
                      Güncel
                    </span>
                  )}
                </p>
                <p className="text-xs text-slate-500">{stage.description}</p>
                {timestamp && (
                  <p className="mt-0.5 text-xs text-slate-400">
                    {formatDate(timestamp)}
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
