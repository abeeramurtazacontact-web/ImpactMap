import { useEffect, useState } from 'react'

export function useCountUp(target: number, durationMs = 550): number {
  const [value, setValue] = useState(target)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const reduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches
    if (reduced || target <= 0) {
      setValue(target)
      return
    }

    let rafId = 0
    const start = performance.now()

    function tick(now: number) {
      const progress = Math.min(1, (now - start) / durationMs)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(target * eased))
      if (progress < 1) {
        rafId = requestAnimationFrame(tick)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [target, durationMs])

  return value
}
