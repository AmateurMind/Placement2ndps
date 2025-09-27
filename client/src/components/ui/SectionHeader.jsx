import React from 'react'
import Badge from './Badge'

export default function SectionHeader({ title, count, description, right }) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <div className="text-lg font-semibold text-forest flex items-center gap-2">
          <span>{title}</span>
          {typeof count === 'number' && (
            <Badge>{count}</Badge>
          )}
        </div>
        {description && (
          <div className="text-sm text-gray-600">{description}</div>
        )}
      </div>
      {right && (
        <div className="shrink-0">{right}</div>
      )}
    </div>
  )
}