export type PartnerOnboardingStatus =
  | 'Invited'
  | 'Resubmission Requested'
  | 'Pending'
  | 'In Review'
  | 'Approved'
  | 'Rejected'

export type LocationOfIncorporation = 'Local' | 'Foreign'

export type BusinessStage = 'Established' | 'Start up'

export interface PartnerInitiatorDetails {
  background: string
  servicesPurpose: string
  locationOfIncorporation: LocationOfIncorporation | ''
  businessUnit: string
  businessStage: BusinessStage | ''
}

export interface PartnerSubmission {
  id: string
  partnerId: string
  caseId?: string
  partnerName: string
  partnerEmail?: string
  businessUnit?: string
  submittedDate: string
  submittedLabel: string
  status: PartnerOnboardingStatus
  rejectionReason?: string
  initiatorDetails?: PartnerInitiatorDetails
}
