import React from 'react'

function prettify(status = '') {
  return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

export default function StatusPill({ status }) {
  const map = {
    applied: 'bg-linen text-forest border-linen',
    approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    interview_scheduled: 'bg-sky-50 text-sky-700 border-sky-200',
    offered: 'bg-saffron/10 text-saffron border-saffron/30',
    rejected: 'bg-red-50 text-red-700 border-red-200',
  }
  const cls = map[status] || 'bg-gray-100 text-gray-700 border-gray-200'
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${cls}`}>
      {prettify(status)}
    </span>
  )
}
