import type {
  ComplianceDueDiligenceCase,
  ComplianceDueDiligenceOutcome,
  ComplianceDueDiligenceStatus,
} from '../types/complianceDueDiligence'
import { vendors } from './vendors'

const STORAGE_KEY = 'tprm-compliance-due-diligence'

function isStatus(value: unknown): value is ComplianceDueDiligenceStatus {
  return value === 'Pending' || value === 'In Progress' || value === 'Completed' || value === 'Rejected'
}

function isOutcome(value: unknown): value is ComplianceDueDiligenceOutcome {
  return (
    value === 'Not Recorded' ||
    value === 'Satisfactory' ||
    value === 'Action Required' ||
    value === 'Unsatisfactory'
  )
}

function isComplianceCase(value: unknown): value is ComplianceDueDiligenceCase {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  return (
    typeof record.id === 'string' &&
    typeof record.vendorId === 'string' &&
    typeof record.vendorName === 'string' &&
    (record.vendorClass === 'Class A' || record.vendorClass === 'Class B' || record.vendorClass === 'Class C') &&
    (record.riskCategory === 'High Risk' ||
      record.riskCategory === 'Above Average Risk' ||
      record.riskCategory === 'Moderate Risk' ||
      record.riskCategory === 'Low Risk') &&
    isStatus(record.status) &&
    typeof record.assessmentFindings === 'string' &&
    typeof record.reviewerComments === 'string' &&
    isOutcome(record.outcome) &&
    (record.lastUpdated === undefined || typeof record.lastUpdated === 'string') &&
    (record.lastUpdatedBy === undefined || typeof record.lastUpdatedBy === 'string')
  )
}

function readStore(): Record<string, ComplianceDueDiligenceCase> {
  if (typeof window === 'undefined') return {}
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed: Record<string, unknown> = JSON.parse(raw)
    return Object.fromEntries(
      Object.entries(parsed).filter((entry): entry is [string, ComplianceDueDiligenceCase] => isComplianceCase(entry[1])),
    )
  } catch (error) {
    console.error('Unable to read saved Compliance Due Diligence records.', error)
    return {}
  }
}

function createDefaultCase(vendor: (typeof vendors)[number]): ComplianceDueDiligenceCase {
  return {
    id: `CDD-${vendor.vendorId}`,
    vendorId: vendor.vendorId,
    vendorName: vendor.name,
    vendorClass: vendor.vendorClass,
    riskCategory: vendor.riskCategory,
    status: 'Pending',
    assessmentFindings: '',
    reviewerComments: '',
    outcome: 'Not Recorded',
  }
}

export function getComplianceDueDiligenceCases(): ComplianceDueDiligenceCase[] {
  const stored = readStore()
  return vendors.map((vendor) => {
    const defaultCase = createDefaultCase(vendor)
    return stored[defaultCase.id] ?? defaultCase
  })
}

export function saveComplianceDueDiligenceCase(
  id: string,
  updates: Pick<
    ComplianceDueDiligenceCase,
    'status' | 'assessmentFindings' | 'reviewerComments' | 'outcome'
  >,
  reviewerName: string,
): ComplianceDueDiligenceCase {
  const existing = getComplianceDueDiligenceCases().find((record) => record.id === id)
  if (!existing) throw new Error(`Compliance Due Diligence case "${id}" was not found.`)

  const updated: ComplianceDueDiligenceCase = {
    ...existing,
    ...updates,
    lastUpdated: new Date().toISOString(),
    lastUpdatedBy: reviewerName,
  }
  const store = readStore()
  store[id] = updated
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
  return updated
}
