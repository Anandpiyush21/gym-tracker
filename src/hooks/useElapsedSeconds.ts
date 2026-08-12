import { useEffect, useState } from 'react'

export function useElapsedSeconds(startTimeISO: string, pausedAtISO?: string): number {
  const [, forceTick] = useState(0)

  useEffect(() => {
    if (pausedAtISO) return
    const interval = setInterval(() => forceTick((n) => n + 1), 1000)
    return () => clearInterval(interval)
  }, [pausedAtISO])

  const end = pausedAtISO ? new Date(pausedAtISO).getTime() : Date.now()
  const start = new Date(startTimeISO).getTime()
  return Math.max(0, Math.floor((end - start) / 1000))
}
