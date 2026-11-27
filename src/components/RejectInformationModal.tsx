import { useState, type FormEvent } from 'react'
import { AlertTriangle } from 'lucide-react'
import Modal from './Modal'

interface RejectInformationModalProps {
  open: boolean
  partnerName: string
  entityLabel?: 'partner' | 'vendor'
  onCancel: () => void
  onConfirm: (reason: string) => void
}

export default function RejectInformationModal({
  open,
  partnerName,
  entityLabel = 'partner',
  onCancel,
  onConfirm,
}: RejectInformationModalProps) {
  const [reason, setReason] = useState('')
  const [touched, setTouched] = useState(false)

  function handleCancel() {
    setReason('')
    setTouched(false)
    onCancel()
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (!reason.trim()) return
    onConfirm(reason.trim())
    setReason('')
    setTouched(false)
  }

  return (
    <Modal open={open} onClose={handleCancel}>
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
        <AlertTriangle className="h-5 w-5" />
      </span>

      <h3 className="mt-4 text-xl font-bold text-slate-900">Reject &amp; Request Re-submission</h3>
      <p className="mt-1 text-sm text-slate-500">
        Specify what information from <span className="font-semibold text-slate-700">{partnerName}</span> is
        insufficient or missing. The {entityLabel} will be notified to update and re-submit.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 text-left">
        <label htmlFor="rejection-reason" className="text-sm font-medium text-slate-700">
          Reason for Rejection <span className="text-red-500">*</span>
        </label>
        <textarea
          id="rejection-reason"
          rows={4}
          placeholder="Describe the missing or insufficient information..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="mt-1.5 w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
        />
        {touched && !reason.trim() && (
          <p className="mt-1.5 text-xs text-red-600">Please provide a reason for requesting re-submission.</p>
        )}

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={handleCancel}
            className="flex-1 rounded-lg border border-slate-200 py-2.5 font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 rounded-lg bg-red-600 py-2.5 font-semibold text-white hover:bg-red-700"
          >
            Request Re-submission
          </button>
        </div>
      </form>
    </Modal>
  )
}
