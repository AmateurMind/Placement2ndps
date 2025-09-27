import React from 'react'

export default function Modal({ open, title, children, onClose, onConfirm, confirmText = 'Confirm', confirmVariant = 'primary' }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />
      <div className="relative bg-white border border-linen rounded-xl shadow-soft w-[95%] max-w-md p-4">
        <div className="text-lg font-semibold text-forest">{title}</div>
        <div className="mt-3">{children}</div>
        <div className="mt-4 flex justify-end gap-2">
          <button className="px-3 py-2 rounded-md bg-linen text-forest hover:bg-linen/80" onClick={onClose}>Cancel</button>
          <button className={`px-3 py-2 rounded-md ${confirmVariant==='primary'?'bg-saffron text-white':'bg-forest text-white'} hover:opacity-90`} onClick={onConfirm}>{confirmText}</button>
        </div>
      </div>
    </div>
  )
}