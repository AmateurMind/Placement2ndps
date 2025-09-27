import React from 'react'
import Card from './ui/Card'
import Button from './ui/Button'

export default function InternshipCard({ internship, onApply, isApplied }) {
  return (
    <Card className="">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-lg font-semibold text-forest">{internship.companyName}</div>
          <div className="text-sm text-gray-600">{internship.position}</div>
        </div>
        <div className="text-sm text-gray-500">{internship.duration} • {internship.stipend}</div>
      </div>
      <div className="mt-3 text-sm">
        <div><span className="font-medium text-forest">Required:</span> {(internship.requiredSkills||[]).join(', ')}</div>
        <div><span className="font-medium text-forest">Eligible Depts:</span> {(internship.departmentEligibility||[]).join(', ')}</div>
      </div>
      {onApply && (
        <Button disabled={isApplied} onClick={() => onApply(internship)} className="mt-4" variant={isApplied?'disabled':'primary'}>
          {isApplied ? 'Applied' : 'Apply'}
        </Button>
      )}
    </Card>
  )
}
