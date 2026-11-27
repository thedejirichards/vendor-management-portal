import type { VendorClass } from './vendor'

export type OnboardingStatus =
  | 'Form Shared'
  | 'Form Returned'
  | 'Pending'
  | 'Approved'
  | 'Rejected'

export type LocationOfIncorporation = 'Local' | 'Foreign'

export type BusinessStage = 'Established' | 'Start up'
export type VendorFormStage = 'stage1' | 'stage2'

export interface VendorInitiatorDetails {
  background: string
  servicesPurpose: string
  locationOfIncorporation: LocationOfIncorporation | ''
  vendorClass?: VendorClass | ''
  businessUnit: string
  businessStage: BusinessStage | ''
}

export interface OnboardingSubmission {
  id: string
  vendorId: string
  caseId?: string
  vendorName: string
  vendorEmail?: string
  businessUnit?: string
  submittedDate: string
  submittedLabel: string
  formSharedDate?: string
  formSharedLabel?: string
  vendorInitialFeedback?: string
  status: OnboardingStatus
  rejectionReason?: string
  resubmissionStage?: VendorFormStage
  initiatorDetails?: VendorInitiatorDetails
}
