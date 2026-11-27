import type { PartnerOnboardingStatus } from '../types/partnerOnboarding'

const styles: Record<PartnerOnboardingStatus, string> = {
  'Form Shared': 'bg-sky-50 text-sky-600 border-sky-200',
  'Form Returned': 'bg-amber-50 text-amber-600 border-amber-200',
  Pending: 'bg-violet-50 text-violet-600 border-violet-200',
  Approved: 'bg-emerald-50 text-emerald-600 border-emerald-200',
  Rejected: 'bg-red-50 text-red-600 border-red-200',
}

export default function PartnerStatusBadge({ status }: { status: PartnerOnboardingStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${styles[status]}`}
    >
      {status}
    </span>
  )
}
