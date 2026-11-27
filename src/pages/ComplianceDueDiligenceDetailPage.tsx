import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save } from 'lucide-react'
import Breadcrumb from '../components/Breadcrumb'
import DocumentCategoryCard from '../components/DocumentCategoryCard'
import { getComplianceDueDiligenceCases, saveComplianceDueDiligenceCase } from '../data/complianceDueDiligence'
import { getVendorDocuments } from '../data/vendorDocuments'
import { vendors } from '../data/vendors'
import { useCurrentUser } from '../context/useCurrentUser'
import type {
  ComplianceDueDiligenceOutcome,
  ComplianceDueDiligenceStatus,
} from '../types/complianceDueDiligence'

const statusOptions: ComplianceDueDiligenceStatus[] = ['Pending', 'In Progress', 'Completed', 'Rejected']
const outcomeOptions: ComplianceDueDiligenceOutcome[] = [
  'Not Recorded',
  'Satisfactory',
  'Action Required',
  'Unsatisfactory',
]

function isStatus(value: string): value is ComplianceDueDiligenceStatus {
  return statusOptions.some((option) => option === value)
}

function isOutcome(value: string): value is ComplianceDueDiligenceOutcome {
  return outcomeOptions.some((option) => option === value)
}

export default function ComplianceDueDiligenceDetailPage() {
  const { id } = useParams()
  const { currentUser } = useCurrentUser()

  if (!currentUser.visiblePages.includes('compliance-due-diligence')) {
    return <Navigate to="/dashboard" replace />
  }

  return <ComplianceCaseReview key={`${id ?? 'missing'}-${currentUser.id}`} />
}

function ComplianceCaseReview() {
  const { id } = useParams()
  const { currentUser } = useCurrentUser()
  const record = getComplianceDueDiligenceCases().find((item) => item.id === id)
  const [status, setStatus] = useState<ComplianceDueDiligenceStatus>(record?.status ?? 'Pending')
  const [outcome, setOutcome] = useState<ComplianceDueDiligenceOutcome>(record?.outcome ?? 'Not Recorded')
  const [findings, setFindings] = useState(record?.assessmentFindings ?? '')
  const [comments, setComments] = useState(record?.reviewerComments ?? '')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  if (!record) {
    return (
      <div>
        <Breadcrumb items={[{ label: 'Compliance Due Diligence', to: '/compliance-due-diligence' }, 'Review']} />
        <h1 className="mt-3 text-3xl font-bold text-slate-900">Due diligence case not found</h1>
      </div>
    )
  }

  const caseRecord = record
  const vendor = vendors.find((item) => item.vendorId === caseRecord.vendorId)
  const documentCategories = getVendorDocuments(caseRecord.vendorName, caseRecord.vendorId)

  function handleSave() {
    setNotice('')
    setError('')
    if (status === 'Completed' && (!findings.trim() || outcome === 'Not Recorded')) {
      setError('Add assessment findings and record an outcome before completing this review.')
      return
    }

    try {
      saveComplianceDueDiligenceCase(
        caseRecord.id,
        { status, outcome, assessmentFindings: findings, reviewerComments: comments },
        currentUser.name,
      )
      setNotice('Compliance due diligence review saved.')
    } catch (saveError) {
      console.error(`Unable to save Compliance Due Diligence case ${caseRecord.id}.`, saveError)
      setError('Unable to save this review. Please try again.')
    }
  }

  return (
    <div>
      <Breadcrumb
        items={[{ label: 'Compliance Due Diligence', to: '/compliance-due-diligence' }, 'Review']}
      />
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{caseRecord.vendorName}</h1>
          <p className="mt-1 text-slate-500">Compliance Due Diligence - {caseRecord.id}</p>
        </div>
        <Link
          to="/compliance-due-diligence"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to cases
        </Link>
      </div>

      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">Vendor Information</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Vendor ID</dt>
            <dd className="mt-1 font-semibold text-slate-800">{caseRecord.vendorId}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Vendor Class</dt>
            <dd className="mt-1 font-semibold text-slate-800">{caseRecord.vendorClass}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Risk Category</dt>
            <dd className="mt-1 font-semibold text-slate-800">{caseRecord.riskCategory}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Vendor Status</dt>
            <dd className="mt-1 font-semibold text-slate-800">{vendor?.status ?? '—'}</dd>
          </div>
        </dl>
        {vendor && (
          <Link
            to={`/vendors/${vendor.id}`}
            className="mt-4 inline-flex text-sm font-semibold text-brand-600 hover:underline"
          >
            Open vendor profile
          </Link>
        )}
      </section>

      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">Vendor Documents</h2>
        <p className="mt-1 text-sm text-slate-500">
          Review the submitted documentation and confirm current expiry dates.
        </p>
        <div className="mt-4 divide-y divide-slate-200">
          {documentCategories.map((category) => (
            <DocumentCategoryCard
              key={category.title}
              category={category}
              vendorId={caseRecord.vendorId}
              canEditExpiry={currentUser.isReviewer || currentUser.isGroupHead}
            />
          ))}
        </div>
      </section>

      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">Compliance Assessment</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-700">
            Review status
            <select
              value={status}
              onChange={(event) => {
                if (isStatus(event.currentTarget.value)) setStatus(event.currentTarget.value)
              }}
              className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-normal"
            >
              {statusOptions.map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Review outcome
            <select
              value={outcome}
              onChange={(event) => {
                if (isOutcome(event.currentTarget.value)) setOutcome(event.currentTarget.value)
              }}
              className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-normal"
            >
              {outcomeOptions.map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>
        </div>
        <label className="mt-5 block text-sm font-semibold text-slate-700">
          Assessment findings
          <textarea
            value={findings}
            onChange={(event) => setFindings(event.target.value)}
            rows={5}
            placeholder="Record the Compliance assessment findings..."
            className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-normal focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
          />
        </label>
        <label className="mt-5 block text-sm font-semibold text-slate-700">
          Reviewer comments
          <textarea
            value={comments}
            onChange={(event) => setComments(event.target.value)}
            rows={3}
            placeholder="Add comments or follow-up actions..."
            className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-normal focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
          />
        </label>
        {caseRecord.lastUpdated && (
          <p className="mt-4 text-xs text-slate-500">
            Last saved by {caseRecord.lastUpdatedBy ?? 'Compliance reviewer'} on{' '}
            {new Date(caseRecord.lastUpdated).toLocaleString()}
          </p>
        )}
        {error && <p role="alert" className="mt-4 text-sm font-medium text-red-600">{error}</p>}
        {notice && <p role="status" className="mt-4 text-sm font-medium text-emerald-700">{notice}</p>}
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <Save className="h-4 w-4" />
            Save Review
          </button>
        </div>
      </section>
    </div>
  )
}
