import { useState } from 'react'
import { CheckSquare, ChevronDown, ChevronUp, ClipboardList, Square } from 'lucide-react'
import type {
  RegulatoryDisclosure,
  VendorQualificationForm,
  YearsInBusinessOption,
} from '../types/qualificationForm'

interface VendorQualificationFormCardProps {
  form: VendorQualificationForm
  title?: string
  submittedBadgeLabel?: string
}

const YEARS_OPTIONS: YearsInBusinessOption[] = ['<1 year', '1-2 years', '3-5 years', '5+ years']

function YesNoBadge({ value, detail }: { value: boolean; detail?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-800">
        {value ? (
          <CheckSquare className="h-4 w-4 text-brand-600" />
        ) : (
          <Square className="h-4 w-4 text-slate-300" />
        )}
        YES
      </span>
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-800">
        {!value ? (
          <CheckSquare className="h-4 w-4 text-brand-600" />
        ) : (
          <Square className="h-4 w-4 text-slate-300" />
        )}
        NO
      </span>
      {value && detail && (
        <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
          {detail}
        </span>
      )}
    </div>
  )
}

function DisclosureResponse({ item }: { item: RegulatoryDisclosure }) {
  if (!item.disclosed) {
    return (
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
          <CheckSquare className="h-3.5 w-3.5" />
          NONE
        </span>
        <span className="inline-flex items-center gap-1 text-xs text-slate-400">
          <Square className="h-3.5 w-3.5" />
          YES – EXPLAIN
        </span>
      </div>
    )
  }

  return (
    <div className="space-y-1">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
        <CheckSquare className="h-3.5 w-3.5" />
        YES – EXPLAIN
      </span>
      {item.explanation && <p className="text-sm text-slate-700">{item.explanation}</p>}
    </div>
  )
}

function SectionTable({
  title,
  subtitle,
  headers = ['Field', 'Response'],
  rows,
}: {
  title: string
  subtitle: string
  headers?: [string, string]
  rows: { field: string; response: React.ReactNode }[]
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
        <h4 className="text-sm font-bold text-slate-900">{title}</h4>
        <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
      </div>

      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/60 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <th className="px-4 py-2.5">S/N</th>
            <th className="w-2/5 px-4 py-2.5">{headers[0]}</th>
            <th className="w-1/2 px-4 py-2.5">{headers[1]}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row, index) => (
            <tr key={row.field} className="align-top">
              <td className="px-4 py-3 text-slate-500">{index + 1}</td>
              <td className="px-4 py-3 font-medium text-slate-700">{row.field}</td>
              <td className="px-4 py-3 text-slate-900">{row.response}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function VendorQualificationFormCard({
  form,
  title = 'Vendor Onboarding & Qualification Form',
  submittedBadgeLabel = 'Submitted by Vendor',
}: VendorQualificationFormCardProps) {
  const [expanded, setExpanded] = useState(true)
  const {
    organizationDetails,
    financialHealth,
    operationalCapacity,
    complianceGovernance,
    reputationalFitness,
    tier2Conditional,
  } = form

  return (
    <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 bg-slate-50/70 px-6 py-5 sm:flex-row sm:items-start">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <ClipboardList className="h-5 w-5" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-lg font-bold text-slate-900">{title}</h2>
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-600">
                {submittedBadgeLabel}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          {expanded ? (
            <>
              Collapse Form
              <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              Expand Form
              <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>

      {expanded && (
        <div className="space-y-6 p-6">
          <div className="space-y-4">
            <div className="border-b border-brand-100 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                Essential Information (All Vendors)
              </span>
            </div>

            <SectionTable
              title="Organization Details"
              subtitle="Vendor-provided organization information."
              rows={[
                { field: 'Legal Name of Organization', response: organizationDetails.legalName },
                { field: 'Registration/CAC Number', response: organizationDetails.cacNumber },
                { field: 'Tax Identification Number (TIN)', response: organizationDetails.tin },
                {
                  field: 'Type of Organization (Sole Prop / Partnership / PLC / LLC)',
                  response: (
                    <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
                      {organizationDetails.organizationType}
                    </span>
                  ),
                },
                { field: 'Primary Business Address', response: organizationDetails.primaryBusinessAddress },
                { field: 'City / State', response: organizationDetails.cityState },
                { field: 'Contact Person Name & Title', response: organizationDetails.contactPersonNameTitle },
                { field: 'Phone Number', response: organizationDetails.phoneNumber },
                { field: 'Email Address', response: organizationDetails.emailAddress },
                {
                  field: 'Website',
                  response: (
                    <span className="text-brand-600">{organizationDetails.website}</span>
                  ),
                },
              ]}
            />

            <SectionTable
              title="Financial Health & Capacity"
              subtitle="Vendor-provided financial information for qualification."
              rows={[
                { field: 'Total number of employees', response: financialHealth.totalEmployees },
                { field: 'Annual turnover (last financial year) – ₦', response: financialHealth.annualTurnover },
                {
                  field: 'Largest single contract handled (amount & duration)',
                  response: `${financialHealth.largestContractAmount} / ${financialHealth.largestContractDurationMonths} months`,
                },
                { field: 'Access Bank Account Number', response: financialHealth.accessBankAccountNumber },
                { field: 'Bank Contact (phone for verification)', response: financialHealth.bankContactPhone },
                {
                  field: 'Permission to contact your bank for reference?',
                  response: <YesNoBadge value={financialHealth.permissionToContactBank} />,
                },
              ]}
            />

            <div className="overflow-hidden rounded-xl border border-slate-200">
              <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
                <h4 className="text-sm font-bold text-slate-900">Operational Capacity &amp; Scalability</h4>
                <p className="mt-0.5 text-xs text-slate-500">
                  Vendor-reported infrastructure and resources for delivery.
                </p>
              </div>

              <div className="border-b border-slate-200 px-4 py-3.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Years in Current Business
                </p>
                <div className="mt-2.5 flex flex-wrap gap-3">
                  {YEARS_OPTIONS.map((option) => {
                    const selected = operationalCapacity.yearsInCurrentBusiness === option
                    return (
                      <span
                        key={option}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                          selected
                            ? 'border-brand-600 bg-brand-50 text-brand-600'
                            : 'border-slate-200 bg-white text-slate-500'
                        }`}
                      >
                        {selected ? (
                          <CheckSquare className="h-3.5 w-3.5 text-brand-600" />
                        ) : (
                          <Square className="h-3.5 w-3.5 text-slate-300" />
                        )}
                        {option}
                      </span>
                    )
                  })}
                </div>
              </div>

              <div className="border-b border-slate-200 bg-slate-50/60 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Industry Footprint &middot; Banking Sector Experience
              </div>

              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/60 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-2.5">S/N</th>
                    <th className="w-1/2 px-4 py-2.5">Field</th>
                    <th className="w-1/2 px-4 py-2.5">Response</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="px-4 py-3 text-slate-500">1</td>
                    <td className="w-1/2 px-4 py-3 font-medium text-slate-700">
                      Have you worked with Nigerian banks?
                    </td>
                    <td className="w-1/2 px-4 py-3 text-slate-900">
                      <YesNoBadge
                        value={operationalCapacity.workedWithNigerianBanks}
                        detail={
                          operationalCapacity.nigerianBankNames
                            ? `Name: ${operationalCapacity.nigerianBankNames}`
                            : undefined
                        }
                      />
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-slate-500">2</td>
                    <td className="w-1/2 px-4 py-3 font-medium text-slate-700">How many in the last 3 years</td>
                    <td className="w-1/2 px-4 py-3 text-slate-900">{operationalCapacity.banksCountLast3Years}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <SectionTable
              title="Compliance & Governance"
              subtitle="Vendor-provided compliance and governance disclosures."
              rows={[
                { field: 'Tax Clearance Certificate issued on', response: complianceGovernance.taxClearanceIssuedOn },
                {
                  field: 'Have you worked with Access Bank previously?',
                  response: (
                    <YesNoBadge
                      value={complianceGovernance.workedWithAccessBankPreviously}
                      detail={
                        complianceGovernance.previousAccessBankDetails
                          ? `Project / Period: ${complianceGovernance.previousAccessBankDetails}`
                          : undefined
                      }
                    />
                  ),
                },
                {
                  field:
                    'Are you currently a vendor to Access Bank under a different legal entity, brand name, or arrangement?',
                  response: (
                    <YesNoBadge
                      value={complianceGovernance.currentVendorDifferentEntity}
                      detail={complianceGovernance.differentEntityExplanation}
                    />
                  ),
                },
                {
                  field:
                    'Do any Access Bank employees, board members, or their immediate family have ownership or significant interest (5%+) in your organization?',
                  response: (
                    <YesNoBadge
                      value={complianceGovernance.accessBankRelatedOwnership}
                      detail={
                        complianceGovernance.relatedOwnershipName
                          ? `Name: ${complianceGovernance.relatedOwnershipName}`
                          : undefined
                      }
                    />
                  ),
                },
              ]}
            />

            <SectionTable
              title="Reputational Fitness & Regulatory History"
              subtitle="Disclosure of fraud allegations, regulatory sanctions, litigation, or controversies:"
              headers={['Field', 'NONE or YES – EXPLAIN']}
              rows={[
                {
                  field: 'Fraud, embezzlement, or financial misconduct allegations (last 5 years)',
                  response: <DisclosureResponse item={reputationalFitness.fraudAllegations} />,
                },
                {
                  field: 'Regulatory sanctions from CBN, SEC, FIRS, or other authorities (last 5 years)',
                  response: <DisclosureResponse item={reputationalFitness.regulatorySanctions} />,
                },
                {
                  field: 'Public litigation or disputes with major clients',
                  response: <DisclosureResponse item={reputationalFitness.publicLitigation} />,
                },
                {
                  field: 'Leadership history of business failures or company collapses',
                  response: <DisclosureResponse item={reputationalFitness.leadershipBusinessFailures} />,
                },
                {
                  field: 'Active media investigations or public controversies',
                  response: <DisclosureResponse item={reputationalFitness.activeMediaControversies} />,
                },
              ]}
            />
          </div>

          <div className="space-y-4">
            <div className="border-b border-brand-100 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                Conditional Information
              </span>
            </div>

            <SectionTable
              title="Conditional Qualifications & Certifications"
              subtitle="Vendor-provided qualifications and certifications, where applicable."
              rows={[
                {
                  field: 'Professional Certifications / Licenses',
                  response: tier2Conditional.professionalCertifications || '—',
                },
                {
                  field: 'Quality Assurance / Process Certifications (ISO, etc.)',
                  response: (
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-800">
                        {tier2Conditional.iso9001 ? (
                          <CheckSquare className="h-4 w-4 text-brand-600" />
                        ) : (
                          <Square className="h-4 w-4 text-slate-300" />
                        )}
                        ISO 9001
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-800">
                        {tier2Conditional.iso14001 ? (
                          <CheckSquare className="h-4 w-4 text-brand-600" />
                        ) : (
                          <Square className="h-4 w-4 text-slate-300" />
                        )}
                        ISO 14001
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-800">
                        {tier2Conditional.otherQualityCertifications ? (
                          <CheckSquare className="h-4 w-4 text-brand-600" />
                        ) : (
                          <Square className="h-4 w-4 text-slate-300" />
                        )}
                        Others:{' '}
                        <span className="font-normal text-slate-600">
                          {tier2Conditional.otherQualityCertifications ?? 'None'}
                        </span>
                      </span>
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </div>
      )}
    </div>
  )
}
