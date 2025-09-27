import React, { useEffect, useState } from 'react'
import { api } from '../services/api'
import AnalyticsCards from '../components/AnalyticsCards'
import ApplicationTable from '../components/ApplicationTable'
import InternshipCard from '../components/InternshipCard'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Chart from '../components/ui/Chart'
import { useToast } from '../context/ToastContext'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const toast = useToast()
  const [internships, setInternships] = useState([])
  const [applications, setApplications] = useState([])
  const [form, setForm] = useState({ companyName:'', position:'', requiredSkills:'', departmentEligibility:'', stipend:'', duration:'' })
  const isValid = Boolean(form.companyName && form.position)

  const load = async () => {
    const [a, ints, apps] = await Promise.all([
      api.get('/analytics', { role: 'admin' }),
      api.get('/internships', { role: 'admin' }),
      api.get('/applications/enriched', { role: 'admin' })
    ])
    setStats(a)
    setInternships(ints)
    setApplications(apps)
  }

  useEffect(() => { load() }, [])

  const submit = async (e) => {
    e.preventDefault()
    const payload = {
      companyName: form.companyName,
      position: form.position,
      requiredSkills: form.requiredSkills.split(',').map(s=>s.trim()).filter(Boolean),
      departmentEligibility: form.departmentEligibility.split(',').map(s=>s.trim()).filter(Boolean),
      stipend: form.stipend,
      duration: form.duration,
    }
    try {
      await api.post('/internships', payload, { role: 'admin' })
      setForm({ companyName:'', position:'', requiredSkills:'', departmentEligibility:'', stipend:'', duration:'' })
      await load()
      toast.success('Internship posted', `${payload.companyName} — ${payload.position}`)
    } catch (e) {
      toast.error('Could not post internship', e.message)
    }
  }

  const onOffer = async (applicationId) => {
    const a = applications.find(x => x.id === applicationId)
    try {
      await api.post(`/applications/${applicationId}/offer`, { offerDetails: 'Internship Offer' }, { role: 'admin' })
      await load()
      toast.success('Offer made', `${a?.student?.name || a?.studentId || applicationId}`)
    } catch (e) {
      toast.error('Could not make offer', e.message)
    }
  }

  return (
    <div className="space-y-6">
      <div id="analytics" className="space-y-3">
        <AnalyticsCards stats={stats} />
        <Card>
          <div className="text-sm text-forest/80 mb-2">📊 Overview</div>
          <Chart data={[
            { label: 'Unplaced Students', value: stats?.unplacedCount ?? 0, color: 'bg-forest' },
            { label: 'Total Applications', value: stats?.totalApplications ?? 0, color: 'bg-saffron' },
            { label: 'Upcoming Interviews', value: stats?.upcomingInterviews ?? 0, color: 'bg-emerald-600' },
          ]} />
        </Card>
      </div>

      <Card id="post">
        <div className="font-semibold mb-3 text-forest">📝 Post New Internship</div>
        <form className="grid md:grid-cols-3 gap-3" onSubmit={submit}>
          <label className="sr-only" htmlFor="companyName">Company Name</label>
          <input id="companyName" className="border border-linen p-2 rounded focus:outline-none focus:ring-2 focus:ring-saffron/40" placeholder="Company Name *" value={form.companyName} onChange={e=>setForm({...form, companyName:e.target.value})} />
          <label className="sr-only" htmlFor="position">Position</label>
          <input id="position" className="border border-linen p-2 rounded focus:outline-none focus:ring-2 focus:ring-saffron/40" placeholder="Position *" value={form.position} onChange={e=>setForm({...form, position:e.target.value})} />
          <label className="sr-only" htmlFor="skills">Required Skills</label>
          <input id="skills" className="border border-linen p-2 rounded focus:outline-none focus:ring-2 focus:ring-saffron/40" placeholder="Required Skills (comma)" value={form.requiredSkills} onChange={e=>setForm({...form, requiredSkills:e.target.value})} />
          <label className="sr-only" htmlFor="depts">Eligible Departments</label>
          <input id="depts" className="border border-linen p-2 rounded focus:outline-none focus:ring-2 focus:ring-saffron/40" placeholder="Eligible Depts (comma)" value={form.departmentEligibility} onChange={e=>setForm({...form, departmentEligibility:e.target.value})} />
          <label className="sr-only" htmlFor="stipend">Stipend</label>
          <input id="stipend" className="border border-linen p-2 rounded focus:outline-none focus:ring-2 focus:ring-saffron/40" placeholder="Stipend" value={form.stipend} onChange={e=>setForm({...form, stipend:e.target.value})} />
          <label className="sr-only" htmlFor="duration">Duration</label>
          <input id="duration" className="border border-linen p-2 rounded focus:outline-none focus:ring-2 focus:ring-saffron/40" placeholder="Duration" value={form.duration} onChange={e=>setForm({...form, duration:e.target.value})} />
          <Button variant={isValid ? 'primary' : 'disabled'} disabled={!isValid} type="submit" className="md:col-span-1">Post</Button>
        </form>
        {!isValid && <div className="text-xs text-red-600 mt-2">Fields marked * are required.</div>}
      </Card>

      <div id="internships" className="space-y-2">
        <div className="font-semibold text-lg text-forest">💼 Internships</div>
        <div className="grid md:grid-cols-2 gap-4">
          {internships.map(it => (
            <InternshipCard key={it.id} internship={it} />
          ))}
        </div>
      </div>

      <div id="applications" className="space-y-2">
        <div className="font-semibold text-lg text-forest">📨 Applications</div>
        <ApplicationTable applications={applications} onOffer={onOffer} />
      </div>
    </div>
  )
}
