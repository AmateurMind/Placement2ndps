import React from 'react'

export default function Loader({ label = 'Loading...', className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-3 py-6 ${className}`}>
      <div className="h-5 w-5 rounded-full border-2 border-linen border-t-saffron animate-spin" />
      <span className="text-sm text-gray-600">{label}</span>
    </div>
  )
}