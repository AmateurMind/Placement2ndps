import React, { useEffect, useState } from 'react'
import { api } from '../services/api'
import ApplicationTable from '../components/ApplicationTable'
import Card from '../components/ui/Card'
import Modal from '../components/ui/Modal'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function MentorDashboard() {
  const { user } = useAuth()
  const toast = useToast()
  const [applications, setApplications] = useState([])
  const [scheduleApp, setScheduleApp] = useState(null)
  const [scheduleDate, setScheduleDate] = useState('')
  const [rejectApp, setRejectApp] = useState(null)

  useEffect(() => {
    const load = async () => {
      const apps = await api.get('/applications/enriched', { role: 'mentor' })
      setApplications(apps)
    }
    load()
  }, [])

  const refresh = async () => {
    const apps = await api.get('/applications/enriched', { role: 'mentor' })
    setApplications(apps)
  }

  const onApprove = async (applicationId) => {
    const a = applications.find(x => x.id === applicationId)
    const feedback = prompt('Optional feedback for student:') || ''
    try {
      await api.post(`/applications/${applicationId}/approve`, { feedback }, { role: 'mentor' })
      await refresh()
      toast.success('Application approved', `${a?.student?.name || a?.studentId || applicationId}`)
    } catch (e) {
      toast.error('Could not approve', e.message)
    }
  }

  const onReject = (applicationId) => {
    const a = applications.find(x => x.id === applicationId)
    setRejectApp(a || { id: applicationId })
  }

  const confirmReject = async () => {
    if (!rejectApp) return
    try {
      await api.post(`/applications/${rejectApp.id}/reject`, {}, { role: 'mentor' })
      setRejectApp(null)
      await refresh()
      toast.info('Application rejected', `${rejectApp.student?.name || rejectApp.studentId || rejectApp.id}`)
    } catch (e) {
      toast.error('Could not reject', e.message)
    }
  }

  const onSchedule = (applicationId) => {
    const a = applications.find(x => x.id === applicationId)
    const defaultDate = new Date(Date.now() + 3*24*60*60*1000).toISOString().slice(0,10)
    setScheduleDate(defaultDate)
    setScheduleApp(a || { id: applicationId })
  }

  const confirmSchedule = async () => {
    if (!scheduleApp) return
    const iso = scheduleDate ? `${scheduleDate}T09:00:00.000Z` : undefined
    try {
      await api.post(`/applications/${scheduleApp.id}/schedule`, { date: iso }, { role: 'mentor' })
      setScheduleApp(null)
      await refresh()
      toast.success('Interview scheduled', scheduleDate)
    } catch (e) {
      toast.error('Could not schedule', e.message)
    }
  }

  return (
    <div className="space-y-6">
      <Card id="overview">
        <div className="font-semibold text-lg text-forest">👨‍🏫 Mentor Dashboard</div>
        <div className="text-sm text-gray-600">Approve or reject applications and schedule interviews.</div>
      </Card>

      <div id="applications" className="space-y-2">
        <div className="font-semibold text-lg text-forest">📄 Applications</div>
        <Card>
          <ApplicationTable applications={applications} onApprove={onApprove} onReject={onReject} onSchedule={onSchedule} />
        </Card>
      </div>

      {/* Schedule modal */}
      <Modal
        open={!!scheduleApp}
        title="Schedule Interview"
        onClose={() => setScheduleApp(null)}
        onConfirm={confirmSchedule}
        confirmText="Schedule"
      >
        <label className="block text-sm text-gray-700 mb-2">Interview date</label>
        <input
          type="date"
          className="border border-linen rounded-md p-2 w-full"
          value={scheduleDate}
          onChange={(e) => setScheduleDate(e.target.value)}
        />
      </Modal>

      {/* Reject confirmation modal */}
      <Modal
        open={!!rejectApp}
        title="Reject Application"
        onClose={() => setRejectApp(null)}
        onConfirm={confirmReject}
        confirmText="Reject"
        confirmVariant="secondary"
      >
        <div className="text-sm text-gray-700">
          Are you sure you want to reject this application?
          {rejectApp?.student?.name && (
            <div className="mt-1 text-forest font-medium">{rejectApp.student.name}</div>
          )}
        </div>
      </Modal>
    </div>
  )
}
