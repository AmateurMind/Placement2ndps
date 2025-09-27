import React, { useMemo } from 'react'

export default function Chart({ data = [] }) {
  const max = useMemo(() => Math.max(1, ...data.map(d => Number(d.value || 0))), [data])
  return (
    <div className="space-y-2">
      {data.map((d) => {
        const pct = Math.round((Number(d.value || 0) / max) * 100)
        return (
          <div key={d.label} className="w-full">
            <div className="flex items-center justify-between text-sm text-forest/80">
              <span>{d.label}</span>
              <span className="font-medium text-forest">{d.value}</span>
            </div>
            <div className="h-2 bg-linen rounded-full overflow-hidden">
              <div className={`h-full ${d.color || 'bg-saffron'}`} style={{ width: `${pct}%` }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}