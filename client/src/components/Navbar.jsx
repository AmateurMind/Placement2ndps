import React from 'react'
import { Link } from 'react-router-dom'
import NotificationsBadge from './NotificationsBadge'
import { useAuth } from '../context/AuthContext'

export default function Navbar({ onLogoClick }) {
  const { role, user, logout } = useAuth()
  return (
    <nav className="bg-white border-b">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <button onClick={onLogoClick} className="text-lg font-semibold">
          🎓 Campus Portal
        </button>
        <div className="flex items-center gap-4">
          {role && (
            <>
              <span className="text-sm text-gray-500 capitalize">Role: {role}</span>
              {user?.name && <span className="text-sm text-gray-500">{user.name}</span>}
              <NotificationsBadge />
              <button className="px-3 py-1 bg-red-50 text-red-600 rounded" onClick={logout}>Logout</button>
              <Link className="px-3 py-1 bg-blue-600 text-white rounded" to={`/dashboard/${role}`}>Dashboard</Link>
            </>
          )}
          {!role && (
            <Link className="px-3 py-1 bg-blue-600 text-white rounded" to="/">Get Started</Link>
          )}
        </div>
      </div>
    </nav>
  )
}
