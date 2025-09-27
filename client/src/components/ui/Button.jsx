import React from 'react'

const variants = {
  primary: 'bg-saffron text-white hover:opacity-90',
  secondary: 'bg-forest text-white hover:opacity-90',
  subtle: 'bg-linen text-forest hover:bg-linen/80',
  disabled: 'bg-gray-200 text-gray-500 cursor-not-allowed',
}

export default function Button({ className = '', variant = 'primary', disabled = false, children, ...rest }) {
  const base = 'inline-flex items-center justify-center px-3 py-2 rounded-md text-sm font-medium transition'
  const cls = `${base} ${variants[variant] || variants.primary} ${className}`
  return (
    <button className={cls} disabled={disabled || variant==='disabled'} {...rest}>
      {children}
    </button>
  )
}
