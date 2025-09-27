import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'

export default function RoleSelector() {
  const { role, setRole, setUser } = useAuth()
  const [students, setStudents] = useState([])
  const [mentors, setMentors] = useState([])
  const [selectedUserId, setSelectedUserId] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    // Fetch dummy users without role restriction for selection UI
    const fetchLists = async () => {
      const [s, m] = await Promise.all([
        api.get('/students', { role: 'admin' }),
        api.get('/mentors', { role: 'admin' })
      ])
      setStudents(s)
      setMentors(m)
    }
    fetchLists()
  }, [])

  const usersForRole = useMemo(() => {
    if (role === 'student') return students
    if (role === 'mentor') return mentors
    return []
  }, [role, students, mentors])

  const onProceed = async () => {
    if (role === 'student' || role === 'mentor') {
      const user = usersForRole.find(u => u.id === selectedUserId)
      if (!user) return alert('Please select a user')
      setUser(user)
    } else {
      setUser(null)
    }
    if (role) navigate(`/dashboard/${role}`)
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Select Role</h1>
      <div className="grid md:grid-cols-2 gap-4">
        {['student','mentor','admin','recruiter'].map(r => (
          <button
            key={r}
            onClick={() => { setRole(r); setSelectedUserId('') }}
            className={`p-4 border rounded text-left hover:shadow ${role===r?'border-blue-600':'border-gray-200'}`}
          >
            <div className="font-medium capitalize">{r}</div>
            <div className="text-sm text-gray-500">{r==='student'?'Apply & track':'Access dashboard'}</div>
          </button>
        ))}
      </div>

      {(role==='student' || role==='mentor') && (
        <div className="mt-6">
          <label className="block text-sm text-gray-600 mb-2">Select {role}</label>
          <select value={selectedUserId} onChange={e=>setSelectedUserId(e.target.value)} className="w-full border rounded p-2">
            <option value="">-- Choose --</option>
            {usersForRole.map(u => (
              <option key={u.id} value={u.id}>{u.name} ({u.id})</option>
            ))}
          </select>
        </div>
      )}

      <button onClick={onProceed} className="mt-6 px-4 py-2 bg-blue-600 text-white rounded">Continue</button>
    </div>
  )
}
