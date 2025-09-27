import React, { useMemo } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import RoleSelector from './components/RoleSelector'
import StudentDashboard from './dashboards/StudentDashboard'
import MentorDashboard from './dashboards/MentorDashboard'
import AdminDashboard from './dashboards/AdminDashboard'
import RecruiterDashboard from './dashboards/RecruiterDashboard'
import { useAuth } from './context/AuthContext'
import AppShell from './components/layout/AppShell'

function ProtectedRoute({ children, roles }) {
  const { role } = useAuth()
  if (!role) return <Navigate to="/" replace />
  if (roles && !roles.includes(role)) return <Navigate to="/" replace />
  return children
}

export default function App() {
  const navigate = useNavigate()
  const { role } = useAuth()

  const navForRole = useMemo(() => {
    switch (role) {
      case 'student':
        return [
          { label: 'Profile', href: '#profile' },
          { label: 'Recommended', href: '#recommended' },
          { label: 'Internships', href: '#internships' },
          { label: 'Applications', href: '#applications' },
        ]
      case 'mentor':
        return [
          { label: 'Overview', href: '#overview' },
          { label: 'Applications', href: '#applications' },
        ]
      case 'admin':
        return [
          { label: 'Analytics', href: '#analytics' },
          { label: 'Post Internship', href: '#post' },
          { label: 'Internships', href: '#internships' },
          { label: 'Applications', href: '#applications' },
        ]
      case 'recruiter':
        return [
          { label: 'Overview', href: '#overview' },
          { label: 'Internships', href: '#internships' },
          { label: 'Eligible', href: '#eligible' },
        ]
      default:
        return []
    }
  }, [role])

  return (
    <div className="min-h-screen">
      <Navbar onLogoClick={() => navigate('/')} />
      <div className="container mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<RoleSelector />} />
          <Route
            path="/dashboard/student"
            element={
              <ProtectedRoute roles={["student"]}>
                <AppShell navItems={navForRole}>
                  <StudentDashboard />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/mentor"
            element={
              <ProtectedRoute roles={["mentor"]}>
                <AppShell navItems={navForRole}>
                  <MentorDashboard />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/admin"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AppShell navItems={navForRole}>
                  <AdminDashboard />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/recruiter"
            element={
              <ProtectedRoute roles={["recruiter"]}>
                <AppShell navItems={navForRole}>
                  <RecruiterDashboard />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to={role ? `/dashboard/${role}` : '/'} replace />} />
        </Routes>
      </div>
    </div>
  )
}
