import React from 'react'

export default function Badge({ children, className = '' }) {
  return (
    <span className={`inline-flex items-center rounded-full bg-linen text-forest px-2 py-0.5 text-xs border border-linen ${className}`}>
      {children}
    </span>
  )
}
