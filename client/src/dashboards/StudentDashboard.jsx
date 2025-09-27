import React, { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'
import InternshipCard from '../components/InternshipCard'
import ApplicationTable from '../components/ApplicationTable'
import Card from '../components/ui/Card'
import SectionHeader from '../components/ui/SectionHeader'
import Loader from '../components/ui/Loader'
import EmptyState from '../components/ui/EmptyState'
import { useToast } from '../context/ToastContext'

export default function StudentDashboard() {
  const { user } = useAuth()
  const toast = useToast()
  const [profile, setProfile] = useState(null)
  const [internships, setInternships] = useState([])
  const [recommended, setRecommended] = useState([])
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    const load = async () => {
      const [s, ints, apps, rec] = await Promise.all([
        api.get(`/students/${user.id}`, { role: 'student', userId: user.id }),
        api.get('/internships', { role: 'student', userId: user.id }),
        api.get('/applications/enriched', { role: 'student', userId: user.id }),
        api.get(`/match/${user.id}`, { role: 'student', userId: user.id })
      ])
      setProfile(s)
      setInternships(ints)
      setApplications(apps)
      setRecommended(rec)
    }
    load().finally(() => setLoading(false))
  }, [user])

  const appliedIds = useMemo(() => new Set(applications.map(a=>a.internshipId)), [applications])

  const onApply = async (internship) => {
    try {
      await api.post('/applications', { studentId: user.id, internshipId: internship.id }, { role: 'student', userId: user.id })
      const updated = await api.get('/applications/enriched', { role: 'student', userId: user.id })
      setApplications(updated)
      toast.success('Applied successfully', `${internship.companyName} — ${internship.position}`)
    } catch (e) {
      toast.error('Could not apply', e.message)
    }
  }

  const onCert = async (applicationId) => {
    const a = applications.find(x => x.id === applicationId)
    if (!a) return
    api.open(`/certificates/${a.studentId}/${a.internshipId}`, { role: 'student', userId: user.id })
  }

  if (!user) return <div>Select a student to continue</div>

  return (
    <div className="space-y-6">
      <Card id="profile">
        <div className="font-semibold text-lg text-forest">Profile</div>
        {profile && (
          <div className="mt-2 text-sm text-gray-700">
            <div><span className="text-forest font-medium">Name:</span> {profile.name}</div>
            <div><span className="text-forest font-medium">Department:</span> {profile.department}, <span className="text-forest font-medium">Semester:</span> {profile.semester}</div>
            <div><span className="text-forest font-medium">Skills:</span> {(profile.skills||[]).join(', ')}</div>
            <a className="text-saffron underline" href={profile.resumeLink} target="_blank" rel="noreferrer">Resume</a>
          </div>
        )}
      </Card>

      <div id="recommended" className="space-y-2">
        <SectionHeader title="Recommended Internships" count={recommended.length} description="Based on your skills and department" />
        {loading ? (
          <Card><Loader /></Card>
        ) : recommended.length === 0 ? (
          <EmptyState title="No recommendations yet" description="Try updating your profile skills to see better matches." />
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {recommended.map(it => (
              <InternshipCard key={it.id} internship={it} onApply={onApply} isApplied={appliedIds.has(it.id)} />
            ))}
          </div>
        )}
      </div>

      <div id="internships" className="space-y-2">
        <SectionHeader title="All Internships" count={internships.length} />
        {loading ? (
          <Card><Loader /></Card>
        ) : internships.length === 0 ? (
          <EmptyState title="No internships available" description="Please check back later." />
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {internships.map(it => (
              <InternshipCard key={it.id} internship={it} onApply={onApply} isApplied={appliedIds.has(it.id)} />
            ))}
          </div>
        )}
      </div>

      <div id="applications" className="space-y-2">
        <SectionHeader title="My Applications" count={applications.length} />
        {loading ? (
          <Card><Loader /></Card>
        ) : applications.length === 0 ? (
          <EmptyState title="No applications yet" description="Browse internships above and apply to get started." />
        ) : (
          <Card>
            <ApplicationTable applications={applications} onCert={onCert} />
          </Card>
        )}
      </div>
    </div>
  )
}
