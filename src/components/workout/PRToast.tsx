import { useEffect } from 'react'
import { Flame } from 'lucide-react'

export function PRToast({
  exerciseName,
  weight,
  reps,
  unit,
  onDone,
}: {
  exerciseName: string
  weight: number
  reps: number
  unit: string
  onDone: () => void
}) {
  useEffect(() => {
    const t = setTimeout(onDone, 3200)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <div className="fixed top-[calc(env(safe-area-inset-top)+4.75rem)] inset-x-0 z-50 px-4 flex justify-center pointer-events-none animate-[slide-up_0.3s_cubic-bezier(0.34,1.56,0.64,1)]">
      <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-(--color-accent)/50 bg-(--color-surface-2) shadow-xl px-4 py-3">
        <span className="h-9 w-9 rounded-full bg-(--color-accent)/20 flex items-center justify-center shrink-0">
          <Flame size={18} className="text-(--color-accent)" />
        </span>
        <div className="text-sm">
          <p className="font-bold text-(--color-accent)">NEW PR — {exerciseName}</p>
          <p className="text-(--color-text-dim)">
            {weight}
            {unit} × {reps} reps
          </p>
        </div>
      </div>
    </div>
  )
}
