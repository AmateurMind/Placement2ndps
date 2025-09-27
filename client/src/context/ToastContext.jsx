import React, { createContext, useContext, useMemo, useRef, useState } from 'react'

const ToastCtx = createContext(null)
let idSeq = 1

function ToastContainer({ toasts, remove }) {
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2">
      {toasts.map(t => (
        <div key={t.id} className={`min-w-[240px] max-w-sm rounded-xl border shadow-soft p-3 text-sm bg-white ${
          t.type==='success' ? 'border-emerald-200' : t.type==='error' ? 'border-red-200' : 'border-linen'
        }`}>
          <div className="flex items-start gap-2">
            <div className={`h-2.5 w-2.5 rounded-full mt-1 ${
              t.type==='success' ? 'bg-emerald-500' : t.type==='error' ? 'bg-red-500' : 'bg-saffron'
            }`} />
            <div className="flex-1">
              <div className="font-medium text-forest">{t.title}</div>
              {t.message && <div className="text-gray-700 mt-0.5">{t.message}</div>}
            </div>
            <button className="text-gray-500 hover:text-forest" onClick={() => remove(t.id)}>✕</button>
          </div>
        </div>
      ))}
    </div>
  )
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef(new Map())

  const remove = (id) => {
    setToasts((prev) => prev.filter(t => t.id !== id))
    const tm = timers.current.get(id)
    if (tm) clearTimeout(tm)
    timers.current.delete(id)
  }

  const push = ({ type = 'info', title, message, duration = 3000 }) => {
    const id = idSeq++
    const toast = { id, type, title, message }
    setToasts(prev => [...prev, toast])
    const tm = setTimeout(() => remove(id), duration)
    timers.current.set(id, tm)
  }

  const api = useMemo(() => ({
    success: (title, message, duration) => push({ type: 'success', title, message, duration }),
    error: (title, message, duration) => push({ type: 'error', title, message, duration }),
    info: (title, message, duration) => push({ type: 'info', title, message, duration }),
  }), [])

  return (
    <ToastCtx.Provider value={api}>
      {children}
      <ToastContainer toasts={toasts} remove={remove} />
    </ToastCtx.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastCtx)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}