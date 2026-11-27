import type { OnboardingStatus } from '../types/onboarding'

const styles: Record<OnboardingStatus, string> = {
  'Form Shared': 'bg-sky-50 text-sky-600 border-sky-200',
  'Form Returned': 'bg-amber-50 text-amber-600 border-amber-200',
  Pending: 'bg-indigo-50 text-indigo-600 border-indigo-200',
  Approved: 'bg-emerald-50 text-emerald-600 border-emerald-200',
  Rejected: 'bg-red-50 text-red-600 border-red-200',
}

export default function OnboardingStatusBadge({ status }: { status: OnboardingStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${styles[status]}`}
    >
      {status}
    </span>
  )
}
