export function Sparkline({
  values,
  stroke = '#e0533c',
}: {
  values: Array<number | null>
  stroke?: string
}) {
  const numeric = values.filter((v): v is number => v !== null)
  if (numeric.length < 2) {
    return (
      <div
        aria-hidden="true"
        className="bg-hatched-gap h-8 w-24 rounded-md border border-slate-200 dark:border-slate-700"
      />
    )
  }

  const min = Math.min(...numeric)
  const max = Math.max(...numeric)
  const range = max - min || 1
  const width = 96
  const height = 32
  const pad = 3

  // Build segments broken by null gaps
  const segments: string[] = []
  let currentPath = ''
  values.forEach((val, idx) => {
    const x =
      values.length === 1
        ? width / 2
        : pad + (idx / (values.length - 1)) * (width - pad * 2)
    if (val === null) {
      if (currentPath) {
        segments.push(currentPath)
        currentPath = ''
      }
      return
    }
    const y =
      height - pad - ((val - min) / range) * (height - pad * 2)
    currentPath += currentPath
      ? ` L ${x.toFixed(1)} ${y.toFixed(1)}`
      : `M ${x.toFixed(1)} ${y.toFixed(1)}`
  })
  if (currentPath) segments.push(currentPath)

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className="h-8 w-24 shrink-0 overflow-visible"
    >
      {segments.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  )
}
