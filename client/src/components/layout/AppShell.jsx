import React, { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'

export default function AppShell({ navItems = [], children }) {
  const { role } = useAuth()
  const [open, setOpen] = useState(false)
  const [hash, setHash] = useState(typeof window !== 'undefined' ? window.location.hash : '')

  useEffect(() => {
    const onHash = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const isActive = (href) => hash === href

  const go = (href) => {
    setOpen(false)
    if (href) window.location.hash = href
  }

  return (
    <div className="grid md:grid-cols-[220px_1fr] gap-4 md:gap-6">
      <aside className={`bg-white border border-linen rounded-xl shadow-soft p-3 h-max md:sticky md:top-4 ${open ? '' : 'hidden'} md:block`}>
        <div className="px-2 py-2 text-sm uppercase tracking-wide text-forest/70">{role || 'Navigation'}</div>
        <nav className="flex flex-col">
          {navItems.map((item) => (
            <button
              key={item.href}
              onClick={() => go(item.href)}
              className={`text-left px-3 py-2 rounded-md my-0.5 transition ${isActive(item.href) ? 'bg-saffron/10 text-forest border border-saffron/30' : 'text-forest hover:bg-linen'}`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </aside>
      <section>
        <div className="md:hidden mb-4">
          <button onClick={() => setOpen((o) => !o)} className="px-3 py-2 rounded-md bg-forest text-white">
            {open ? 'Close Menu' : 'Open Menu'}
          </button>
        </div>
        {children}
      </section>
    </div>
  )
}