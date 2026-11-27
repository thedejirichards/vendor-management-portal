import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import Breadcrumb from '../components/Breadcrumb'
import { markPartnerFormSubmitted, partnerSubmissions } from '../data/partnerSubmissions'
import { getPartnerQualificationForm, savePartnerQualificationForm } from '../data/vendorQualificationForms'
import { appendWorkflowHistoryEntry } from '../data/workflowHistory'
import type { OrganizationType, VendorQualificationForm, YearsInBusinessOption } from '../types/qualificationForm'

const ORG_TYPES: OrganizationType[] = ['Sole Prop', 'Partnership', 'PLC', 'LLC']
const YEARS_OPTIONS: YearsInBusinessOption[] = ['<1 year', '1-2 years', '3-5 years', '5+ years']

export default function PartnerFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const submission = partnerSubmissions.find((s) => s.id === id)

  const [form, setForm] = useState<VendorQualificationForm>(() =>
    submission
      ? getPartnerQualificationForm(submission)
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
  const [submittedConfirmation, setSubmittedConfirmation] = useState(false)

  if (!submission) {
    return (
      <div>
        <Breadcrumb items={[{ label: 'Partnership Onboarding', to: '/partner-onboarding' }, 'Partner Form']} />
        <h1 className="mt-3 text-3xl font-bold text-slate-900">Partner invitation not found</h1>
      </div>
    )
  }

  function handleFillSample() {
    if (!submission) return
    setForm(getPartnerQualificationForm(submission))
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!submission) return
    savePartnerQualificationForm(submission.id, form)
    markPartnerFormSubmitted(submission.id)
    appendWorkflowHistoryEntry(submission.id, {
      stageKey: 'partner-submission',
      decision: 'submitted',
      actorName: form.organizationDetails.contactPersonNameTitle || submission.partnerName,
      actorRole: 'Prospective Partner',
      timestampLabel: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      comment: 'Partner populated and submitted the required onboarding and qualification information.',
    })
    setSubmittedConfirmation(true)
  }

  if (submittedConfirmation) {
    return (
      <div>
        <Breadcrumb items={[{ label: 'Partnership Onboarding', to: '/partner-onboarding' }, 'Confirmation']} />

        <div className="mx-auto mt-10 max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Information Submitted Successfully</h1>
          <p className="mt-2 text-sm text-slate-600">
            Thank you, <span className="font-semibold text-slate-900">{submission.partnerName}</span>. Your partnership
            onboarding information and supporting documentation have been received.
          </p>

          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-left text-sm text-emerald-800">
            <p className="font-semibold">Confirmation Reference: {submission.partnerId}</p>
            <p className="mt-1">
              Your submission has been routed to the <span className="font-semibold">Procurement</span> team
              for initial review. You will be notified if additional details are required.
            </p>
          </div>

          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate(`/partner-onboarding/${submission.id}`)}
              className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Review as Initiator
            </button>
            <button
              type="button"
              onClick={() => navigate('/partner-onboarding')}
              className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Back to Partnership Onboarding
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (submission.status !== 'Form Shared') {
    return (
      <div>
        <Breadcrumb items={[{ label: 'Partnership Onboarding', to: '/partner-onboarding' }, 'Partner Form']} />
        <div className="mx-auto mt-10 max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Partner Form Already Submitted</h1>
          <p className="mt-2 text-sm text-slate-600">
            This form is read-only while Procurement reviews the returned information.
          </p>
          <button
            type="button"
            onClick={() => navigate('/partner-onboarding')}
            className="mt-6 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Back to Partnership Onboarding
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <Breadcrumb items={[{ label: 'Partnership Onboarding', to: '/partner-onboarding' }, 'Partner Form']} />

      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Partner Onboarding &amp; Qualification Form</h1>
          <p className="mt-1 text-slate-500">
            Partner submission portal for {submission.partnerName} ({submission.partnerId})
          </p>
        </div>
        <button
          type="button"
          onClick={handleFillSample}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Fill Sample Data
        </button>
      </div>

      {submission.status === 'Form Shared' && submission.rejectionReason && (
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-semibold">Re-submission Requested by Procurement</p>
            <p className="mt-1">{submission.rejectionReason}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
        <div>
          <h2 className="text-base font-bold text-slate-900">Tier 1: Organization Details</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-600">Legal Name of Organization</label>
              <input
                type="text"
                required
                value={form.organizationDetails.legalName}
                onChange={(e) =>
                  setForm({
                    ...form,
                    organizationDetails: { ...form.organizationDetails, legalName: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Registration/CAC Number</label>
              <input
                type="text"
                required
                value={form.organizationDetails.cacNumber}
                onChange={(e) =>
                  setForm({
                    ...form,
                    organizationDetails: { ...form.organizationDetails, cacNumber: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Tax Identification Number (TIN)</label>
              <input
                type="text"
                required
                value={form.organizationDetails.tin}
                onChange={(e) =>
                  setForm({
                    ...form,
                    organizationDetails: { ...form.organizationDetails, tin: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Type of Organization</label>
              <select
                value={form.organizationDetails.organizationType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    organizationDetails: {
                      ...form.organizationDetails,
                      organizationType: e.target.value as OrganizationType,
                    },
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                {ORG_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Primary Business Address</label>
              <input
                type="text"
                required
                value={form.organizationDetails.primaryBusinessAddress}
                onChange={(e) =>
                  setForm({
                    ...form,
                    organizationDetails: { ...form.organizationDetails, primaryBusinessAddress: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">City / State</label>
              <input
                type="text"
                required
                value={form.organizationDetails.cityState}
                onChange={(e) =>
                  setForm({
                    ...form,
                    organizationDetails: { ...form.organizationDetails, cityState: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Contact Person Name &amp; Title</label>
              <input
                type="text"
                required
                value={form.organizationDetails.contactPersonNameTitle}
                onChange={(e) =>
                  setForm({
                    ...form,
                    organizationDetails: { ...form.organizationDetails, contactPersonNameTitle: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Phone Number</label>
              <input
                type="text"
                required
                value={form.organizationDetails.phoneNumber}
                onChange={(e) =>
                  setForm({
                    ...form,
                    organizationDetails: { ...form.organizationDetails, phoneNumber: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Email Address</label>
              <input
                type="email"
                required
                value={form.organizationDetails.emailAddress}
                onChange={(e) =>
                  setForm({
                    ...form,
                    organizationDetails: { ...form.organizationDetails, emailAddress: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Website</label>
              <input
                type="text"
                value={form.organizationDetails.website}
                onChange={(e) =>
                  setForm({
                    ...form,
                    organizationDetails: { ...form.organizationDetails, website: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-6">
          <h2 className="text-base font-bold text-slate-900">Financial Health &amp; Operational Capacity</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-600">Total Number of Employees</label>
              <input
                type="text"
                required
                value={form.financialHealth.totalEmployees}
                onChange={(e) =>
                  setForm({
                    ...form,
                    financialHealth: { ...form.financialHealth, totalEmployees: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Annual Turnover (Last Financial Year)</label>
              <input
                type="text"
                required
                value={form.financialHealth.annualTurnover}
                onChange={(e) =>
                  setForm({
                    ...form,
                    financialHealth: { ...form.financialHealth, annualTurnover: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Access Bank Account Number</label>
              <input
                type="text"
                required
                value={form.financialHealth.accessBankAccountNumber}
                onChange={(e) =>
                  setForm({
                    ...form,
                    financialHealth: { ...form.financialHealth, accessBankAccountNumber: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Years in Current Business</label>
              <select
                value={form.operationalCapacity.yearsInCurrentBusiness}
                onChange={(e) =>
                  setForm({
                    ...form,
                    operationalCapacity: {
                      ...form.operationalCapacity,
                      yearsInCurrentBusiness: e.target.value as YearsInBusinessOption,
                    },
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                {YEARS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Tax Clearance Certificate Issued On</label>
              <input
                type="text"
                required
                value={form.complianceGovernance.taxClearanceIssuedOn}
                onChange={(e) =>
                  setForm({
                    ...form,
                    complianceGovernance: {
                      ...form.complianceGovernance,
                      taxClearanceIssuedOn: e.target.value,
                    },
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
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
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
          <button
            type="button"
            onClick={() => navigate('/partner-onboarding')}
            className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Submit Information
          </button>
        </div>
      </form>
    </div>
  )
}
