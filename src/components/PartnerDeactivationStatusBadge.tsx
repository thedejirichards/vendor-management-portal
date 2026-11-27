import type { PartnerDeactivationStatus } from '../types/deactivation'

const styles: Record<PartnerDeactivationStatus, string> = {
  Active: 'bg-emerald-50 text-emerald-600 border-emerald-200',
  'Pending Procurement': 'bg-amber-50 text-amber-700 border-amber-200',
  Deactivated: 'bg-slate-100 text-slate-500 border-slate-200',
}

export default function PartnerDeactivationStatusBadge({ status }: { status: PartnerDeactivationStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${styles[status]}`}>
      {status}
    </span>
  )
}
