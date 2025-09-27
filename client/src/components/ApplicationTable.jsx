import React, { memo, useMemo } from 'react'
import PropTypes from 'prop-types'
import StatusPill from './ui/StatusPill'

// Constants for better maintainability
const APPLICATION_STATUS = {
  APPLIED: 'applied',
  APPROVED: 'approved',
  INTERVIEW_SCHEDULED: 'interview_scheduled',
  OFFERED: 'offered'
}

const ACTION_BUTTONS_CONFIG = {
  [APPLICATION_STATUS.APPLIED]: [
    { key: 'approve', label: 'Approve', variant: 'forest' },
    { key: 'reject', label: 'Reject', variant: 'red' }
  ],
  [APPLICATION_STATUS.APPROVED]: [
    { key: 'schedule', label: 'Schedule', variant: 'yellow' }
  ],
  [APPLICATION_STATUS.INTERVIEW_SCHEDULED]: [
    { key: 'offer', label: 'Send Offer', variant: 'saffron' }
  ],
  [APPLICATION_STATUS.OFFERED]: [
    { key: 'cert', label: 'Generate Cert', variant: 'indigo' }
  ]
}

// Action button component for better reusability
const ActionButton = memo(({ action, onClick, disabled = false }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`
      px-3 py-1.5 rounded-md text-white hover:opacity-90
      disabled:opacity-50 disabled:cursor-not-allowed
      text-xs md:text-sm font-medium transition-opacity
      focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-current
    `}
    style={{
      backgroundColor: `var(--color-${action.variant}-600)`
    }}
    aria-label={`${action.label} application`}
  >
    {action.label}
  </button>
))

ActionButton.displayName = 'ActionButton'
ActionButton.propTypes = {
  action: PropTypes.shape({
    key: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    variant: PropTypes.string.isRequired
  }).isRequired,
  onClick: PropTypes.func.isRequired,
  disabled: PropTypes.bool
}

// Table row component for better maintainability
const ApplicationTableRow = memo(({
  application,
  availableActions,
  onActionClick
}) => {
  const handleActionClick = (actionKey) => (e) => {
    e.preventDefault()
    onActionClick(actionKey, application.id)
  }

  const availableButtons = useMemo(() => {
    const statusActions = ACTION_BUTTONS_CONFIG[application.status] || []
    return statusActions.filter(action => availableActions.includes(action.key))
  }, [application.status, availableActions])

  return (
    <tr className="odd:bg-white even:bg-sand/60 hover:bg-sand/30 transition-colors">
      <td className="p-3 border border-linen/60">
        <div className="font-medium text-forest">
          {application.student?.name || 'Unknown Student'}
        </div>
        <div className="text-xs text-gray-500">
          ID: {application.studentId || application.id}
        </div>
      </td>
      <td className="p-3 border border-linen/60">
        <div className="font-medium">
          {application.internship?.companyName || 'Unknown Company'}
        </div>
        <div className="text-sm text-gray-600">
          {application.internship?.position || 'Unknown Position'}
        </div>
      </td>
      <td className="p-3 border border-linen/60">
        <StatusPill status={application.status} />
      </td>
      <td className="p-3 border border-linen/60">
        <div className="flex flex-wrap gap-2">
          {availableButtons.map(action => (
            <ActionButton
              key={action.key}
              action={action}
              onClick={handleActionClick(action.key)}
            />
          ))}
          {availableButtons.length === 0 && (
            <span className="text-xs text-gray-500 italic">No actions available</span>
          )}
        </div>
      </td>
    </tr>
  )
})

ApplicationTableRow.displayName = 'ApplicationTableRow'
ApplicationTableRow.propTypes = {
  application: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    student: PropTypes.shape({
      name: PropTypes.string,
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
    }),
    studentId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    internship: PropTypes.shape({
      companyName: PropTypes.string,
      position: PropTypes.string
    }),
    status: PropTypes.string.isRequired
  }).isRequired,
  availableActions: PropTypes.arrayOf(PropTypes.string).isRequired,
  onActionClick: PropTypes.func.isRequired
}

// Main component with improved error handling and performance
export default function ApplicationTable({
  applications = [],
  onApprove,
  onReject,
  onSchedule,
  onOffer,
  onCert,
  isLoading = false,
  error = null
}) {
  // Memoize available actions to prevent unnecessary recalculations
  const availableActions = useMemo(() => {
    const actions = []
    if (onApprove) actions.push('approve')
    if (onReject) actions.push('reject')
    if (onSchedule) actions.push('schedule')
    if (onOffer) actions.push('offer')
    if (onCert) actions.push('cert')
    return actions
  }, [onApprove, onReject, onSchedule, onOffer, onCert])

  // Handle action clicks with proper error handling
  const handleActionClick = (actionKey, applicationId) => {
    try {
      switch (actionKey) {
        case 'approve':
          onApprove?.(applicationId)
          break
        case 'reject':
          onReject?.(applicationId)
          break
        case 'schedule':
          onSchedule?.(applicationId)
          break
        case 'offer':
          onOffer?.(applicationId)
          break
        case 'cert':
          onCert?.(applicationId)
          break
        default:
          console.warn(`Unknown action: ${actionKey}`)
      }
    } catch (error) {
      console.error('Error handling action:', actionKey, error)
    }
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="overflow-x-auto">
        <div className="min-w-full border border-linen bg-white rounded-xl overflow-hidden text-sm p-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-forest"></div>
            <span className="ml-3 text-forest">Loading applications...</span>
          </div>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="overflow-x-auto">
        <div className="min-w-full border border-red-200 bg-red-50 rounded-xl overflow-hidden text-sm p-8">
          <div className="text-center text-red-600">
            <div className="text-lg font-medium mb-2">Error Loading Applications</div>
            <div className="text-sm">{error.message || 'An unexpected error occurred'}</div>
          </div>
        </div>
      </div>
    )
  }

  // Empty state
  if (!applications || applications.length === 0) {
    return (
      <div className="overflow-x-auto">
        <div className="min-w-full border border-linen bg-white rounded-xl overflow-hidden text-sm p-8">
          <div className="text-center text-gray-500">
            <div className="text-lg font-medium mb-2">No Applications Found</div>
            <div className="text-sm">No applications to display at this time.</div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table
        className="min-w-full border border-linen bg-white rounded-xl overflow-hidden text-sm"
        role="table"
        aria-label="Applications table"
      >
        <thead className="bg-linen/70">
          <tr className="text-left text-sm text-forest">
            <th className="p-3 border border-linen/60" scope="col">Student</th>
            <th className="p-3 border border-linen/60" scope="col">Internship</th>
            <th className="p-3 border border-linen/60" scope="col">Status</th>
            <th className="p-3 border border-linen/60" scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {applications.map(application => (
            <ApplicationTableRow
              key={application.id}
              application={application}
              availableActions={availableActions}
              onActionClick={handleActionClick}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}

ApplicationTable.propTypes = {
  applications: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    student: PropTypes.shape({
      name: PropTypes.string,
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
    }),
    studentId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    internship: PropTypes.shape({
      companyName: PropTypes.string,
      position: PropTypes.string
    }),
    status: PropTypes.string.isRequired
  })),
  onApprove: PropTypes.func,
  onReject: PropTypes.func,
  onSchedule: PropTypes.func,
  onOffer: PropTypes.func,
  onCert: PropTypes.func,
  isLoading: PropTypes.bool,
  error: PropTypes.instanceOf(Error)
}
