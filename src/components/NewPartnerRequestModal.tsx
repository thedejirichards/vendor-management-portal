import { useState, type FormEvent } from 'react'
import { Mail } from 'lucide-react'
import Modal from './Modal'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface NewPartnerRequestModalProps {
  open: boolean
  onClose: () => void
  onSubmit: (partnerName: string, partnerEmail: string) => void
}

export default function NewPartnerRequestModal({ open, onClose, onSubmit }: NewPartnerRequestModalProps) {
  const [partnerName, setPartnerName] = useState('')
  const [partnerEmail, setPartnerEmail] = useState('')
  const [touched, setTouched] = useState(false)

  const nameValid = partnerName.trim() !== ''
  const emailValid = EMAIL_PATTERN.test(partnerEmail.trim())

  function handleClose() {
    setPartnerName('')
    setPartnerEmail('')
    setTouched(false)
    onClose()
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (!nameValid || !emailValid) return

    onSubmit(partnerName.trim(), partnerEmail.trim())
    setPartnerName('')
    setPartnerEmail('')
    setTouched(false)
  }

  return (
    <Modal open={open} onClose={handleClose}>
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        <Mail className="h-5 w-5" />
      </span>

      <h3 className="mt-4 text-xl font-bold text-slate-900">New Partnership Request</h3>
      <p className="mt-1 text-sm text-slate-500">
        Enter the prospective partner&apos;s name and email. They&apos;ll receive a link to populate the required
        partnership information and receive a confirmation message upon submission.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 text-left">
        <div>
          <label htmlFor="partner-name" className="text-sm font-medium text-slate-600">
            Partner Name <span className="text-red-500">*</span>
          </label>
          <input
            id="partner-name"
            type="text"
            placeholder="Enter partner organization name"
            value={partnerName}
            onChange={(e) => setPartnerName(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
          />
          {touched && !nameValid && <p className="mt-1.5 text-xs text-red-600">Partner name is required.</p>}
        </div>

        <div className="mt-4">
          <label htmlFor="partner-email" className="text-sm font-medium text-slate-600">
            Email Address <span className="text-red-500">*</span>
          </label>
          <input
            id="partner-email"
            type="email"
            placeholder="Enter partner email address"
            value={partnerEmail}
            onChange={(e) => setPartnerEmail(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
          />
          {touched && !emailValid && <p className="mt-1.5 text-xs text-red-600">Enter a valid email address.</p>}
        </div>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={handleClose}
            className="flex-1 rounded-lg border border-slate-200 py-3 font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 rounded-lg bg-brand-600 py-3 font-semibold text-white hover:bg-brand-700"
          >
            Send Invite
          </button>
        </div>
      </form>
    </Modal>
  )
}
