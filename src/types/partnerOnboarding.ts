import type { OnboardingStatus } from './onboarding'

export type PartnerOnboardingStatus = OnboardingStatus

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
  formSharedDate?: string
  formSharedLabel?: string
  status: PartnerOnboardingStatus
  rejectionReason?: string
  initiatorDetails?: PartnerInitiatorDetails
}
