import React from 'react'

export default function EmptyState({ title = 'Nothing here yet', description, children, className = '' }) {
  return (
    <div className={`border border-linen bg-white rounded-xl p-6 text-center ${className}`}>
      <div className="text-forest font-medium">{title}</div>
      {description && <div className="text-sm text-gray-600 mt-1">{description}</div>}
      {children && <div className="mt-3">{children}</div>}
    </div>
  )
}