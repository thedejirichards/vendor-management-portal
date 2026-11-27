import { Plus, Trash2 } from 'lucide-react'
import {
  computeRiskScore,
  createEmptyOperationalRiskEntry,
  getInherentRiskCategory,
  impactOptions,
  likelihoodOptions,
  sampleOperationalRiskEntry,
} from '../data/operationalRisk'
import type { OperationalRiskEntry, RiskLevel } from '../types/assessment'

interface RiskAssessmentTabProps {
  value: OperationalRiskEntry[]
  onChange: (value: OperationalRiskEntry[]) => void
  onBack: () => void
  readOnly?: boolean
  viewOnly?: boolean
  title?: string
  subtitle?: string
  isFinalTab?: boolean
  onNext?: () => void
  onSubmit?: () => void
  submitDisabled?: boolean
  approveDisabled?: boolean
  onApprove?: () => void
  onReject?: () => void
  comment?: string
  onCommentChange?: (value: string) => void
}

function RiskEntryFields({
  entry,
  index,
  canRemove,
  readOnly,
  onChange,
  onRemove,
}: {
  entry: OperationalRiskEntry
  index: number
  canRemove: boolean
  readOnly: boolean
  onChange: (value: OperationalRiskEntry) => void
  onRemove: () => void
}) {
  const prefix = `orm-risk-${index}`
  const inherentScore = computeRiskScore(entry.likelihood, entry.impact)
  const inherentCategory = getInherentRiskCategory(inherentScore)
  const residualScore = computeRiskScore(entry.residualLikelihood, entry.residualImpact)
  const residualCategory = getInherentRiskCategory(residualScore)
  const inputClassName = `mt-2 w-full rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
    readOnly ? 'bg-slate-50 text-slate-600' : 'focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20'
  }`

  function update<K extends keyof OperationalRiskEntry>(key: K, next: OperationalRiskEntry[K]) {
    onChange({ ...entry, [key]: next })
  }

  return (
    <section className="rounded-xl border border-slate-200 p-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-bold text-slate-900">Risk {index + 1}</h3>
        {!readOnly && canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-sm font-semibold text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
            Remove Risk
          </button>
        )}
      </div>

      <div className="mt-5 space-y-5">
        <div>
          <label htmlFor={`${prefix}-name`} className="text-sm font-semibold text-slate-800">
            Risk <span className="text-red-500">*</span>
          </label>
          <input
            id={`${prefix}-name`}
            type="text"
            placeholder="Enter risk name or identifier..."
            value={entry.risk}
            onChange={(event) => update('risk', event.target.value)}
            readOnly={readOnly}
            className={inputClassName}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-description`} className="text-sm font-semibold text-slate-800">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            id={`${prefix}-description`}
            rows={3}
            placeholder="Provide detailed description of the risk..."
            value={entry.description}
            onChange={(event) => update('description', event.target.value)}
            readOnly={readOnly}
            className={`resize-none ${inputClassName}`}
          />
        </div>

        <div className="space-y-4 rounded-lg bg-slate-50 p-4">
          <h4 className="text-sm font-bold text-slate-900">Risk Rating</h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`${prefix}-likelihood`} className="text-sm font-semibold text-slate-800">
                Likelihood (1-5) <span className="text-red-500">*</span>
              </label>
              <select
                id={`${prefix}-likelihood`}
                value={entry.likelihood ?? ''}
                onChange={(event) =>
                  update('likelihood', event.target.value ? (Number(event.target.value) as RiskLevel) : null)
                }
                disabled={readOnly}
                className={`${inputClassName} ${readOnly ? '' : 'bg-white'}`}
              >
                <option value="">Select likelihood...</option>
                {likelihoodOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={`${prefix}-impact`} className="text-sm font-semibold text-slate-800">
                Impact (1-5) <span className="text-red-500">*</span>
              </label>
              <select
                id={`${prefix}-impact`}
                value={entry.impact ?? ''}
                onChange={(event) =>
                  update('impact', event.target.value ? (Number(event.target.value) as RiskLevel) : null)
                }
                disabled={readOnly}
                className={`${inputClassName} ${readOnly ? '' : 'bg-white'}`}
              >
                <option value="">Select impact...</option>
                {impactOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm font-semibold text-slate-800">Inherent Risk Score</p>
              <div className="mt-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
                {inherentScore ?? '—'}
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">Inherent Risk Rating</p>
              <div className="mt-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
                {inherentCategory?.label ?? '—'}
              </div>
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-200 pt-4">
            <h5 className="text-sm font-bold text-slate-900">Residual Risk</h5>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor={`${prefix}-residual-likelihood`} className="text-sm font-semibold text-slate-800">
                  Residual Likelihood (1-5) <span className="text-red-500">*</span>
                </label>
                <select
                  id={`${prefix}-residual-likelihood`}
                  value={entry.residualLikelihood ?? ''}
                  onChange={(event) =>
                    update(
                      'residualLikelihood',
                      event.target.value ? (Number(event.target.value) as RiskLevel) : null,
                    )
                  }
                  disabled={readOnly}
                  className={`${inputClassName} ${readOnly ? '' : 'bg-white'}`}
                >
                  <option value="">Select residual likelihood...</option>
                  {likelihoodOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`${prefix}-residual-impact`} className="text-sm font-semibold text-slate-800">
                  Residual Impact (1-5) <span className="text-red-500">*</span>
                </label>
                <select
                  id={`${prefix}-residual-impact`}
                  value={entry.residualImpact ?? ''}
                  onChange={(event) =>
                    update(
                      'residualImpact',
                      event.target.value ? (Number(event.target.value) as RiskLevel) : null,
                    )
                  }
                  disabled={readOnly}
                  className={`${inputClassName} ${readOnly ? '' : 'bg-white'}`}
                >
                  <option value="">Select residual impact...</option>
                  {impactOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm font-semibold text-slate-800">Residual Risk Score</p>
                <div className="mt-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
                  {residualScore ?? '—'}
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">Residual Risk Rating</p>
                <div className="mt-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
                  {residualCategory?.label ?? '—'}
                </div>
              </div>
            </div>
            <div>
              <label htmlFor={`${prefix}-residual-treatment`} className="text-sm font-semibold text-slate-800">
                Residual Risk Treatment / Action Plan <span className="text-red-500">*</span>
              </label>
              <textarea
                id={`${prefix}-residual-treatment`}
                rows={3}
                placeholder="Document additional mitigation actions or the rationale for accepting the residual risk..."
                value={entry.residualRiskTreatment}
                onChange={(event) => update('residualRiskTreatment', event.target.value)}
                readOnly={readOnly}
                className={`resize-none ${inputClassName}`}
              />
            </div>
          </div>
        </div>

        <div>
          <label htmlFor={`${prefix}-controls`} className="text-sm font-semibold text-slate-800">
            Controls in Place <span className="text-red-500">*</span>
          </label>
          <textarea
            id={`${prefix}-controls`}
            rows={3}
            placeholder="Describe the controls currently in place to mitigate this risk..."
            value={entry.controlsInPlace}
            onChange={(event) => update('controlsInPlace', event.target.value)}
            readOnly={readOnly}
            className={`resize-none ${inputClassName}`}
          />
        </div>
      </div>
    </section>
  )
}

export default function RiskAssessmentTab({
  value,
  onChange,
  onBack,
  readOnly = false,
  viewOnly = false,
  title = 'Risk Assessment',
  subtitle = 'Provide detailed risk assessment for this vendor',
  isFinalTab = true,
  onNext,
  onSubmit,
  submitDisabled,
  approveDisabled = false,
  onApprove,
  onReject,
  comment = '',
  onCommentChange,
}: RiskAssessmentTabProps) {
  function handleFillTestData() {
    onChange([{ ...sampleOperationalRiskEntry }])
  }

  return (
    <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        </div>
        {!readOnly && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onChange([...value, createEmptyOperationalRiskEntry()])}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              <Plus className="h-4 w-4" />
              Add Risk
            </button>
            <button
              type="button"
              onClick={handleFillTestData}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Fill Test Data
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 space-y-5">
        {value.map((entry, index) => (
          <RiskEntryFields
            key={entry.id}
            entry={entry}
            index={index}
            canRemove={value.length > 1}
            readOnly={readOnly}
            onChange={(next) => onChange(value.map((item, itemIndex) => (itemIndex === index ? next : item)))}
            onRemove={() => onChange(value.filter((_, itemIndex) => itemIndex !== index))}
          />
        ))}
        {value.length === 0 && (
          <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
            No risks have been added. Use Add Risk to create an ORM risk entry.
          </p>
        )}
      </div>

      {isFinalTab && (
        <div className="mt-6">
          <label htmlFor="risk-assessment-comment" className="text-sm font-semibold text-slate-800">
            Comments / Observations
          </label>
          <textarea
            id="risk-assessment-comment"
            rows={3}
            placeholder="Record assessment comments or observations (optional)..."
            value={comment}
            onChange={(event) => onCommentChange?.(event.target.value)}
            readOnly={viewOnly}
            className="mt-2 w-full resize-none rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
          />
        </div>
      )}

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg px-6 py-2.5 font-semibold text-slate-700 hover:bg-slate-50"
        >
          Back
        </button>
        {!isFinalTab ? (
          <button
            type="button"
            onClick={onNext}
            className="rounded-lg bg-brand-600 px-6 py-2.5 font-semibold text-white hover:bg-brand-700"
          >
            Next
          </button>
        ) : viewOnly ? null : readOnly ? (
          <>
            <button
              type="button"
              onClick={onReject}
              className="rounded-lg border border-brand-600 bg-white px-6 py-2.5 font-semibold text-brand-600 hover:bg-brand-50"
            >
              Reject
            </button>
            <button
              type="button"
              onClick={onApprove}
              disabled={approveDisabled}
              className="rounded-lg bg-brand-600 px-6 py-2.5 font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            >
              Approve
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onSubmit}
            disabled={submitDisabled}
            className="rounded-lg bg-brand-600 px-6 py-2.5 font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          >
            Submit Review
          </button>
        )}
      </div>
    </div>
  )
}
