import type { OnboardingStatus, OnboardingSubmission, VendorInitiatorDetails } from '../types/onboarding'

const STORAGE_KEY = 'tprm-vendor-onboarding-submissions'

export const sampleVendorInitiatorDetails: VendorInitiatorDetails = {
  background:
    'Premier Solutions International is a licensed enterprise software and risk advisory provider with over 8 years of experience supporting Tier-1 financial institutions across West Africa.',
  servicesPurpose:
    'Provision of enterprise third-party risk automation, regulatory compliance reporting tools, and ongoing technical support services.',
  locationOfIncorporation: 'Local',
  vendorClass: 'Class A',
  businessUnit: 'Operational Risk Management',
  businessStage: 'Established',
}

export const emptyVendorInitiatorDetails: VendorInitiatorDetails = {
  background: '',
  servicesPurpose: '',
  locationOfIncorporation: '',
  vendorClass: '',
  businessUnit: '',
  businessStage: '',
}

export function isVendorInitiatorDetailsComplete(details: VendorInitiatorDetails): boolean {
  return (
    details.background.trim() !== '' &&
    details.servicesPurpose.trim() !== '' &&
    details.locationOfIncorporation !== '' &&
    (details.vendorClass ?? '') !== '' &&
    details.businessUnit.trim() !== '' &&
    details.businessStage !== ''
  )
}

const DEFAULT_SUBMISSIONS: OnboardingSubmission[] = [
  {
    id: 'VND-013',
    vendorId: 'VND-013',
    vendorName: 'Premier Solutions International',
    vendorEmail: 'a.ogunleye@premiersolutions.ng',
    businessUnit: 'Operational Risk Management',
    submittedDate: '2026-03-17',
    submittedLabel: 'March 17, 2026',
    status: 'Form Shared',
  },
  {
    id: 'VND-014',
    vendorId: 'VND-014',
    vendorName: 'Swift Technologies Limited',
    vendorEmail: 'c.nwankwo@swifttech.ng',
    businessUnit: 'Information & Cyber Security Group',
    submittedDate: '2026-03-17',
    submittedLabel: 'March 17, 2026',
    status: 'Form Returned',
    resubmissionStage: 'stage2',
  },
  {
    id: 'VND-015',
    vendorId: 'VND-015',
    caseId: 'CASE-VND-015',
    vendorName: 'Apex Consulting Group',
    vendorEmail: 'i.danjuma@apexconsulting.com.ng',
    businessUnit: 'Compliance',
    submittedDate: '2026-03-17',
    submittedLabel: 'March 17, 2026',
    status: 'Pending',
    initiatorDetails: {
      background:
        'Apex Consulting Group is an accredited audit, regulatory compliance, and governance advisory firm registered in Nigeria.',
      servicesPurpose: 'Independent AML/CFT compliance readiness assessment and regulatory gap remediation advisory.',
      locationOfIncorporation: 'Local',
      vendorClass: 'Class B',
      businessUnit: 'Compliance',
      businessStage: 'Established',
    },
  },
  {
    id: 'VND-016',
    vendorId: 'VND-016',
    caseId: 'CASE-VND-016',
    vendorName: 'BlueSky Services Inc',
    vendorEmail: 'contact@blueskyservices.com',
    businessUnit: 'Retail Banking',
    submittedDate: '2026-03-16',
    submittedLabel: 'March 16, 2026',
    status: 'Pending',
    initiatorDetails: {
      background:
        'BlueSky Services Inc is an international customer experience and omnichannel contact center technology vendor.',
      servicesPurpose: 'Cloud contact center modernization and AI call-routing deployment for Retail Banking.',
      locationOfIncorporation: 'Foreign',
      vendorClass: 'Class A',
      businessUnit: 'Retail Banking',
      businessStage: 'Established',
    },
  },
  {
    id: 'VND-017',
    vendorId: 'VND-017',
    vendorName: 'Dynamic Systems Corp',
    vendorEmail: 'onboarding@dynamicsystems.ng',
    businessUnit: 'Corporate Banking',
    submittedDate: '2026-03-16',
    submittedLabel: 'March 16, 2026',
    status: 'Form Shared',
    resubmissionStage: 'stage2',
  },
  {
    id: 'VND-018',
    vendorId: 'VND-018',
    vendorName: 'Nova Trade Partners',
    vendorEmail: 'compliance@novatrade.ng',
    businessUnit: 'Treasury',
    submittedDate: '2026-03-16',
    submittedLabel: 'March 16, 2026',
    status: 'Form Returned',
    resubmissionStage: 'stage2',
    rejectionReason:
      'Signed Business Continuity Plan and latest Tax Clearance Certificate issuance date are missing. Please update and re-submit.',
  },
  {
    id: 'VND-019',
    vendorId: 'VND-019',
    caseId: 'CASE-VND-019',
    vendorName: 'Keystone Logistics Ltd',
    businessUnit: 'Technology & Digital Banking',
    submittedDate: '2026-03-15',
    submittedLabel: 'March 15, 2026',
    status: 'Pending',
    initiatorDetails: sampleVendorInitiatorDetails,
  },
  {
    id: 'VND-020',
    vendorId: 'VND-020',
    vendorName: 'Anchor Freight Systems',
    vendorEmail: 'info@anchorfreight.ng',
    businessUnit: 'Human Resources',
    submittedDate: '2026-03-15',
    submittedLabel: 'March 15, 2026',
    status: 'Form Shared',
  },
  {
    id: 'VND-021',
    vendorId: 'VND-021',
    vendorName: 'Orbital Data Corp',
    businessUnit: 'Operational Risk Management',
    submittedDate: '2026-03-15',
    submittedLabel: 'March 15, 2026',
    status: 'Form Shared',
  },
  {
    id: 'VND-022',
    vendorId: 'VND-022',
    caseId: 'CASE-VND-022',
    vendorName: 'Beacon Advisory Group',
    businessUnit: 'Information & Cyber Security Group',
    submittedDate: '2026-03-14',
    submittedLabel: 'March 14, 2026',
    status: 'Pending',
    initiatorDetails: sampleVendorInitiatorDetails,
  },
  {
    id: 'VND-023',
    vendorId: 'VND-023',
    vendorName: 'Coastal Payments Ltd',
    businessUnit: 'Compliance',
    submittedDate: '2026-03-14',
    submittedLabel: 'March 14, 2026',
    status: 'Form Shared',
  },
  {
    id: 'VND-024',
    vendorId: 'VND-024',
    caseId: 'CASE-VND-024',
    vendorName: 'Fusion Cloud Services',
    businessUnit: 'Retail Banking',
    submittedDate: '2026-03-14',
    submittedLabel: 'March 14, 2026',
    status: 'Pending',
    initiatorDetails: sampleVendorInitiatorDetails,
  },
  {
    id: 'VND-005',
    vendorId: 'VND-005',
    caseId: 'CASE-VND-005',
    vendorName: 'NorthBridge Capital',
    businessUnit: 'Corporate Banking',
    submittedDate: '2026-02-20',
    submittedLabel: 'February 20, 2026',
    status: 'Approved',
    initiatorDetails: sampleVendorInitiatorDetails,
  },
  {
    id: 'VND-006',
    vendorId: 'VND-006',
    caseId: 'CASE-VND-006',
    vendorName: 'Vertex Cloud Systems',
    businessUnit: 'Treasury',
    submittedDate: '2026-02-18',
    submittedLabel: 'February 18, 2026',
    status: 'Approved',
    initiatorDetails: sampleVendorInitiatorDetails,
  },
  {
    id: 'VND-010',
    vendorId: 'VND-010',
    caseId: 'CASE-VND-010',
    vendorName: 'Summit Payment Systems',
    businessUnit: 'Technology & Digital Banking',
    submittedDate: '2026-02-15',
    submittedLabel: 'February 15, 2026',
    status: 'Approved',
    initiatorDetails: sampleVendorInitiatorDetails,
  },
  {
    id: 'VND-016B',
    vendorId: 'VND-016B',
    caseId: 'CASE-VND-016B',
    vendorName: 'Pinnacle Outsourcing Co',
    businessUnit: 'Human Resources',
    submittedDate: '2026-02-12',
    submittedLabel: 'February 12, 2026',
    status: 'Rejected',
    initiatorDetails: sampleVendorInitiatorDetails,
  },
  {
    id: 'VND-011',
    vendorId: 'VND-011',
    caseId: 'CASE-VND-011',
    vendorName: 'Horizon Data Labs',
    businessUnit: 'Operational Risk Management',
    submittedDate: '2026-02-10',
    submittedLabel: 'February 10, 2026',
    status: 'Approved',
    initiatorDetails: sampleVendorInitiatorDetails,
  },
  {
    id: 'VND-018B',
    vendorId: 'VND-018B',
    caseId: 'CASE-VND-018B',
    vendorName: 'Crestpoint Advisory',
    businessUnit: 'Information & Cyber Security Group',
    submittedDate: '2026-02-08',
    submittedLabel: 'February 8, 2026',
    status: 'Rejected',
    initiatorDetails: sampleVendorInitiatorDetails,
  },
  {
    id: 'VND-013B',
    vendorId: 'VND-013B',
    caseId: 'CASE-VND-013B',
    vendorName: 'Sterling Compliance Partners',
    businessUnit: 'Compliance',
    submittedDate: '2026-02-05',
    submittedLabel: 'February 5, 2026',
    status: 'Approved',
    initiatorDetails: sampleVendorInitiatorDetails,
  },
  {
    id: 'VND-017B',
    vendorId: 'VND-017B',
    caseId: 'CASE-VND-017B',
    vendorName: 'Falcon Security Systems',
    businessUnit: 'Retail Banking',
    submittedDate: '2026-02-01',
    submittedLabel: 'February 1, 2026',
    status: 'Approved',
    initiatorDetails: sampleVendorInitiatorDetails,
  },
]

function loadSubmissions(): OnboardingSubmission[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return [...DEFAULT_SUBMISSIONS]
    const parsed = JSON.parse(raw) as Array<Omit<OnboardingSubmission, 'status'> & { status: string }>
    if (!Array.isArray(parsed) || parsed.length === 0) return [...DEFAULT_SUBMISSIONS]
    const submissions = parsed.map((item) => ({
      ...item,
      status: ({
        Invited: 'Form Shared',
        'Initial Review': 'Form Returned',
        'Awaiting Submission': 'Form Shared',
        'Forms Shared': 'Form Shared',
        'Resubmission Requested': 'Form Returned',
        'In Review': 'Pending',
        Pending: 'Pending',
        Approved: 'Approved',
        Rejected: 'Rejected',
      }[item.status] ?? 'Form Shared') as OnboardingStatus,
    }))
    const returnedSample = DEFAULT_SUBMISSIONS.find((item) => item.vendorName === 'Swift Technologies Limited')
    if (
      returnedSample &&
      !submissions.some(
        (item) => item.vendorName.toLowerCase() === returnedSample.vendorName.toLowerCase() && item.status === 'Form Returned',
      )
    ) {
      const sampleIdInUse = submissions.some((item) => item.id === returnedSample.id)
      submissions.unshift(
        sampleIdInUse
          ? { ...returnedSample, id: `${returnedSample.id}-SAMPLE`, vendorId: `${returnedSample.vendorId}-SAMPLE` }
          : returnedSample,
      )
    }
    return submissions
  } catch {
    return [...DEFAULT_SUBMISSIONS]
  }
}

export const onboardingSubmissions: OnboardingSubmission[] = loadSubmissions()

function persistSubmissions() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(onboardingSubmissions))
  } catch {
    // Ignore storage quota errors
  }
}

export function addOnboardingSubmission(vendorName: string, vendorEmail: string): OnboardingSubmission {
  const nextNumber =
    onboardingSubmissions
      .map((s) => Number(/^VND-(\d+)$/.exec(s.vendorId)?.[1]))
      .filter((n) => !Number.isNaN(n))
      .reduce((max, n) => Math.max(max, n), 0) + 1
  const vendorId = `VND-${String(nextNumber).padStart(3, '0')}`
  const now = new Date()

  const submission: OnboardingSubmission = {
    id: vendorId,
    vendorId,
    vendorName,
    vendorEmail,
    submittedDate: now.toISOString().slice(0, 10),
    submittedLabel: now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    formSharedDate: now.toISOString().slice(0, 10),
    formSharedLabel: now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    status: 'Form Shared',
  }

  onboardingSubmissions.unshift(submission)
  persistSubmissions()
  return submission
}

export function markVendorStage1Submitted(id: string, initialFeedback: string) {
  const submission = onboardingSubmissions.find((s) => s.id === id)
  if (!submission) return
  const now = new Date()
  submission.status = 'Form Returned'
  submission.vendorInitialFeedback = initialFeedback.trim()
  submission.resubmissionStage = undefined
  submission.rejectionReason = undefined
  submission.submittedDate = now.toISOString().slice(0, 10)
  submission.submittedLabel = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  persistSubmissions()
}

export function proceedToStage2VendorForms(id: string) {
  const submission = onboardingSubmissions.find((s) => s.id === id)
  if (!submission) return
  const now = new Date()
  submission.status = 'Form Shared'
  submission.resubmissionStage = 'stage2'
  submission.formSharedDate = now.toISOString().slice(0, 10)
  submission.formSharedLabel = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  persistSubmissions()
}

export function markVendorFullFormSubmitted(id: string) {
  const submission = onboardingSubmissions.find((s) => s.id === id)
  if (!submission) return
  const now = new Date()
  submission.status = 'Form Returned'
  submission.rejectionReason = undefined
  submission.resubmissionStage = 'stage2'
  submission.submittedDate = now.toISOString().slice(0, 10)
  submission.submittedLabel = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  persistSubmissions()
}

export function rejectVendorInformationForResubmission(id: string, reason: string) {
  const submission = onboardingSubmissions.find((s) => s.id === id)
  if (!submission) return
  submission.resubmissionStage = submission.resubmissionStage === 'stage2' ? 'stage2' : 'stage1'
  submission.status = 'Form Returned'
  submission.rejectionReason = reason.trim()
  persistSubmissions()
}

export function createVendorCaseAndSubmit(id: string, details: VendorInitiatorDetails): string {
  const submission = onboardingSubmissions.find((s) => s.id === id)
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

export function updateOnboardingSubmissionStatus(id: string, status: OnboardingStatus) {
  const submission = onboardingSubmissions.find((s) => s.id === id)
  if (submission) {
    submission.status = status
    persistSubmissions()
  }
}
