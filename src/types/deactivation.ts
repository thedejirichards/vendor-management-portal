export type DeactivationRiskRating = 'High Risk' | 'Above Average Risk' | 'Moderate Risk' | 'Low Risk'
export type DeactivationStatus = 'Active' | 'Inactive'

export interface DeactivatableVendor {
  id: string
  vendorName: string
  vendorId: string
  email: string
  category: string
  riskRating: DeactivationRiskRating
  status: DeactivationStatus
}

export type PartnerDeactivationStatus = 'Active' | 'Pending Procurement' | 'Deactivated'

export interface PartnerDeactivationRecord {
  id: string
  partnerId: string
  partnerName: string
  businessUnit: string
  status: PartnerDeactivationStatus
  ormConfirmedBy?: string
  ormConfirmedAtLabel?: string
  deactivatedBy?: string
  deactivatedAtLabel?: string
}
