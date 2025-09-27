import React, { useEffect, useMemo, useState } from 'react'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function NotificationsBadge() {
  const { role, user } = useAuth()
  const [count, setCount] = useState(0)

  useEffect(() => {
    const load = async () => {
      if (role === 'mentor') {
        const apps = await api.get('/applications', { role: 'mentor' })
        setCount(apps.filter(a => a.status === 'applied').length)
      } else if (role === 'student' && user) {
        const apps = await api.get('/applications', { role: 'student', userId: user.id })
        setCount(apps.length)
      } else if (role === 'admin') {
        const a = await api.get('/analytics', { role: 'admin' })
        setCount(a.upcomingInterviews)
      } else {
        setCount(0)
      }
    }
    load()
  }, [role, user])

  if (!role) return null
  return (
    <div className="relative inline-flex items-center">
      <span className="text-sm text-gray-500">Notifications</span>
      <span className="ml-1 inline-flex items-center justify-center w-6 h-6 text-xs bg-blue-600 text-white rounded-full">{count}</span>
    </div>
  )
}
