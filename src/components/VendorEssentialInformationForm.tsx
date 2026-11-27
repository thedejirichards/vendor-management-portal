import type { OrganizationType, VendorQualificationForm, YearsInBusinessOption } from '../types/qualificationForm'
import type { RegulatoryDisclosure } from '../types/qualificationForm'
import type { VendorEssentialInformation } from '../data/vendorQualificationForms'

interface VendorEssentialInformationFormProps {
  value: VendorEssentialInformation
  onChange: (next: VendorEssentialInformation) => void
}

const ORGANIZATION_TYPES: OrganizationType[] = ['Sole Prop', 'Partnership', 'PLC', 'LLC']
const YEARS_OPTIONS: YearsInBusinessOption[] = ['<1 year', '1-2 years', '3-5 years', '5+ years']

const inputClassName =
  'mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20'

function TextField({
  label,
  value,
  onChange,
  type = 'text',
}: {
  label: string
  value: string
  onChange: (next: string) => void
  type?: string
}) {
  return (
    <label className="block text-xs font-semibold text-slate-600">
      {label}
      <input type={type} value={value} onChange={(event) => onChange(event.target.value)} className={inputClassName} />
    </label>
  )
}

function YesNoField({
  label,
  value,
  onChange,
}: {
  label: string
  value: boolean
  onChange: (next: boolean) => void
}) {
  return (
    <label className="block text-xs font-semibold text-slate-600">
      {label}
      <select
        value={value ? 'yes' : 'no'}
        onChange={(event) => onChange(event.target.value === 'yes')}
        className={inputClassName}
      >
        <option value="no">No</option>
        <option value="yes">Yes</option>
      </select>
    </label>
  )
}

const DISCLOSURES: { key: keyof VendorQualificationForm['reputationalFitness']; label: string }[] = [
  { key: 'fraudAllegations', label: 'Fraud, embezzlement, or financial misconduct allegations (last 5 years)' },
  { key: 'regulatorySanctions', label: 'Regulatory sanctions from CBN, SEC, FIRS, or other authorities (last 5 years)' },
  { key: 'publicLitigation', label: 'Public litigation or disputes with major clients' },
  { key: 'leadershipBusinessFailures', label: 'Leadership business failures' },
  { key: 'activeMediaControversies', label: 'Active media controversies' },
]

export default function VendorEssentialInformationForm({ value, onChange }: VendorEssentialInformationFormProps) {
  function updateOrganization<K extends keyof VendorEssentialInformation['organizationDetails']>(
    key: K,
    next: VendorEssentialInformation['organizationDetails'][K],
  ) {
    onChange({ ...value, organizationDetails: { ...value.organizationDetails, [key]: next } })
  }

  function updateFinancial<K extends keyof VendorEssentialInformation['financialHealth']>(
    key: K,
    next: VendorEssentialInformation['financialHealth'][K],
  ) {
    onChange({ ...value, financialHealth: { ...value.financialHealth, [key]: next } })
  }

  function updateOperational<K extends keyof VendorEssentialInformation['operationalCapacity']>(
    key: K,
    next: VendorEssentialInformation['operationalCapacity'][K],
  ) {
    onChange({ ...value, operationalCapacity: { ...value.operationalCapacity, [key]: next } })
  }

  function updateCompliance<K extends keyof VendorEssentialInformation['complianceGovernance']>(
    key: K,
    next: VendorEssentialInformation['complianceGovernance'][K],
  ) {
    onChange({ ...value, complianceGovernance: { ...value.complianceGovernance, [key]: next } })
  }

  function updateDisclosure(
    key: keyof VendorQualificationForm['reputationalFitness'],
    next: RegulatoryDisclosure,
  ) {
    onChange({ ...value, reputationalFitness: { ...value.reputationalFitness, [key]: next } })
  }

  return (
    <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="border-b border-slate-200 bg-slate-50/70 px-6 py-4">
        <h2 className="text-lg font-bold text-slate-900">Essential Information (All Vendors)</h2>
        <p className="mt-1 text-sm text-slate-500">
          Complete this information before submitting the full onboarding form.
        </p>
      </div>

      <div className="space-y-6 p-6">
        <fieldset>
          <legend className="text-sm font-bold text-slate-800">Organization Details</legend>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField label="Legal Name of Organization" value={value.organizationDetails.legalName} onChange={(next) => updateOrganization('legalName', next)} />
            <TextField label="Registration/CAC Number" value={value.organizationDetails.cacNumber} onChange={(next) => updateOrganization('cacNumber', next)} />
            <TextField label="Tax Identification Number (TIN)" value={value.organizationDetails.tin} onChange={(next) => updateOrganization('tin', next)} />
            <label className="block text-xs font-semibold text-slate-600">
              Type of Organization
              <select
                value={value.organizationDetails.organizationType}
                onChange={(event) => updateOrganization('organizationType', event.target.value as OrganizationType)}
                className={inputClassName}
              >
                {ORGANIZATION_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </label>
            <TextField label="Primary Business Address" value={value.organizationDetails.primaryBusinessAddress} onChange={(next) => updateOrganization('primaryBusinessAddress', next)} />
            <TextField label="City / State" value={value.organizationDetails.cityState} onChange={(next) => updateOrganization('cityState', next)} />
            <TextField label="Contact Person Name & Title" value={value.organizationDetails.contactPersonNameTitle} onChange={(next) => updateOrganization('contactPersonNameTitle', next)} />
            <TextField label="Phone Number" value={value.organizationDetails.phoneNumber} onChange={(next) => updateOrganization('phoneNumber', next)} />
            <TextField label="Email Address" type="email" value={value.organizationDetails.emailAddress} onChange={(next) => updateOrganization('emailAddress', next)} />
            <TextField label="Website" value={value.organizationDetails.website} onChange={(next) => updateOrganization('website', next)} />
          </div>
        </fieldset>

        <fieldset className="border-t border-slate-200 pt-5">
          <legend className="text-sm font-bold text-slate-800">Financial Health &amp; Capacity</legend>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField label="Total Number of Employees" value={value.financialHealth.totalEmployees} onChange={(next) => updateFinancial('totalEmployees', next)} />
            <TextField label="Annual Turnover (Last Financial Year)" value={value.financialHealth.annualTurnover} onChange={(next) => updateFinancial('annualTurnover', next)} />
            <TextField label="Largest Single Contract Amount" value={value.financialHealth.largestContractAmount} onChange={(next) => updateFinancial('largestContractAmount', next)} />
            <TextField label="Largest Contract Duration (Months)" value={value.financialHealth.largestContractDurationMonths} onChange={(next) => updateFinancial('largestContractDurationMonths', next)} />
            <TextField label="Access Bank Account Number" value={value.financialHealth.accessBankAccountNumber} onChange={(next) => updateFinancial('accessBankAccountNumber', next)} />
            <TextField label="Bank Contact Phone" value={value.financialHealth.bankContactPhone} onChange={(next) => updateFinancial('bankContactPhone', next)} />
            <YesNoField label="Permission to Contact Bank for Reference?" value={value.financialHealth.permissionToContactBank} onChange={(next) => updateFinancial('permissionToContactBank', next)} />
          </div>
        </fieldset>

        <fieldset className="border-t border-slate-200 pt-5">
          <legend className="text-sm font-bold text-slate-800">Operational Capacity &amp; Experience</legend>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-600">
              Years in Current Business
              <select
                value={value.operationalCapacity.yearsInCurrentBusiness}
                onChange={(event) => updateOperational('yearsInCurrentBusiness', event.target.value as YearsInBusinessOption)}
                className={inputClassName}
              >
                {YEARS_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </label>
            <YesNoField label="Have you worked with Nigerian banks?" value={value.operationalCapacity.workedWithNigerianBanks} onChange={(next) => updateOperational('workedWithNigerianBanks', next)} />
            <TextField label="Nigerian Bank Names" value={value.operationalCapacity.nigerianBankNames ?? ''} onChange={(next) => updateOperational('nigerianBankNames', next)} />
            <TextField label="Number of Banks in the Last 3 Years" value={value.operationalCapacity.banksCountLast3Years} onChange={(next) => updateOperational('banksCountLast3Years', next)} />
          </div>
        </fieldset>

        <fieldset className="border-t border-slate-200 pt-5">
          <legend className="text-sm font-bold text-slate-800">Compliance &amp; Governance</legend>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField label="Tax Clearance Certificate Issued On" value={value.complianceGovernance.taxClearanceIssuedOn} onChange={(next) => updateCompliance('taxClearanceIssuedOn', next)} />
            <YesNoField label="Have you worked with Access Bank previously?" value={value.complianceGovernance.workedWithAccessBankPreviously} onChange={(next) => updateCompliance('workedWithAccessBankPreviously', next)} />
            <TextField label="Previous Access Bank Project / Period" value={value.complianceGovernance.previousAccessBankDetails ?? ''} onChange={(next) => updateCompliance('previousAccessBankDetails', next)} />
            <YesNoField label="Are you currently a vendor under a different entity or brand?" value={value.complianceGovernance.currentVendorDifferentEntity} onChange={(next) => updateCompliance('currentVendorDifferentEntity', next)} />
            <TextField label="Different Entity Explanation" value={value.complianceGovernance.differentEntityExplanation ?? ''} onChange={(next) => updateCompliance('differentEntityExplanation', next)} />
            <YesNoField label="Does an Access Bank employee or related person have significant ownership?" value={value.complianceGovernance.accessBankRelatedOwnership} onChange={(next) => updateCompliance('accessBankRelatedOwnership', next)} />
            <TextField label="Related Ownership Name" value={value.complianceGovernance.relatedOwnershipName ?? ''} onChange={(next) => updateCompliance('relatedOwnershipName', next)} />
          </div>
        </fieldset>

        <fieldset className="border-t border-slate-200 pt-5">
          <legend className="text-sm font-bold text-slate-800">Reputational Fitness &amp; Regulatory History</legend>
          <div className="mt-3 space-y-4">
            {DISCLOSURES.map(({ key, label }) => {
              const disclosure = value.reputationalFitness[key]
              return (
                <div key={key} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <YesNoField
                    label={label}
                    value={disclosure.disclosed}
                    onChange={(disclosed) => updateDisclosure(key, { ...disclosure, disclosed })}
                  />
                  <TextField
                    label="Explanation (if Yes)"
                    value={disclosure.explanation ?? ''}
                    onChange={(explanation) => updateDisclosure(key, { ...disclosure, explanation })}
                  />
                </div>
              )
            })}
          </div>
        </fieldset>
      </div>
    </section>
  )
}
