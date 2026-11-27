import type { RiskCategory, VendorClass } from './vendor'

export type ComplianceDueDiligenceStatus = 'Pending' | 'In Progress' | 'Completed' | 'Rejected'
export type ComplianceDueDiligenceOutcome = 'Not Recorded' | 'Satisfactory' | 'Action Required' | 'Unsatisfactory'

export interface ComplianceDueDiligenceCase {
  id: string
  vendorId: string
  vendorName: string
  vendorClass: VendorClass
  riskCategory: RiskCategory
  status: ComplianceDueDiligenceStatus
  assessmentFindings: string
  reviewerComments: string
  outcome: ComplianceDueDiligenceOutcome
  lastUpdated?: string
  lastUpdatedBy?: string
}
