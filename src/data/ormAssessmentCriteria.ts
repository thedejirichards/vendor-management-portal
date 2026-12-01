import type { ORMAssessmentCriteriaValues, ORMAssessmentCriterionValue, RatingKey } from '../types/assessment'
import { scoreForRating } from './riskAssessmentParameters'

export interface ORMAssessmentCriterion {
  key: string
  label: string
  description: string
}

export const ormAssessmentCriteria: ORMAssessmentCriterion[] = [
  {
    key: 'managementCapability',
    label: 'Management Capability',
    description:
      "Assessment of the vendor's management structure, experience, and ability to effectively manage its operations.",
  },
  {
    key: 'technicalCompetence',
    label: 'Technical Competence',
    description:
      "Evaluation of the vendor's technical expertise, capabilities, and capacity to deliver the required services.",
  },
  {
    key: 'informationSecurityControls',
    label: 'Adequacy of Information Security Controls',
    description:
      "Assessment of the effectiveness and adequacy of the vendor's information security policies, processes, and controls.",
  },
  {
    key: 'trainingAndDevelopment',
    label: 'Training and Development',
    description:
      "Evaluation of the vendor's employee training programmes, professional development, and competency-building initiatives.",
  },
  {
    key: 'businessContinuityManagement',
    label: 'Effectiveness of Business Continuity Management',
    description:
      "Assessment of the vendor's ability to maintain business operations and recover from disruptions.",
  },
  {
    key: 'geographicalCoverage',
    label: 'Adequacy of Geographical Coverage',
    description:
      "Evaluation of the vendor's geographical presence and ability to provide services across the required locations.",
  },
  {
    key: 'policyProcedureAdequacy',
    label: 'Adequacy of Policies and Procedures',
    description:
      "Assessment of the completeness, relevance, and effectiveness of the vendor's operational policies and procedures.",
  },
]

export function createEmptyORMAssessmentCriteria(): ORMAssessmentCriteriaValues {
  return Object.fromEntries(
    ormAssessmentCriteria.map((criterion) => [
      criterion.key,
      {
        assessment: '',
        rating: null,
        comments: '',
        residualRiskRating: null,
        residualRiskDetails: '',
      } satisfies ORMAssessmentCriterionValue,
    ]),
  )
}

export function createSampleORMAssessmentCriteria(): ORMAssessmentCriteriaValues {
  return Object.fromEntries(
    ormAssessmentCriteria.map((criterion) => [
      criterion.key,
      {
        assessment: `Test assessment for ${criterion.label}.`,
        rating: 'satisfactory',
        comments: `Supporting test comments for ${criterion.label}.`,
        residualRiskRating: 'acceptable',
        residualRiskDetails: `Test residual risk details for ${criterion.label}.`,
      } satisfies ORMAssessmentCriterionValue,
    ]),
  )
}

export function calculateORMAssessmentScore(values: ORMAssessmentCriteriaValues): number {
  const total = ormAssessmentCriteria.reduce(
    (sum, criterion) => sum + scoreForRating(100, values[criterion.key]?.rating ?? null),
    0,
  )
  return total / ormAssessmentCriteria.length
}

export function areORMAssessmentCriteriaComplete(values: ORMAssessmentCriteriaValues): boolean {
  return ormAssessmentCriteria.every((criterion) => {
    const value = values[criterion.key]
    return Boolean(
      value?.rating &&
      value.assessment.trim() &&
      value.comments.trim() &&
      value.residualRiskRating &&
      value.residualRiskDetails.trim()
    )
  })
}

export function updateORMAssessmentCriterion(
  values: ORMAssessmentCriteriaValues,
  key: string,
  field: keyof ORMAssessmentCriterionValue,
  value: string | RatingKey | null,
): ORMAssessmentCriteriaValues {
  const currentValue = values[key]
  if (!currentValue) return values
  return { ...values, [key]: { ...currentValue, [field]: value } }
}
