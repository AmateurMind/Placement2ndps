import React, { useEffect, useState } from 'react'
import { api } from '../services/api'
import InternshipCard from '../components/InternshipCard'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'

export default function RecruiterDashboard() {
  const [internships, setInternships] = useState([])
  const [eligible, setEligible] = useState([])

  useEffect(() => {
    const load = async () => {
      const ints = await api.get('/internships', { role: 'recruiter' })
      setInternships(ints)
    }
    load()
  }, [])

  const onViewEligible = async (it) => {
    const list = await api.get(`/recruiters/eligible?internshipId=${it.id}`, { role: 'recruiter' })
    setEligible(list)
  }

  return (
    <div className="space-y-6">
      <Card id="overview">
        <div className="font-semibold text-lg text-forest">🏢 Recruiter Dashboard</div>
        <div className="text-sm text-gray-600">View eligible students for a posting (dummy data only).</div>
      </Card>

      <div id="internships" className="space-y-2">
        <div className="font-semibold text-lg text-forest">💼 Internships</div>
        <div className="grid md:grid-cols-2 gap-4">
          {internships.map(it => (
            <div key={it.id} className="space-y-2">
              <InternshipCard internship={it} />
              <Button variant="secondary" onClick={() => onViewEligible(it)}>View Eligible Students</Button>
            </div>
          ))}
        </div>
      </div>

      <div id="eligible" className="space-y-2">
        <div className="font-semibold text-lg text-forest">✅ Eligible Students</div>
        <div className="grid md:grid-cols-2 gap-4">
          {eligible.map(s => (
            <Card key={s.id}>
              <div className="font-medium text-forest">{s.name}</div>
              <div className="text-sm text-gray-600">{s.department} • Sem {s.semester}</div>
              <div className="text-sm">Skills: {(s.skills||[]).join(', ')}</div>
            </Card>
          ))}
          {eligible.length === 0 && (
            <EmptyState title="No eligible students" description="Select an internship to see eligible students." />
          )}
        </div>
      </div>
    </div>
  )
}
