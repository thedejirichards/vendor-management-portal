import type { OperationalRiskEntry, RiskLevel } from '../types/assessment'

export const likelihoodOptions: { value: RiskLevel; label: string }[] = [
  { value: 1, label: '1 - Rare' },
  { value: 2, label: '2 - Unlikely' },
  { value: 3, label: '3 - Possible' },
  { value: 4, label: '4 - Likely' },
  { value: 5, label: '5 - Almost Certain' },
]

export const impactOptions: { value: RiskLevel; label: string }[] = [
  { value: 1, label: '1 - Negligible' },
  { value: 2, label: '2 - Minor' },
  { value: 3, label: '3 - Moderate' },
  { value: 4, label: '4 - Major' },
  { value: 5, label: '5 - Severe' },
]

export function computeRiskScore(likelihood: RiskLevel | null, impact: RiskLevel | null): number | null {
  if (!likelihood || !impact) return null
  return likelihood * impact
}

export interface InherentRiskCategory {
  label: string
  className: string
}

export function getInherentRiskCategory(score: number | null): InherentRiskCategory | null {
  if (score === null) return null
  if (score >= 16) return { label: 'Critical', className: 'bg-red-50 text-red-600 border-red-200' }
  if (score >= 10) return { label: 'High', className: 'bg-orange-50 text-orange-600 border-orange-200' }
  if (score >= 5) return { label: 'Medium', className: 'bg-amber-50 text-amber-600 border-amber-200' }
  return { label: 'Low', className: 'bg-emerald-50 text-emerald-600 border-emerald-200' }
}

let nextRiskEntryId = 0

function createRiskEntryId() {
  nextRiskEntryId += 1
  return `orm-risk-${Date.now()}-${nextRiskEntryId}`
}

export const emptyOperationalRiskEntry: OperationalRiskEntry = {
  id: 'orm-risk-empty',
  risk: '',
  description: '',
  likelihood: null,
  impact: null,
  controlsInPlace: '',
  residualLikelihood: null,
  residualImpact: null,
  residualRiskTreatment: '',
}

export const sampleOperationalRiskEntry: OperationalRiskEntry = {
  id: 'orm-risk-sample',
  risk: 'Vendor System Downtime',
  description: 'The vendor\'s hosting infrastructure could experience unplanned outages, disrupting service delivery to the business unit.',
  likelihood: 2,
  impact: 4,
  controlsInPlace: 'Vendor maintains a documented disaster recovery plan with a 4-hour recovery time objective, backed by redundant hosting across two data centers.',
  residualLikelihood: 1,
  residualImpact: 4,
  residualRiskTreatment: 'Maintain quarterly disaster recovery tests and monitor the vendor service availability SLA.',
}

export function createEmptyOperationalRiskEntry(): OperationalRiskEntry {
  return { ...emptyOperationalRiskEntry, id: createRiskEntryId() }
}

export function normalizeOperationalRiskEntries(
  entries?: OperationalRiskEntry[],
  legacyEntry?: OperationalRiskEntry,
): OperationalRiskEntry[] {
  const source = entries?.length ? entries : legacyEntry ? [legacyEntry] : []
  return source.map((entry, index) => ({
    ...emptyOperationalRiskEntry,
    ...entry,
    id: entry.id || `orm-risk-migrated-${index + 1}`,
    residualLikelihood: entry.residualLikelihood ?? null,
    residualImpact: entry.residualImpact ?? null,
    residualRiskTreatment: entry.residualRiskTreatment ?? '',
  }))
}

export function isOperationalRiskEntryComplete(entry: OperationalRiskEntry): boolean {
  return (
    entry.id.trim() !== '' &&
    entry.risk.trim() !== '' &&
    entry.description.trim() !== '' &&
    entry.likelihood !== null &&
    entry.impact !== null &&
    entry.controlsInPlace.trim() !== '' &&
    entry.residualLikelihood !== null &&
    entry.residualImpact !== null &&
    entry.residualRiskTreatment.trim() !== ''
  )
}

export function areOperationalRiskEntriesComplete(entries: OperationalRiskEntry[]): boolean {
  return entries.length > 0 && entries.every(isOperationalRiskEntryComplete)
}

export function getOperationalRiskReportEntries(entries: OperationalRiskEntry[]) {
  return entries.flatMap((entry, index) => {
    if (!entry.risk.trim()) return []
    const number = index + 1
    const inherentScore = computeRiskScore(entry.likelihood, entry.impact)
    const inherentCategory = getInherentRiskCategory(inherentScore)
    const residualScore = computeRiskScore(entry.residualLikelihood, entry.residualImpact)
    const residualCategory = getInherentRiskCategory(residualScore)

    return [
      { label: `Risk ${number}`, value: entry.risk },
      { label: `Risk ${number} Description`, value: entry.description },
      { label: `Risk ${number} Likelihood`, value: String(entry.likelihood ?? '—') },
      { label: `Risk ${number} Impact`, value: String(entry.impact ?? '—') },
      { label: `Risk ${number} Inherent Score`, value: String(inherentScore ?? '—') },
      { label: `Risk ${number} Inherent Category`, value: inherentCategory?.label ?? '—' },
      { label: `Risk ${number} Controls in Place`, value: entry.controlsInPlace },
      { label: `Risk ${number} Residual Likelihood`, value: String(entry.residualLikelihood ?? '—') },
      { label: `Risk ${number} Residual Impact`, value: String(entry.residualImpact ?? '—') },
      { label: `Risk ${number} Residual Score`, value: String(residualScore ?? '—') },
      { label: `Risk ${number} Residual Category`, value: residualCategory?.label ?? '—' },
      { label: `Risk ${number} Residual Treatment / Action Plan`, value: entry.residualRiskTreatment },
    ]
  })
}
