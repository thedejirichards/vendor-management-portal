import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import Breadcrumb from '../components/Breadcrumb'
import VendorEssentialInformationForm from '../components/VendorEssentialInformationForm'
import {
  markVendorFullFormSubmitted,
  markVendorStage1Submitted,
  onboardingSubmissions,
} from '../data/onboardingSubmissions'
import {
  getVendorQualificationForm,
  isVendorEssentialInformationComplete,
  saveVendorQualificationForm,
  type VendorEssentialInformation,
} from '../data/vendorQualificationForms'
import { appendWorkflowHistoryEntry } from '../data/workflowHistory'
import type { VendorQualificationForm } from '../types/qualificationForm'

export default function VendorFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const submission = onboardingSubmissions.find((s) => s.id === id)

  const [form, setForm] = useState<VendorQualificationForm>(() =>
    submission
      ? getVendorQualificationForm(submission)
      : {
          organizationDetails: {
            legalName: '',
            cacNumber: '',
            tin: '',
            organizationType: 'LLC',
            primaryBusinessAddress: '',
            cityState: '',
            contactPersonNameTitle: '',
            phoneNumber: '',
            emailAddress: '',
            website: '',
          },
          financialHealth: {
            totalEmployees: '',
            annualTurnover: '',
            largestContractAmount: '',
            largestContractDurationMonths: '',
            accessBankAccountNumber: '',
            bankContactPhone: '',
            permissionToContactBank: true,
          },
          operationalCapacity: {
            yearsInCurrentBusiness: '3-5 years',
            workedWithNigerianBanks: true,
            nigerianBankNames: '',
            banksCountLast3Years: '1',
          },
          complianceGovernance: {
            taxClearanceIssuedOn: '',
            workedWithAccessBankPreviously: false,
            currentVendorDifferentEntity: false,
            accessBankRelatedOwnership: false,
          },
          reputationalFitness: {
            fraudAllegations: { disclosed: false },
            regulatorySanctions: { disclosed: false },
            publicLitigation: { disclosed: false },
            leadershipBusinessFailures: { disclosed: false },
            activeMediaControversies: { disclosed: false },
          },
          tier2Conditional: {
            professionalCertifications: '',
            iso9001: false,
            iso14001: false,
          },
        },
  )
  const [submittedStage, setSubmittedStage] = useState<'stage1' | 'stage2' | null>(null)
  const [initialFeedback, setInitialFeedback] = useState(submission?.vendorInitialFeedback ?? '')
  const [formError, setFormError] = useState('')
  const essentialInformation: VendorEssentialInformation = {
    organizationDetails: form.organizationDetails,
    financialHealth: form.financialHealth,
    operationalCapacity: form.operationalCapacity,
    complianceGovernance: form.complianceGovernance,
    reputationalFitness: form.reputationalFitness,
  }

  if (!submission) {
    return (
      <div>
        <Breadcrumb items={[{ label: 'Vendor Onboarding', to: '/vendor-onboarding' }, 'Vendor Form']} />
        <h1 className="mt-3 text-3xl font-bold text-slate-900">Vendor invitation not found</h1>
      </div>
    )
  }

  const isStage1 =
    submission.resubmissionStage !== 'stage2' &&
    (submission.status === 'Form Shared' || submission.status === 'Form Returned')

  function handleFillSample() {
    if (!submission) return
    setForm(getVendorQualificationForm(submission))
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!submission) return

    if (isStage1) {
      markVendorStage1Submitted(submission.id, initialFeedback)
      appendWorkflowHistoryEntry(submission.id, {
        stageKey: 'vendor-stage1',
        decision: 'submitted',
        actorName: form.organizationDetails.contactPersonNameTitle || submission.vendorName,
        actorRole: 'Prospective Vendor (Stage 1)',
        timestampLabel: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        comment: 'Vendor submitted initial feedback for Procurement team review.',
      })
      setSubmittedStage('stage1')
      return
    }

    if (!isVendorEssentialInformationComplete(essentialInformation)) {
      setFormError('Complete all required Essential Information and explanations before submitting.')
      return
    }

    saveVendorQualificationForm(submission.id, form)
    markVendorFullFormSubmitted(submission.id)
    appendWorkflowHistoryEntry(submission.id, {
      stageKey: 'vendor-stage2',
      decision: 'submitted',
      actorName: form.organizationDetails.contactPersonNameTitle || submission.vendorName,
      actorRole: 'Prospective Vendor (Full Submission)',
      timestampLabel: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      comment: 'Vendor populated and submitted the full onboarding qualification forms and supporting documentation.',
    })
    setSubmittedStage('stage2')
  }

  if (submittedStage) {
    return (
      <div>
        <Breadcrumb items={[{ label: 'Vendor Onboarding', to: '/vendor-onboarding' }, 'Confirmation']} />

        <div className="mx-auto mt-10 max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            {submittedStage === 'stage1' ? 'Initial Feedback Submitted' : 'Information Submitted Successfully'}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Thank you, <span className="font-semibold text-slate-900">{submission.vendorName}</span>.{' '}
            {submittedStage === 'stage1'
              ? 'Your initial vendor feedback has been received.'
              : 'Your vendor onboarding qualification forms and supporting documents have been received.'}
          </p>

          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-left text-sm text-emerald-800">
            <p className="font-semibold">Confirmation Reference: {submission.vendorId}</p>
            <p className="mt-1">
              {submittedStage === 'stage1'
                ? 'Your initial feedback has been routed to the Procurement team for review. Once approved, the full onboarding forms will be shared with you.'
                : 'Your submission has been routed to the Procurement team for review. You will be notified if any additional information is required.'}
            </p>
          </div>

          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate(`/vendor-onboarding/${submission.id}`)}
              className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Review as Procurement Initiator
            </button>
            <button
              type="button"
              onClick={() => navigate('/vendor-onboarding')}
              className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Back to Vendor Onboarding
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <Breadcrumb items={[{ label: 'Vendor Onboarding', to: '/vendor-onboarding' }, 'Vendor Form']} />

      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            {isStage1 ? 'Vendor Initial Feedback Form' : 'Vendor Onboarding & Qualification Form'}
          </h1>
          <p className="mt-1 text-slate-500">
            {isStage1
              ? `Stage 1 initial information request for ${submission.vendorName} (${submission.vendorId})`
              : `Stage 2 full qualification & documentation submission for ${submission.vendorName} (${submission.vendorId})`}
          </p>
        </div>
        {!isStage1 && (
          <button
            type="button"
            onClick={handleFillSample}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Fill Sample Data
          </button>
        )}
      </div>

      {submission.status === 'Form Returned' && submission.rejectionReason && (
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-semibold">Re-submission Requested by Procurement Team</p>
            <p className="mt-1">{submission.rejectionReason}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
        {isStage1 && (
          <div>
            <label htmlFor="vendor-initial-feedback" className="text-sm font-semibold text-slate-800">
              Initial Feedback for Procurement <span className="text-red-500">*</span>
            </label>
            <textarea
              id="vendor-initial-feedback"
              required
              rows={5}
              value={initialFeedback}
              onChange={(event) => setInitialFeedback(event.target.value)}
              placeholder="Provide the initial feedback requested by Procurement."
              className="mt-2 w-full resize-y rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
            />
          </div>
        )}

        {!isStage1 && (
          <>
            <VendorEssentialInformationForm
              value={essentialInformation}
              onChange={(next) => {
                setForm({ ...form, ...next })
                setFormError('')
              }}
            />
            <div className="border-t border-slate-200 pt-6">
            <h2 className="text-base font-bold text-slate-900">Conditional Information</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-600">Professional Certifications / Licenses</label>
                <input
                  type="text"
                  value={form.tier2Conditional.professionalCertifications}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      tier2Conditional: {
                        ...form.tier2Conditional,
                        professionalCertifications: e.target.value,
                      },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={form.tier2Conditional.iso9001}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      tier2Conditional: { ...form.tier2Conditional, iso9001: e.target.checked },
                    })
                  }
                />
                ISO 9001 certified
              </label>
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={form.tier2Conditional.iso14001}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      tier2Conditional: { ...form.tier2Conditional, iso14001: e.target.checked },
                    })
                  }
                />
                ISO 14001 certified
              </label>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-600">Other Quality Certifications</label>
                <input
                  type="text"
                  value={form.tier2Conditional.otherQualityCertifications ?? ''}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      tier2Conditional: {
                        ...form.tier2Conditional,
                        otherQualityCertifications: e.target.value,
                      },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
            </div>
            {formError && (
              <p role="alert" className="text-sm font-medium text-red-600">
                {formError}
              </p>
            )}
          </>
        )}

        <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
          <button
            type="button"
            onClick={() => navigate('/vendor-onboarding')}
            className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            {isStage1 ? 'Submit Initial Feedback' : 'Submit Full Onboarding Information'}
          </button>
        </div>
      </form>
    </div>
  )
}
