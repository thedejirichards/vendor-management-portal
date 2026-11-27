import type {
  PartnerInitiatorDetails,
  PartnerOnboardingStatus,
  PartnerSubmission,
} from '../types/partnerOnboarding'

const STORAGE_KEY = 'tprm-partner-submissions'

export const samplePartnerInitiatorDetails: PartnerInitiatorDetails = {
  background:
    'The partner is a fintech and digital payments enablement company with established operations across West Africa, specializing in merchant acquiring, API banking integrations, and co-branded card infrastructure.',
  servicesPurpose:
    'Strategic co-issuance of virtual payment cards, instant cross-border settlement rails, and SME merchant onboarding integration with Access Bank digital channels.',
  locationOfIncorporation: 'Local',
  businessUnit: 'Technology & Digital Banking',
  businessStage: 'Established',
}

export const emptyPartnerInitiatorDetails: PartnerInitiatorDetails = {
  background: '',
  servicesPurpose: '',
  locationOfIncorporation: '',
  businessUnit: '',
  businessStage: '',
}

export function isPartnerInitiatorDetailsComplete(details: PartnerInitiatorDetails): boolean {
  return (
    details.background.trim() !== '' &&
    details.servicesPurpose.trim() !== '' &&
    details.locationOfIncorporation !== '' &&
    details.businessUnit.trim() !== '' &&
    details.businessStage !== ''
  )
}

const DEFAULT_PARTNER_SUBMISSIONS: PartnerSubmission[] = [
  {
    id: 'PRT-001',
    partnerId: 'PRT-001',
    partnerName: 'PayBridge Africa Ltd',
    partnerEmail: 'partnerships@paybridge.africa',
    submittedDate: '2026-03-18',
    submittedLabel: 'March 18, 2026',
    status: 'Form Returned',
  },
  {
    id: 'PRT-002',
    partnerId: 'PRT-002',
    partnerName: 'KoraLink Financial Technologies',
    partnerEmail: 'onboarding@koralink.io',
    submittedDate: '2026-03-17',
    submittedLabel: 'March 17, 2026',
    status: 'Form Returned',
  },
  {
    id: 'PRT-003',
    partnerId: 'PRT-003',
    caseId: 'CASE-PRT-003',
    partnerName: 'NexaPay Global Inc',
    partnerEmail: 'legal@nexapayglobal.com',
    businessUnit: 'Technology & Digital Banking',
    submittedDate: '2026-03-16',
    submittedLabel: 'March 16, 2026',
    status: 'Pending',
    initiatorDetails: {
      background:
        'NexaPay Global Inc is a US-incorporated cross-border settlement and treasury rails provider operating in 14 markets with SOC 2 Type II and PCI DSS Level 1 certifications.',
      servicesPurpose:
        'Co-develop diaspora remittance corridors and real-time FX settlement APIs for Access Bank retail and corporate customers.',
      locationOfIncorporation: 'Foreign',
      businessUnit: 'Technology & Digital Banking',
      businessStage: 'Established',
    },
  },
  {
    id: 'PRT-004',
    partnerId: 'PRT-004',
    caseId: 'CASE-PRT-004',
    partnerName: 'VerveMesh Commerce Ltd',
    partnerEmail: 'growth@vervemesh.ng',
    businessUnit: 'Retail Banking',
    submittedDate: '2026-03-15',
    submittedLabel: 'March 15, 2026',
    status: 'Pending',
    initiatorDetails: {
      background:
        'VerveMesh Commerce Ltd is an early-stage Nigerian embedded commerce startup enabling SME inventory financing and point-of-sale reconciliation.',
      servicesPurpose:
        'Embedded BNPL and working capital origination partnership for MSME merchants on AccessMore.',
      locationOfIncorporation: 'Local',
      businessUnit: 'Retail Banking',
      businessStage: 'Start up',
    },
  },
  {
    id: 'PRT-005',
    partnerId: 'PRT-005',
    partnerName: 'ZestCloud InsureTech',
    partnerEmail: 'compliance@zestcloud.ng',
    submittedDate: '2026-03-14',
    submittedLabel: 'March 14, 2026',
    status: 'Form Shared',
    rejectionReason:
      'Audited financial statements for the latest financial year and Tax Clearance Certificate issuance date are missing. Please update and re-submit.',
  },
  {
    id: 'PRT-006',
    partnerId: 'PRT-006',
    partnerName: 'OmniRail Mobility Partners',
    partnerEmail: 'alliances@omnirail.com',
    submittedDate: '2026-03-12',
    submittedLabel: 'March 12, 2026',
    status: 'Form Shared',
  },
  {
    id: 'PRT-007',
    partnerId: 'PRT-007',
    caseId: 'CASE-PRT-007',
    partnerName: 'Afrivest Digital Wealth',
    partnerEmail: 'partners@afrivestdigital.ng',
    businessUnit: 'Treasury',
    submittedDate: '2026-02-22',
    submittedLabel: 'February 22, 2026',
    status: 'Approved',
    initiatorDetails: {
      background:
        'Afrivest Digital Wealth is a SEC-regulated investment technology firm providing fixed-income and treasury bill distribution.',
      servicesPurpose:
        'White-label retail fixed-income investment marketplace integrated into Access Bank mobile banking.',
      locationOfIncorporation: 'Local',
      businessUnit: 'Treasury',
      businessStage: 'Established',
    },
  },
  {
    id: 'PRT-008',
    partnerId: 'PRT-008',
    caseId: 'CASE-PRT-008',
    partnerName: 'Sovereign CrossBorder Ltd',
    partnerEmail: 'ops@sovereigncb.co.uk',
    businessUnit: 'Corporate Banking',
    submittedDate: '2026-02-14',
    submittedLabel: 'February 14, 2026',
    status: 'Rejected',
    initiatorDetails: {
      background:
        'Sovereign CrossBorder Ltd is a UK-registered trade finance intermediary seeking bilateral trade settlement collaboration.',
      servicesPurpose:
        'Syndicated trade finance referral and digital letter-of-credit processing.',
      locationOfIncorporation: 'Foreign',
      businessUnit: 'Corporate Banking',
      businessStage: 'Established',
    },
  },
]

function loadSubmissions(): PartnerSubmission[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return [...DEFAULT_PARTNER_SUBMISSIONS]
    const parsed = JSON.parse(raw) as PartnerSubmission[]
    if (!Array.isArray(parsed) || parsed.length === 0) return [...DEFAULT_PARTNER_SUBMISSIONS]
    return parsed.map((submission) => {
      const legacyStatus = String(submission.status)
      const status: PartnerOnboardingStatus =
        legacyStatus === 'Invited' || legacyStatus === 'Resubmission Requested'
          ? 'Form Shared'
          : legacyStatus === 'In Review'
            ? 'Pending'
            : legacyStatus === 'Pending' && !submission.caseId
              ? 'Form Returned'
              : legacyStatus === 'Form Returned' ||
                  legacyStatus === 'Pending' ||
                  legacyStatus === 'Approved' ||
                  legacyStatus === 'Rejected'
                ? legacyStatus
                : 'Form Shared'
      return {
        ...submission,
        status,
        formSharedDate: submission.formSharedDate ?? (status === 'Form Shared' ? submission.submittedDate : undefined),
        formSharedLabel: submission.formSharedLabel ?? (status === 'Form Shared' ? submission.submittedLabel : undefined),
      }
    })
  } catch {
    return [...DEFAULT_PARTNER_SUBMISSIONS]
  }
}

export const partnerSubmissions: PartnerSubmission[] = loadSubmissions()

function persistSubmissions() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(partnerSubmissions))
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function addPartnerSubmission(partnerName: string, partnerEmail: string): PartnerSubmission {
  const nextNumber =
    partnerSubmissions
      .map((s) => Number(/^PRT-(\d+)$/.exec(s.partnerId)?.[1]))
      .filter((n) => !Number.isNaN(n))
      .reduce((max, n) => Math.max(max, n), 0) + 1
  const partnerId = `PRT-${String(nextNumber).padStart(3, '0')}`
  const now = new Date()

  const submission: PartnerSubmission = {
    id: partnerId,
    partnerId,
    partnerName,
    partnerEmail,
    submittedDate: now.toISOString().slice(0, 10),
    submittedLabel: now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    formSharedDate: now.toISOString().slice(0, 10),
    formSharedLabel: now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    status: 'Form Shared',
  }

  partnerSubmissions.unshift(submission)
  persistSubmissions()
  return submission
}

export function markPartnerFormSubmitted(id: string): PartnerSubmission | undefined {
  const submission = partnerSubmissions.find((s) => s.id === id)
  if (!submission) return undefined
  const now = new Date()
  submission.status = 'Form Returned'
  submission.rejectionReason = undefined
  submission.submittedDate = now.toISOString().slice(0, 10)
  submission.submittedLabel = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  persistSubmissions()
  return submission
}

export function rejectPartnerInformationForResubmission(id: string, reason: string) {
  const submission = partnerSubmissions.find((s) => s.id === id)
  if (!submission) return
  const now = new Date()
  submission.status = 'Form Shared'
  submission.rejectionReason = reason.trim()
  submission.formSharedDate = now.toISOString().slice(0, 10)
  submission.formSharedLabel = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  persistSubmissions()
}

export function createPartnerCaseAndSubmit(id: string, details: PartnerInitiatorDetails): string {
  const submission = partnerSubmissions.find((s) => s.id === id)
  const caseId = submission?.caseId ?? `CASE-${id}`
  if (submission) {
    submission.caseId = caseId
    submission.businessUnit = details.businessUnit
    submission.initiatorDetails = details
    submission.status = 'Pending'
    persistSubmissions()
  }
  return caseId
}

export function updatePartnerSubmissionStatus(id: string, status: PartnerOnboardingStatus) {
  const submission = partnerSubmissions.find((s) => s.id === id)
  if (submission) {
    submission.status = status
    persistSubmissions()
  }
}
