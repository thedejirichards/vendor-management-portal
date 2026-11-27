import { useMemo, useState } from 'react'
import { ArrowRight, CheckCircle2, PowerOff, Search, ShieldCheck } from 'lucide-react'
import Breadcrumb from '../components/Breadcrumb'
import ConfirmSubmissionModal from '../components/ConfirmSubmissionModal'
import Pagination from '../components/Pagination'
import PartnerDeactivationStatusBadge from '../components/PartnerDeactivationStatusBadge'
import SubmittedSuccessModal from '../components/SubmittedSuccessModal'
import {
  confirmPartnerNoLongerInBusiness,
  deactivatePartner,
  partnerDeactivationRecords,
} from '../data/partnerDeactivation'
import { useCurrentUser } from '../context/useCurrentUser'
import type { PartnerDeactivationRecord } from '../types/deactivation'

const PAGE_SIZE = 5

type TabKey = 'active' | 'handoff' | 'deactivated'
type DeactivationAction = 'orm-confirmation' | 'partnership-deactivation'

export default function PartnerDeactivationPage() {
  const { currentUser } = useCurrentUser()
  const canConfirmInactivity = currentUser.reviewStream === 'orm'
  const canCompleteDeactivation = currentUser.role === 'Initiator - Procurement'
  const canAccess = canConfirmInactivity || canCompleteDeactivation
  const [records, setRecords] = useState<PartnerDeactivationRecord[]>(() => [...partnerDeactivationRecords])
  const [tab, setTab] = useState<TabKey>(() => (canConfirmInactivity ? 'active' : 'handoff'))
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [target, setTarget] = useState<PartnerDeactivationRecord | null>(null)
  const [action, setAction] = useState<DeactivationAction | null>(null)
  const [successOpen, setSuccessOpen] = useState(false)
  const [successCopy, setSuccessCopy] = useState({ title: '', message: '' })

  const tabs: { key: TabKey; label: string }[] = [
    ...(canConfirmInactivity ? [{ key: 'active' as const, label: 'Awaiting ORM Confirmation' }] : []),
    {
      key: 'handoff',
      label: canCompleteDeactivation ? 'Pending With Procurement' : 'Sent to Procurement',
    },
    { key: 'deactivated', label: 'Deactivated Partners' },
  ]
  const activeTab: TabKey = tabs.some((item) => item.key === tab)
    ? tab
    : canConfirmInactivity
      ? 'active'
      : 'handoff'

  const filtered = useMemo(() => {
    const status = activeTab === 'active' ? 'Active' : activeTab === 'handoff' ? 'Pending Procurement' : 'Deactivated'
    const term = search.trim().toLowerCase()
    return records.filter((record) => {
      if (record.status !== status) return false
      if (!term) return true
      return (
        record.partnerName.toLowerCase().includes(term) ||
        record.partnerId.toLowerCase().includes(term) ||
        record.businessUnit.toLowerCase().includes(term)
      )
    })
  }, [records, activeTab, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function startAction(record: PartnerDeactivationRecord, nextAction: DeactivationAction) {
    setTarget(record)
    setAction(nextAction)
  }

  function handleConfirmAction() {
    if (!target || !action) return

    if (action === 'orm-confirmation') {
      const updated = confirmPartnerNoLongerInBusiness(target.id, currentUser.name)
      if (!updated) return
      setSuccessCopy({
        title: 'Sent to Procurement',
        message: `${target.partnerName} has been confirmed as no longer in business with us and routed to Procurement for deactivation.`,
      })
    } else {
      const updated = deactivatePartner(target.id, currentUser.name)
      if (!updated) return
      setSuccessCopy({
        title: 'Partner Deactivated',
        message: `${target.partnerName} has been deactivated by Procurement.`,
      })
    }

    setRecords([...partnerDeactivationRecords])
    setTarget(null)
    setAction(null)
    setSuccessOpen(true)
  }

  if (!canAccess) {
    return (
      <div>
        <Breadcrumb items={['Partner Deactivation']} />
        <h1 className="mt-3 text-3xl font-bold text-slate-900">Partner Deactivation</h1>
        <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
          This workflow is available to ORM and Procurement users.
        </p>
      </div>
    )
  }

  return (
    <div>
      <Breadcrumb items={['Partner Deactivation']} />

      <h1 className="mt-3 text-3xl font-bold text-slate-900">Partner Deactivation</h1>
      <p className="mt-1 text-slate-500">ORM confirms the partner is no longer in business; the case then goes directly to Procurement.</p>

      <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 px-5 py-4 text-sm text-blue-800">
        <ShieldCheck className="h-5 w-5 shrink-0 text-blue-600" />
        <span>ORM confirmation</span>
        <ArrowRight className="h-4 w-4 shrink-0 text-blue-500" />
        <span>Procurement deactivation</span>
        <ArrowRight className="h-4 w-4 shrink-0 text-blue-500" />
        <span>Deactivated</span>
      </div>

      <div className="mt-6 inline-flex flex-wrap gap-1 rounded-lg bg-white p-1">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              setTab(item.key)
              setPage(1)
            }}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === item.key ? 'bg-slate-100 text-brand-600' : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by partner name, ID, or business unit..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
          />
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-6 py-3">S/N</th>
                <th className="px-6 py-3">Partner</th>
                <th className="px-3 py-3">Partner ID</th>
                <th className="px-3 py-3">Business Unit</th>
                <th className="px-3 py-3">ORM Confirmation</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((record, index) => (
                <tr key={record.id} className="border-b border-slate-50 last:border-0">
                  <td className="px-6 py-4 text-slate-500">{(page - 1) * PAGE_SIZE + index + 1}</td>
                  <td className="px-6 py-4 font-medium text-slate-900">{record.partnerName}</td>
                  <td className="px-3 py-4 text-slate-500">{record.partnerId}</td>
                  <td className="px-3 py-4 text-slate-500">{record.businessUnit}</td>
                  <td className="px-3 py-4 text-slate-500">
                    {record.ormConfirmedBy ? (
                      <span>
                        {record.ormConfirmedBy}
                        {record.ormConfirmedAtLabel && <span className="block text-xs text-slate-400">{record.ormConfirmedAtLabel}</span>}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-3 py-4">
                    <PartnerDeactivationStatusBadge status={record.status} />
                  </td>
                  <td className="px-6 py-4 text-right">
                    {record.status === 'Active' && canConfirmInactivity ? (
                      <button
                        type="button"
                        onClick={() => startAction(record, 'orm-confirmation')}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-700"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Confirm Inactive
                      </button>
                    ) : record.status === 'Pending Procurement' && canCompleteDeactivation ? (
                      <button
                        type="button"
                        onClick={() => startAction(record, 'partnership-deactivation')}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-800"
                      >
                        <PowerOff className="h-4 w-4" />
                        Deactivate
                      </button>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
              {pageItems.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-slate-400">
                    {activeTab === 'active'
                      ? 'No active partners awaiting ORM confirmation.'
                      : activeTab === 'handoff'
                        ? 'No partners are pending Procurement action.'
                        : 'No partners have been deactivated.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      <ConfirmSubmissionModal
        open={target !== null && action !== null}
        onCancel={() => {
          setTarget(null)
          setAction(null)
        }}
        onConfirm={handleConfirmAction}
        title={action === 'orm-confirmation' ? 'Confirm Partner Inactivity' : 'Confirm Partner Deactivation'}
        message={
          action === 'orm-confirmation'
            ? `Confirm that ${target?.partnerName} is no longer in business with us. The deactivation request will be sent directly to Procurement.`
            : `Are you sure you want to deactivate ${target?.partnerName}? ORM has confirmed the partner is no longer in business with us.`
        }
        confirmLabel={action === 'orm-confirmation' ? 'Confirm & Send' : 'Deactivate Partner'}
        confirmClassName={
          action === 'partnership-deactivation'
            ? 'bg-red-700 text-white hover:bg-red-800'
            : 'bg-brand-600 text-white hover:bg-brand-700'
        }
      />
      <SubmittedSuccessModal
        open={successOpen}
        onClose={() => setSuccessOpen(false)}
        title={successCopy.title}
        message={successCopy.message}
      />
    </div>
  )
}
