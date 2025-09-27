import React from 'react'
import Card from './ui/Card'

export default function AnalyticsCards({ stats }) {
  const items = [
    { label: 'Unplaced Students', value: stats?.unplacedCount ?? '-', icon: '🎓', tone: 'bg-linen' },
    { label: 'Total Applications', value: stats?.totalApplications ?? '-', icon: '📄', tone: 'bg-saffron/10' },
    { label: 'Upcoming Interviews', value: stats?.upcomingInterviews ?? '-', icon: '📅', tone: 'bg-forest/10' },
  ]
  return (
    <div className="grid md:grid-cols-3 gap-4">
      {items.map((it) => (
        <Card key={it.label} className="">
          <div className="flex items-center gap-3">
            <div className={`h-9 w-9 rounded-full flex items-center justify-center ${it.tone}`}>
              <span className="text-base">{it.icon}</span>
            </div>
            <div>
              <div className="text-sm text-forest/80">{it.label}</div>
              <div className="text-2xl font-semibold text-forest leading-tight">{it.value}</div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}
