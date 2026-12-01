import { getRiskBand, ratingOptions, scoreForRating } from '../data/riskAssessmentParameters'
import {
  calculateORMAssessmentScore,
  ormAssessmentCriteria,
} from '../data/ormAssessmentCriteria'
import type { ORMAssessmentCriteriaValues, ORMAssessmentCriterionValue, RatingKey } from '../types/assessment'

interface ORMAssessmentTabProps {
  values: ORMAssessmentCriteriaValues
  onChange?: (key: string, field: keyof ORMAssessmentCriterionValue, value: string | RatingKey | null) => void
  onBack?: () => void
  onNext: () => void
  readOnly?: boolean
  onFillTestData?: () => void
}

function formatScore(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

export default function ORMAssessmentTab({
  values,
  onChange,
  onBack,
  onNext,
  readOnly = false,
  onFillTestData,
}: ORMAssessmentTabProps) {
  const totalScore = calculateORMAssessmentScore(values)
  const band = getRiskBand(totalScore)

  return (
    <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">ORM Assessment Criteria</h2>
          <p className="mt-1 text-sm text-slate-500">
            Assess each criterion, select a rating, and record supporting comments or observations.
          </p>
        </div>
        {!readOnly && onFillTestData && (
          <button
            type="button"
            onClick={onFillTestData}
            className="shrink-0 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Fill Test Data
          </button>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-6">
        {ormAssessmentCriteria.map((criterion) => {
          const value = values[criterion.key]
          const selectedRating = value?.rating ?? null
          const calculatedScore = scoreForRating(100, selectedRating)

          return (
            <section key={criterion.key} className="rounded-xl border border-slate-200 p-5">
              <div>
                <h3 className="font-semibold text-slate-900">{criterion.label}</h3>
                <p className="mt-2 text-sm text-slate-600">{criterion.description}</p>
              </div>

              <div className="mt-4">
                <label htmlFor={`orm-assessment-${criterion.key}`} className="text-sm font-semibold text-slate-800">
                  ORM Assessment <span className="text-red-500">*</span>
                </label>
                <textarea
                  id={`orm-assessment-${criterion.key}`}
                  rows={3}
                  placeholder="Describe the assessment for this criterion..."
                  value={value?.assessment ?? ''}
                  onChange={(event) => onChange?.(criterion.key, 'assessment', event.target.value)}
                  readOnly={readOnly}
                  className={`mt-2 w-full resize-none rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                    readOnly ? 'bg-slate-50 text-slate-600' : 'focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20'
                  }`}
                />
              </div>

              <div className="mt-4">
                <label htmlFor={`orm-rating-${criterion.key}`} className="text-sm font-semibold text-slate-800">
                  Rating <span className="text-red-500">*</span>
                </label>
                <select
                  id={`orm-rating-${criterion.key}`}
                  value={selectedRating ?? ''}
                  onChange={(event) =>
                    onChange?.(
                      criterion.key,
                      'rating',
                      event.target.value ? (event.target.value as RatingKey) : null,
                    )
                  }
                  disabled={readOnly}
                  className={`mt-2 w-full rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20 ${
                    readOnly ? 'bg-slate-50 text-slate-600' : 'bg-white'
                  }`}
                >
                  <option value="">Select a rating...</option>
                  {ratingOptions.map((option) => (
                    <option key={option.key} value={option.key}>
                      {option.label} ({option.multiplierLabel})
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-sm text-slate-500">
                  Calculated score: {formatScore(calculatedScore)} / 100
                </p>
              </div>

              <div className="mt-4">
                <label htmlFor={`orm-comments-${criterion.key}`} className="text-sm font-semibold text-slate-800">
                  Supporting Comments / Observations <span className="text-red-500">*</span>
                </label>
                <textarea
                  id={`orm-comments-${criterion.key}`}
                  rows={3}
                  placeholder="Record evidence, comments, or observations supporting this assessment..."
                  value={value?.comments ?? ''}
                  onChange={(event) => onChange?.(criterion.key, 'comments', event.target.value)}
                  readOnly={readOnly}
                  className={`mt-2 w-full resize-none rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                    readOnly ? 'bg-slate-50 text-slate-600' : 'focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20'
                  }`}
                />
              </div>

              <div className="mt-4">
                <label htmlFor={`orm-residual-rating-${criterion.key}`} className="text-sm font-semibold text-slate-800">
                  Residual Risk Rating <span className="text-red-500">*</span>
                </label>
                <select
                  id={`orm-residual-rating-${criterion.key}`}
                  value={value?.residualRiskRating ?? ''}
                  onChange={(event) =>
                    onChange?.(
                      criterion.key,
                      'residualRiskRating',
                      event.target.value ? (event.target.value as RatingKey) : null,
                    )
                  }
                  disabled={readOnly}
                  className={`mt-2 w-full rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20 ${
                    readOnly ? 'bg-slate-50 text-slate-600' : 'bg-white'
                  }`}
                >
                  <option value="">Select residual risk rating...</option>
                  {ratingOptions.map((option) => (
                    <option key={option.key} value={option.key}>
                      {option.label} ({option.multiplierLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-4">
                <label htmlFor={`orm-residual-details-${criterion.key}`} className="text-sm font-semibold text-slate-800">
                  Residual Risk Rating Details <span className="text-red-500">*</span>
                </label>
                <textarea
                  id={`orm-residual-details-${criterion.key}`}
                  rows={3}
                  placeholder="Provide details supporting the residual risk rating..."
                  value={value?.residualRiskDetails ?? ''}
                  onChange={(event) => onChange?.(criterion.key, 'residualRiskDetails', event.target.value)}
                  readOnly={readOnly}
                  className={`mt-2 w-full resize-none rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                    readOnly ? 'bg-slate-50 text-slate-600' : 'focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20'
                  }`}
                />
              </div>
            </section>
          )
        })}
      </div>

      <div className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-brand-200 bg-brand-50 p-5">
        <div>
          <p className="font-bold text-slate-900">ORM Assessment Score</p>
          <p className="mt-1 text-sm text-slate-500">Average score across the seven ORM criteria</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-slate-900">{formatScore(totalScore)} / 100</p>
          <span className={`mt-1 inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${band.className}`}>
            {band.label}
          </span>
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-3">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="rounded-lg px-6 py-2.5 font-semibold text-slate-700 hover:bg-slate-50"
          >
            Back
          </button>
        )}
        <button
          type="button"
          onClick={onNext}
          className="rounded-lg bg-brand-600 px-6 py-2.5 font-semibold text-white hover:bg-brand-700"
        >
          Next
        </button>
      </div>
    </div>
  )
}
