import React from 'react'

export default function Card({ className = '', children }) {
  return (
    <div className={`bg-white border border-linen rounded-xl shadow-soft p-4 md:p-5 ${className}`}>
      {children}
    </div>
  )
}
