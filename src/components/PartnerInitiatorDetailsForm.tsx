import { Building2 } from 'lucide-react'
import { businessUnits } from '../data/businessUnits'
import { samplePartnerInitiatorDetails } from '../data/partnerSubmissions'
import { sampleVendorInitiatorDetails } from '../data/onboardingSubmissions'
import type { BusinessStage, LocationOfIncorporation } from '../types/partnerOnboarding'
import type { VendorClass } from '../types/vendor'

export interface EngagementDetailsValue {
  background: string
  servicesPurpose: string
  locationOfIncorporation: LocationOfIncorporation | ''
  vendorClass?: VendorClass | ''
  businessUnit: string
  businessStage: BusinessStage | ''
}

interface PartnerInitiatorDetailsFormProps<T extends EngagementDetailsValue> {
  value: T
  onChange?: (next: T) => void
  readOnly?: boolean
  entityType?: 'partner' | 'vendor'
}

const LOCATIONS: LocationOfIncorporation[] = ['Local', 'Foreign']
const STAGES: BusinessStage[] = ['Established', 'Start up']
const VENDOR_CLASSES: VendorClass[] = ['Class A', 'Class B', 'Class C']

export default function PartnerInitiatorDetailsForm<T extends EngagementDetailsValue>({
  value,
  onChange,
  readOnly = false,
  entityType = 'partner',
}: PartnerInitiatorDetailsFormProps<T>) {
  const isVendor = entityType === 'vendor'
  const entityLabel = isVendor ? 'vendor' : 'partner'

  function updateField<K extends keyof EngagementDetailsValue>(key: K, fieldValue: EngagementDetailsValue[K]) {
    onChange?.({ ...value, [key]: fieldValue })
  }

  function handleFillTestData() {
    if (!onChange) return
    const sample = isVendor ? sampleVendorInitiatorDetails : samplePartnerInitiatorDetails
    onChange({ ...value, ...sample } as T)
  }

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 bg-slate-50/70 px-6 py-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <Building2 className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {isVendor ? 'Vendor Engagement Details' : 'Partnership Engagement Details'}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {readOnly
                ? 'Relationship context and classification submitted by the Procurement team'
                : `Once satisfied with the shared ${entityLabel} information, complete the fields below to create a case and submit for review`}
            </p>
          </div>
        </div>

        {!readOnly && onChange && (
          <button
            type="button"
            onClick={handleFillTestData}
            className="shrink-0 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Fill Test Data
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">
        <div className="md:col-span-2">
          <label htmlFor="engagement-background" className="text-sm font-semibold text-slate-800">
            {isVendor ? 'Background of the Vendor' : 'Background'}{' '}
            {!readOnly && <span className="text-red-500">*</span>}
          </label>
          <textarea
            id="engagement-background"
            rows={3}
            readOnly={readOnly}
            placeholder={`Provide background information on the prospective ${entityLabel}...`}
            value={value.background}
            onChange={(e) => updateField('background', e.target.value)}
            className={`mt-2 w-full resize-none rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
              readOnly ? 'bg-slate-50 text-slate-600' : 'focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20'
            }`}
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="engagement-services-purpose" className="text-sm font-semibold text-slate-800">
            Services to be Rendered / Purpose of the Relationship{' '}
            {!readOnly && <span className="text-red-500">*</span>}
          </label>
          <textarea
            id="engagement-services-purpose"
            rows={3}
            readOnly={readOnly}
            placeholder={`Describe the services to be rendered and purpose of the ${entityLabel} relationship...`}
            value={value.servicesPurpose}
            onChange={(e) => updateField('servicesPurpose', e.target.value)}
            className={`mt-2 w-full resize-none rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
              readOnly ? 'bg-slate-50 text-slate-600' : 'focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20'
            }`}
          />
        </div>

        <div>
          <label htmlFor="engagement-location" className="text-sm font-semibold text-slate-800">
            Location of Incorporation {!readOnly && <span className="text-red-500">*</span>}
          </label>
          {readOnly ? (
            <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700">
              {value.locationOfIncorporation || '—'}
            </div>
          ) : (
            <select
              id="engagement-location"
              value={value.locationOfIncorporation}
              onChange={(e) => updateField('locationOfIncorporation', e.target.value as LocationOfIncorporation | '')}
              className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
            >
              <option value="">Select location</option>
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          )}
        </div>

        {isVendor && (
          <div>
            <label htmlFor="engagement-vendor-class" className="text-sm font-semibold text-slate-800">
              Vendor Class {!readOnly && <span className="text-red-500">*</span>}
            </label>
            {readOnly ? (
              <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700">
                {value.vendorClass || '—'}
              </div>
            ) : (
              <select
                id="engagement-vendor-class"
                value={value.vendorClass ?? ''}
                onChange={(e) => updateField('vendorClass', e.target.value as VendorClass | '')}
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
              >
                <option value="">Select vendor class</option>
                {VENDOR_CLASSES.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        <div>
          <label htmlFor="engagement-business-unit" className="text-sm font-semibold text-slate-800">
            Business Unit Engaging the {isVendor ? 'Vendor' : 'Partner'}{' '}
            {!readOnly && <span className="text-red-500">*</span>}
          </label>
          {readOnly ? (
            <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700">
              {value.businessUnit || '—'}
            </div>
          ) : (
            <select
              id="engagement-business-unit"
              value={value.businessUnit}
              onChange={(e) => updateField('businessUnit', e.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
            >
              <option value="">Select business unit</option>
              {businessUnits.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          )}
        </div>

        <div>
          <label htmlFor="engagement-business-stage" className="text-sm font-semibold text-slate-800">
            Business Stage {!readOnly && <span className="text-red-500">*</span>}
          </label>
          {readOnly ? (
            <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700">
              {value.businessStage || '—'}
            </div>
          ) : (
            <select
              id="engagement-business-stage"
              value={value.businessStage}
              onChange={(e) => updateField('businessStage', e.target.value as BusinessStage | '')}
              className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
            >
              <option value="">Select business stage</option>
              {STAGES.map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>
    </div>
  )
}
