import { useEffect, useRef, useState } from 'react'
import { Pause, Play, Plus, X } from 'lucide-react'
import { formatDuration } from '../../utils/dates'

export function RestTimerBar({ seconds, onDismiss }: { seconds: number; onDismiss: () => void }) {
  const [remaining, setRemaining] = useState(seconds)
  const [running, setRunning] = useState(true)
  const audioCtxRef = useRef<AudioContext | null>(null)

  useEffect(() => {
    setRemaining(seconds)
    setRunning(true)
  }, [seconds])

  useEffect(() => {
    if (!running) return
    if (remaining <= 0) {
      playBeep()
      const t = setTimeout(onDismiss, 900)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setRemaining((r) => r - 1), 1000)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, running])

  function playBeep() {
    try {
      const Ctx = window.AudioContext
      if (!Ctx) return
      audioCtxRef.current ??= new Ctx()
      const ctx = audioCtxRef.current
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.frequency.value = 880
      osc.connect(gain)
      gain.connect(ctx.destination)
      gain.gain.setValueAtTime(0.15, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4)
      osc.start()
      osc.stop(ctx.currentTime + 0.4)
    } catch {
      // audio not available; silently ignore
    }
  }

  const pct = Math.max(0, Math.min(100, (remaining / seconds) * 100))

  return (
    <div className="fixed bottom-16 md:bottom-4 inset-x-0 z-40 px-4 animate-[slide-up_0.25s_cubic-bezier(0.16,1,0.3,1)]">
      <div className="max-w-3xl mx-auto rounded-2xl border border-(--color-border-strong) bg-(--color-surface-2) shadow-xl overflow-hidden">
        <div className="h-1 bg-(--color-surface-3)">
          <div
            className="h-full bg-(--color-accent) transition-all duration-1000 ease-linear"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex items-center gap-3 px-4 py-3">
          <span className="text-xs font-bold uppercase tracking-wide text-(--color-text-faint)">Rest</span>
          <span className="text-xl font-bold tabular-nums flex-1">{formatDuration(remaining)}</span>
          <button
            onClick={() => setRemaining((r) => r + 15)}
            aria-label="Add 15 seconds"
            className="h-9 w-9 flex items-center justify-center rounded-full bg-(--color-surface-3) text-(--color-text-dim)"
          >
            <Plus size={16} />
          </button>
          <button
            onClick={() => setRunning((r) => !r)}
            aria-label={running ? 'Pause' : 'Resume'}
            className="h-9 w-9 flex items-center justify-center rounded-full bg-(--color-surface-3) text-(--color-text-dim)"
          >
            {running ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button
            onClick={onDismiss}
            aria-label="Skip rest"
            className="h-9 w-9 flex items-center justify-center rounded-full bg-(--color-surface-3) text-(--color-text-dim)"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
