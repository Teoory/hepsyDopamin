import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { DailyTask } from '@/types'

const TASK_TEMPLATES = [
  { id: 'purchase_1', title: '1 Ürün Satın Al', target: 1, rewardCredits: 150, rewardXp: 60 },
  { id: 'purchase_3', title: '3 Ürün Satın Al', target: 3, rewardCredits: 450, rewardXp: 150 },
  { id: 'visit_products_5', title: '5 Ürün Sayfası Ziyaret Et', target: 5, rewardCredits: 225, rewardXp: 75 },
  { id: 'add_to_cart_3', title: 'Sepete 3 Ürün Ekle', target: 3, rewardCredits: 150, rewardXp: 60 },
]

function generateDailyTasks(): DailyTask[] {
  return TASK_TEMPLATES.map((t) => ({
    ...t,
    current: 0,
    completed: false,
    claimed: false,
  }))
}

interface TaskState {
  tasks: DailyTask[]
  lastResetDate: string
  totalTasksCompleted: number
  resetIfNewDay: () => void
  incrementTask: (taskId: string, amount?: number) => void
  claimTask: (taskId: string) => { credits: number; xp: number } | null
  getCompletedCount: () => number
  getClaimedCount: () => number
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: generateDailyTasks(),
      lastResetDate: new Date().toISOString().split('T')[0],
      totalTasksCompleted: 0,

      resetIfNewDay: () => {
        const today = new Date().toISOString().split('T')[0]
        const { lastResetDate } = get()
        if (today !== lastResetDate) {
          set({
            tasks: generateDailyTasks(),
            lastResetDate: today,
          })
        }
      },

      incrementTask: (taskId, amount = 1) => {
        get().resetIfNewDay()
        set((s) => ({
          tasks: s.tasks.map((t) => {
            if (t.id !== taskId) return t
            const newCurrent = Math.min(t.current + amount, t.target)
            return {
              ...t,
              current: newCurrent,
              completed: newCurrent >= t.target,
            }
          }),
        }))
      },

      claimTask: (taskId) => {
        const task = get().tasks.find((t) => t.id === taskId)
        if (!task || !task.completed || task.claimed) return null

        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId ? { ...t, claimed: true } : t,
          ),
          totalTasksCompleted: s.totalTasksCompleted + 1,
        }))

        return { credits: task.rewardCredits, xp: task.rewardXp }
      },

      getCompletedCount: () =>
        get().tasks.filter((t) => t.completed).length,

      getClaimedCount: () =>
        get().tasks.filter((t) => t.claimed).length,
    }),
    { name: 'hepsydopamin-tasks' },
  ),
)
