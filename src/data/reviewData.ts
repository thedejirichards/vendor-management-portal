import type {
  AssessmentSummaryValues,
  OperationalRiskEntry,
  ORMAssessmentCriteriaValues,
  RiskAssessmentRatings,
} from '../types/assessment'
import type { OnboardingSubmission } from '../types/onboarding'
import type { PartnerInitiatorDetails } from '../types/partnerOnboarding'
import { assessmentSummaryFields } from './assessmentSummaryFields'
import { businessAssessmentFields } from './businessAssessmentFields'
import { getOperationalRiskReportEntries, normalizeOperationalRiskEntries } from './operationalRisk'
import {
  calculateTotalAssessmentScore,
  getICSGBand,
  getRiskBand,
  ratingOptions,
  riskAssessmentParameters,
} from './riskAssessmentParameters'
import { ormAssessmentCriteria } from './ormAssessmentCriteria'

export type AssessmentUnit = 'orm' | 'icsg' | 'compliance'

export interface AssessmentContribution {
  key: string
  team: string
  role: string
  actorName: string
  actorRole: string
  decision: string
  timestampLabel: string
  recordedAt?: string
  summaryValues?: AssessmentSummaryValues
  ratings?: RiskAssessmentRatings
  ormAssessmentCriteria?: ORMAssessmentCriteriaValues
  assessmentUnit?: AssessmentUnit
  unitRating?: number
  operationalRisks?: OperationalRiskEntry[]
  businessAssessmentValues?: AssessmentSummaryValues
  comment?: string
}

export interface SubmissionReviewData {
  summaryValues: AssessmentSummaryValues
  ratings: RiskAssessmentRatings
  operationalRisks?: OperationalRiskEntry[]
  operationalRisk?: OperationalRiskEntry
  ormAssessmentCriteria?: ORMAssessmentCriteriaValues
  businessAssessmentValues?: AssessmentSummaryValues
  businessUnitComment?: string
  reviewContributions?: AssessmentContribution[]
  unitRatings?: Partial<Record<AssessmentUnit, number>>
  partnerInitiatorDetails?: PartnerInitiatorDetails
  vendorInitiatorDetails?: OnboardingSubmission['initiatorDetails']
}

export interface ReviewReportSection {
  title: string
  entries: { label: string; value: string }[]
}

const STORAGE_KEY = 'tprm-review-data'

function readStore(): Record<string, SubmissionReviewData> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

export function getReviewData(submissionId: string): SubmissionReviewData | undefined {
  return readStore()[submissionId]
}

export function saveReviewData(submissionId: string, data: Partial<SubmissionReviewData>) {
  const store = readStore()
  const existing = store[submissionId]
  store[submissionId] = {
    ...existing,
    ...data,
    summaryValues: data.summaryValues ?? existing?.summaryValues ?? {},
    ratings: data.ratings ?? existing?.ratings ?? {},
    unitRatings: { ...existing?.unitRatings, ...data.unitRatings },
    reviewContributions: data.reviewContributions ?? existing?.reviewContributions,
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
}

export function saveUnitRiskRating(submissionId: string, unit: AssessmentUnit, rating: number | null) {
  const existing = getReviewData(submissionId)
  const unitRatings = { ...existing?.unitRatings }
  if (rating === null) {
    delete unitRatings[unit]
  } else {
    unitRatings[unit] = rating
  }
  saveReviewData(submissionId, { unitRatings })
}

export function saveAssessmentContribution(submissionId: string, contribution: AssessmentContribution) {
  const existing = getReviewData(submissionId)
  const contributions = [...(existing?.reviewContributions ?? [])]
  contributions.push({ ...contribution, recordedAt: contribution.recordedAt ?? new Date().toISOString() })

  saveReviewData(submissionId, {
    reviewContributions: contributions,
    ...(contribution.assessmentUnit && contribution.unitRating !== undefined
      ? { unitRatings: { ...existing?.unitRatings, [contribution.assessmentUnit]: contribution.unitRating } }
      : {}),
  })
}

export function getLatestAssessmentContribution(
  contributions: AssessmentContribution[] | undefined,
  key: string,
): AssessmentContribution | undefined {
  return [...(contributions ?? [])].reverse().find((contribution) => contribution.key === key)
}

export function calculateOverallRiskRating(unitRatings?: Partial<Record<AssessmentUnit, number>>): number | undefined {
  const ratings = [unitRatings?.orm, unitRatings?.icsg, unitRatings?.compliance]
  if (!ratings.every((rating): rating is number => typeof rating === 'number' && Number.isFinite(rating))) {
    return undefined
  }
  return ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
}

export function getOverallRiskRatingEntries(
  unitRatings?: Partial<Record<AssessmentUnit, number>>,
): ReviewReportSection['entries'] {
  const entries = (['orm', 'icsg', 'compliance'] as const).map((unit) => {
    const rating = unitRatings?.[unit]
    return {
      label: `${unit.toUpperCase()} Risk Rating`,
      value:
        typeof rating === 'number' && Number.isFinite(rating)
          ? `${Number.isInteger(rating) ? rating : rating.toFixed(1)} / 100 (${(unit === 'icsg' ? getICSGBand(rating) : getRiskBand(rating)).label})`
          : 'Not recorded',
    }
  })
  const overallRating = calculateOverallRiskRating(unitRatings)
  entries.push({
    label: 'Overall Vendor Risk Rating',
    value:
      overallRating === undefined
        ? 'Pending ORM, ICSG, and Compliance ratings'
        : `${Number.isInteger(overallRating) ? overallRating : overallRating.toFixed(1)} / 100 (${getRiskBand(overallRating).label})`,
  })
  return entries
}

export function getReviewContributionSections(contributions?: AssessmentContribution[]): ReviewReportSection[] {
  return (contributions ?? []).map((contribution) => {
    const recordedAt = contribution.recordedAt
      ? new Date(contribution.recordedAt).toLocaleString()
      : contribution.timestampLabel
    const entries = [
      { label: 'Reviewer', value: contribution.actorName },
      { label: 'Role', value: contribution.actorRole },
      { label: 'Decision', value: contribution.decision },
      { label: 'Date', value: recordedAt },
    ]

    if (contribution.summaryValues) {
      entries.push(
        ...assessmentSummaryFields
          .filter((field) => (contribution.summaryValues?.[field.key] ?? '').trim() !== '')
          .map((field) => ({ label: field.label, value: contribution.summaryValues?.[field.key] ?? '' })),
      )
    }

    if (contribution.ratings) {
      entries.push(
        ...riskAssessmentParameters
          .filter((parameter) => contribution.ratings?.[parameter.key])
          .map((parameter) => ({
            label: parameter.label,
            value: contribution.ratings?.[parameter.key] ?? '',
          })),
      )
      if (contribution.unitRating === undefined) {
        entries.push({
          label: 'Assessment Score',
          value: `${calculateTotalAssessmentScore(contribution.ratings)} / 100`,
        })
      }
    }

    if (contribution.ormAssessmentCriteria) {
      for (const criterion of ormAssessmentCriteria) {
        const assessment = contribution.ormAssessmentCriteria[criterion.key]
        const ratingLabel = ratingOptions.find((option) => option.key === assessment?.rating)?.label ?? 'Not rated'
        entries.push(
          { label: `${criterion.label} — ORM Assessment`, value: assessment?.assessment?.trim() || 'Not provided' },
          { label: `${criterion.label} — Rating`, value: ratingLabel },
          {
            label: `${criterion.label} — Supporting Comments / Observations`,
            value: assessment?.comments?.trim() || 'Not provided',
          },
          {
            label: `${criterion.label} — Residual Risk Rating`,
            value:
              ratingOptions.find((option) => option.key === assessment?.residualRiskRating)?.label ?? 'Not rated',
          },
          {
            label: `${criterion.label} — Residual Risk Rating Details`,
            value: assessment?.residualRiskDetails?.trim() || 'Not provided',
          },
        )
      }
    }

    if (contribution.unitRating !== undefined) {
      const band = contribution.team === 'ICSG' ? getICSGBand(contribution.unitRating) : getRiskBand(contribution.unitRating)
      entries.push({ label: `${contribution.team} Risk Rating`, value: `${contribution.unitRating} / 100 (${band.label})` })
    }

    const operationalRiskEntries = getOperationalRiskReportEntries(
      normalizeOperationalRiskEntries(contribution.operationalRisks),
    )
    entries.push(...operationalRiskEntries)

    if (contribution.businessAssessmentValues) {
      entries.push(
        ...businessAssessmentFields
          .filter((field) => (contribution.businessAssessmentValues?.[field.key] ?? '').trim() !== '')
          .map((field) => ({ label: field.label, value: contribution.businessAssessmentValues?.[field.key] ?? '' })),
      )
    }

    entries.push({ label: 'Comments / Observations', value: contribution.comment?.trim() || 'Not provided' })
    return { title: `${contribution.team} — ${contribution.role} (${recordedAt})`, entries }
  })
}
