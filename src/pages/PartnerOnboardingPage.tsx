import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Eye, FileText, Plus, ExternalLink } from 'lucide-react'
import Breadcrumb from '../components/Breadcrumb'
import Pagination from '../components/Pagination'
import PartnerStatusBadge from '../components/PartnerStatusBadge'
import NewPartnerRequestModal from '../components/NewPartnerRequestModal'
import SubmittedSuccessModal from '../components/SubmittedSuccessModal'
import { addPartnerSubmission, partnerSubmissions } from '../data/partnerSubmissions'
import { useCurrentUser } from '../context/useCurrentUser'
import type { PartnerOnboardingStatus } from '../types/partnerOnboarding'

const PAGE_SIZE = 5

type TabKey = 'current' | 'historical' | 'invited'

const CURRENT_STATUSES: PartnerOnboardingStatus[] = ['Form Shared', 'Form Returned', 'Pending']
const HISTORICAL_STATUSES: PartnerOnboardingStatus[] = ['Approved', 'Rejected']
const INVITED_STATUSES: PartnerOnboardingStatus[] = ['Form Shared']

const STATUSES_BY_TAB: Record<TabKey, PartnerOnboardingStatus[]> = {
  current: CURRENT_STATUSES,
  historical: HISTORICAL_STATUSES,
  invited: INVITED_STATUSES,
}

export default function PartnerOnboardingPage() {
  const { currentUser } = useCurrentUser()
  const canInitiate = currentUser.role === 'Initiator - Procurement'
  const [tab, setTab] = useState<TabKey>('current')
  const [search, setSearch] = useState('')
  const [date, setDate] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [requestModalOpen, setRequestModalOpen] = useState(false)
  const [invitedEmail, setInvitedEmail] = useState('')
  const [successOpen, setSuccessOpen] = useState(false)
  const [submissionsVersion, setSubmissionsVersion] = useState(0)

  const statusOptions = STATUSES_BY_TAB[tab]

  function handleTabChange(next: TabKey) {
    setTab(next)
    setStatus('')
    setPage(1)
  }

  const filtered = useMemo(() => {
    void submissionsVersion
    const scopeStatuses = STATUSES_BY_TAB[tab]
    const query = search.trim().toLowerCase()
    return partnerSubmissions.filter((submission) => {
      if (!scopeStatuses.includes(submission.status)) return false
      if (status && submission.status !== status) return false
      const displayedDate =
        tab === 'invited' ? submission.formSharedDate ?? submission.submittedDate : submission.submittedDate
      if (date && displayedDate !== date) return false
      if (
        query &&
        !submission.partnerId.toLowerCase().includes(query) &&
        !submission.partnerName.toLowerCase().includes(query) &&
        !(submission.caseId ?? '').toLowerCase().includes(query)
      ) {
        return false
      }
      return true
    })
  }, [tab, search, date, status, submissionsVersion])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function handleNewPartnerRequest(partnerName: string, partnerEmail: string) {
    addPartnerSubmission(partnerName, partnerEmail)
    setSubmissionsVersion((v) => v + 1)
    setRequestModalOpen(false)
    setInvitedEmail(partnerEmail)
    setSuccessOpen(true)
  }

  return (
    <div>
      <Breadcrumb items={['Partnership Onboarding']} />

      <div className="mt-3 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Partnership Onboarding</h1>
          <p className="mt-1 text-slate-500">
            Manage partner onboarding invitations, information review, case creation, and approvals
          </p>
        </div>
        {canInitiate && (
          <button
            type="button"
            onClick={() => setRequestModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <Plus className="h-4 w-4" />
            New Request
          </button>
        )}
      </div>

      <div className="mt-6 inline-flex gap-1 rounded-lg bg-white p-1">
        <button
          type="button"
          onClick={() => handleTabChange('current')}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            tab === 'current' ? 'bg-slate-100 text-brand-600' : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          Today&apos;s Transactions
        </button>
        <button
          type="button"
          onClick={() => handleTabChange('historical')}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            tab === 'historical' ? 'bg-slate-100 text-brand-600' : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          Historical Review
        </button>
        {canInitiate && (
          <button
            type="button"
            onClick={() => handleTabChange('invited')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              tab === 'invited' ? 'bg-slate-100 text-brand-600' : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            Intending Partners
          </button>
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:grid-cols-3">
        <div>
          <label htmlFor="search-partner" className="text-sm font-medium text-slate-600">
            Search (Partner ID / Name)
          </label>
          <div className="relative mt-1.5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="search-partner"
              type="text"
              placeholder="Search Partner ID or Name"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
            />
          </div>
        </div>

        <div>
          <label htmlFor="partner-date-filter" className="text-sm font-medium text-slate-600">
            Date
          </label>
          <input
            id="partner-date-filter"
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value)
              setPage(1)
            }}
            className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
          />
        </div>

        <div>
          <label htmlFor="partner-status-filter" className="text-sm font-medium text-slate-600">
            Status
          </label>
          <select
            id="partner-status-filter"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value)
              setPage(1)
            }}
            className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
          >
            <option value="">Select</option>
            {statusOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-6 py-3 font-semibold">S/N</th>
                <th className="px-3 py-3 font-semibold">Partner ID</th>
                <th className="px-3 py-3 font-semibold">Partner Name</th>
                {tab === 'invited' ? (
                  <>
                    <th className="px-3 py-3 font-semibold">Email Address</th>
                    <th className="px-3 py-3 font-semibold">Date Shared</th>
                  </>
                ) : (
                  <>
                    <th className="px-3 py-3 font-semibold">Case ID</th>
                    <th className="px-3 py-3 font-semibold">Date</th>
                  </>
                )}
                <th className="px-3 py-3 font-semibold">Status</th>
                <th className="px-6 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((submission, index) => (
                <tr key={submission.id} className="border-b border-slate-50 last:border-0">
                  <td className="px-6 py-4 text-slate-500">{(page - 1) * PAGE_SIZE + index + 1}</td>
                  <td className="px-3 py-4 text-slate-500">{submission.partnerId}</td>
                  <td className="px-3 py-4 font-medium text-slate-900">{submission.partnerName}</td>
                  {tab === 'invited' ? (
                    <>
                      <td className="px-3 py-4 text-slate-500">{submission.partnerEmail}</td>
                      <td className="px-3 py-4 text-slate-500">
                        {submission.formSharedDate ?? submission.submittedDate}
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-3 py-4 text-slate-500">{submission.caseId ?? '—'}</td>
                      <td className="px-3 py-4 text-slate-500">{submission.submittedDate}</td>
                    </>
                  )}
                  <td className="px-3 py-4">
                    <PartnerStatusBadge status={submission.status} />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-4">
                      {tab === 'invited' ? (
                        <Link
                          to={`/partner-onboarding/${submission.id}/partner-form`}
                          className="inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:underline"
                        >
                          Partner Form
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                      ) : (
                        <>
                          {(submission.status === 'Approved' || submission.status === 'Rejected') && (
                            <Link
                              to={`/partner-onboarding/${submission.id}/report`}
                              className="inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:underline"
                            >
                              Report
                              <FileText className="h-4 w-4" />
                            </Link>
                          )}
                          <Link
                            to={`/partner-onboarding/${submission.id}`}
                            className="inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:underline"
                          >
                            View
                            <Eye className="h-4 w-4" />
                          </Link>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {pageItems.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-slate-400">
                    No submissions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      <NewPartnerRequestModal
        open={requestModalOpen}
        onClose={() => setRequestModalOpen(false)}
        onSubmit={handleNewPartnerRequest}
      />
      <SubmittedSuccessModal
        open={successOpen}
        onClose={() => setSuccessOpen(false)}
        title="Invitation Sent"
        message={`An invitation link has been sent to ${invitedEmail}. Once the partner populates the required information, they will receive a confirmation message and the submission will move to the Procurement team for review.`}
      />
    </div>
  )
}
