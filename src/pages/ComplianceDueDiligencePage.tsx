import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { ClipboardCheck, Eye, Search } from 'lucide-react'
import Breadcrumb from '../components/Breadcrumb'
import { getComplianceDueDiligenceCases } from '../data/complianceDueDiligence'
import { useCurrentUser } from '../context/useCurrentUser'
import type { ComplianceDueDiligenceStatus } from '../types/complianceDueDiligence'

const statuses: Array<'All' | ComplianceDueDiligenceStatus> = [
  'All',
  'Pending',
  'In Progress',
  'Completed',
  'Rejected',
]

export default function ComplianceDueDiligencePage() {
  const { currentUser } = useCurrentUser()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<(typeof statuses)[number]>('All')
  const cases = getComplianceDueDiligenceCases()

  const term = search.trim().toLowerCase()
  const filteredCases = cases.filter((record) => {
    if (statusFilter !== 'All' && record.status !== statusFilter) return false
    return (
      !term ||
      record.vendorName.toLowerCase().includes(term) ||
      record.vendorId.toLowerCase().includes(term) ||
      record.id.toLowerCase().includes(term)
    )
  })

  if (!currentUser.visiblePages.includes('compliance-due-diligence')) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <div>
      <Breadcrumb items={['Compliance Due Diligence']} />
      <div className="mt-3 flex items-start gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <ClipboardCheck className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Compliance Due Diligence</h1>
          <p className="mt-1 text-slate-500">Review vendor information, documents, findings, and outcomes.</p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {statuses.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                statusFilter === status
                  ? 'bg-brand-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
        <label className="relative block w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search vendor, vendor ID, or case ID"
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
          />
        </label>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3">S/N</th>
                <th className="px-3 py-3">Case ID</th>
                <th className="px-3 py-3">Vendor</th>
                <th className="px-3 py-3">Vendor ID</th>
                <th className="px-3 py-3">Class</th>
                <th className="px-3 py-3">Risk Category</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredCases.map((record, index) => (
                <tr key={record.id} className="border-t border-slate-100">
                  <td className="px-5 py-4 text-slate-500">{index + 1}</td>
                  <td className="px-3 py-4 font-medium text-slate-600">{record.id}</td>
                  <td className="px-3 py-4 font-semibold text-slate-900">{record.vendorName}</td>
                  <td className="px-3 py-4 text-slate-600">{record.vendorId}</td>
                  <td className="px-3 py-4 text-slate-600">{record.vendorClass}</td>
                  <td className="px-3 py-4 text-slate-600">{record.riskCategory}</td>
                  <td className="px-3 py-4">
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      {record.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      to={`/compliance-due-diligence/${record.id}`}
                      className="inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:underline"
                    >
                      Review
                      <Eye className="h-4 w-4" />
                    </Link>
                  </td>
                </tr>
              ))}
              {filteredCases.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-slate-400">
                    No vendor due diligence cases match this search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
