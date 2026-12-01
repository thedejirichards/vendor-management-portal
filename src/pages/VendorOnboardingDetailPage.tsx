import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, ExternalLink, Send } from 'lucide-react'
import Breadcrumb from '../components/Breadcrumb'
import OnboardingStatusBadge from '../components/OnboardingStatusBadge'
import DocumentCategoryCard from '../components/DocumentCategoryCard'
import DocumentsTab from '../components/DocumentsTab'
import VendorQualificationFormCard from '../components/VendorQualificationFormCard'
import PartnerInitiatorDetailsForm from '../components/PartnerInitiatorDetailsForm'
import RejectInformationModal from '../components/RejectInformationModal'
import AssessmentSummaryTab from '../components/AssessmentSummaryTab'
import ORMAssessmentTab from '../components/ORMAssessmentTab'
import VendorAssessmentTab from '../components/VendorAssessmentTab'
import RiskAssessmentTab from '../components/RiskAssessmentTab'
import MakersAssessmentTab from '../components/MakersAssessmentTab'
import ApprovalChainTab from '../components/ApprovalChainTab'
import WorkflowHistoryTab from '../components/WorkflowHistoryTab'
import ConfirmSubmissionModal from '../components/ConfirmSubmissionModal'
import SubmittedSuccessModal from '../components/SubmittedSuccessModal'
import {
  createVendorCaseAndSubmit,
  emptyVendorInitiatorDetails,
  isVendorInitiatorDetailsComplete,
  onboardingSubmissions,
  proceedToStage2VendorForms,
  rejectVendorInformationForResubmission,
  updateOnboardingSubmissionStatus,
} from '../data/onboardingSubmissions'
import { getVendorDocuments } from '../data/vendorDocuments'
import { updateVendorRiskCategory } from '../data/vendors'
import {
  getVendorQualificationForm,
  isVendorEssentialInformationComplete,
  type VendorEssentialInformation,
} from '../data/vendorQualificationForms'
import { assessmentSummaryFields } from '../data/assessmentSummaryFields'
import {
  calculateTotalAssessmentScore,
  getICSGBand,
  riskAssessmentParameters,
  testScoreScenarios,
} from '../data/riskAssessmentParameters'
import {
  areORMAssessmentCriteriaComplete,
  calculateORMAssessmentScore,
  createEmptyORMAssessmentCriteria,
  createSampleORMAssessmentCriteria,
  updateORMAssessmentCriterion,
} from '../data/ormAssessmentCriteria'
import {
  getLatestAssessmentContribution,
  getReviewData,
  saveAssessmentContribution,
  saveReviewData,
  saveUnitRiskRating,
  type AssessmentUnit,
} from '../data/reviewData'
import { saveCaseCompletion } from '../data/caseCompletions'
import { getWorkflowHistory, appendWorkflowHistoryEntry } from '../data/workflowHistory'
import { onboardingWorkflowStages } from '../data/workflowStages'
import { onboardingReportRecipients, groupEmailRecipient } from '../data/reportRecipients'
import {
  areOperationalRiskEntriesComplete,
  emptyOperationalRiskEntry,
  normalizeOperationalRiskEntries,
  sampleOperationalRiskEntry,
} from '../data/operationalRisk'
import { groupHeadApprovals, type ApprovalChainComment } from '../data/approvalChain'
import { useCurrentUser } from '../context/useCurrentUser'
import type {
  AssessmentSummaryValues,
  OperationalRiskEntry,
  ORMAssessmentCriteriaValues,
  ORMAssessmentCriterionValue,
  RatingKey,
  RiskAssessmentRatings,
} from '../types/assessment'
import type { VendorInitiatorDetails } from '../types/onboarding'

type ReviewTab = 'documents' | 'summary' | 'assessment' | 'riskAssessment' | 'workflowHistory'
type ReviewAction = 'submit' | 'approve' | 'reject' | 'shareForms'
type GroupHeadTab = 'makersAssessment' | 'documents' | 'riskAssessment' | 'approvalChain' | 'workflowHistory'
type InitiatorTab = 'documents' | 'workflowHistory'

const groupHeadTabs: { key: GroupHeadTab; label: string }[] = [
  { key: 'makersAssessment', label: "Maker's Assessment" },
  { key: 'documents', label: 'Documents' },
  { key: 'riskAssessment', label: 'Risk Assessment' },
  { key: 'approvalChain', label: 'Approval Chain' },
  { key: 'workflowHistory', label: 'Workflow History' },
]

const initiatorTabs: { key: InitiatorTab; label: string }[] = [
  { key: 'documents', label: 'Documents' },
  { key: 'workflowHistory', label: 'Workflow History' },
]

const actionCopy: Record<
  ReviewAction,
  { title: string; message: string; confirmLabel: string; confirmClassName: string; successTitle: string; successMessage: string }
> = {
  submit: {
    title: 'Confirm Submission',
    message: 'Are you sure you want to submit?',
    confirmLabel: 'Yes',
    confirmClassName: 'bg-brand-600 text-white hover:bg-brand-700',
    successTitle: 'Submitted Successfully',
    successMessage: 'The request has been submitted.',
  },
  shareForms: {
    title: 'Proceed to Next Stage',
    message: 'Are you sure the initial vendor feedback is satisfactory and you want to share the full onboarding forms with the vendor?',
    confirmLabel: 'Share Forms',
    confirmClassName: 'bg-brand-600 text-white hover:bg-brand-700',
    successTitle: 'Onboarding Forms Shared',
    successMessage: 'The full onboarding forms have been shared with the vendor for completion.',
  },
  approve: {
    title: 'Confirm Approval',
    message: 'Are you sure you want to approve this vendor assessment?',
    confirmLabel: 'Approve',
    confirmClassName: 'bg-brand-600 text-white hover:bg-brand-700',
    successTitle: 'Approved',
    successMessage: 'The vendor assessment has been approved.',
  },
  reject: {
    title: 'Confirm Rejection',
    message: 'Are you sure you want to reject this vendor assessment?',
    confirmLabel: 'Reject',
    confirmClassName: 'border border-brand-600 bg-white text-brand-600 hover:bg-brand-50',
    successTitle: 'Rejected',
    successMessage: 'The vendor assessment has been rejected.',
  },
}

function sampleSummaryValues(): AssessmentSummaryValues {
  return Object.fromEntries(assessmentSummaryFields.map((field) => [field.key, field.sampleValue]))
}

function sampleRatings(): RiskAssessmentRatings {
  return testScoreScenarios.find((scenario) => scenario.key === 'mediumRisk')?.ratings ?? {}
}

export default function VendorOnboardingDetailPage() {
  const { id } = useParams()
  const { currentUser } = useCurrentUser()
  // Remount the review whenever the submission or the acting user changes, so
  // loaded/sample review data and the selected tab always start fresh for
  // that combination.
  return <SubmissionReview key={`${id ?? 'none'}-${currentUser.id}`} />
}

function SubmissionReview() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentUser } = useCurrentUser()
  const submission = onboardingSubmissions.find((s) => s.id === id)

  const stored = id ? getReviewData(id) : undefined
  const workflowEntries = id ? getWorkflowHistory(id) : []
  const isCheckerOrGroupHead = currentUser.isChecker || currentUser.isGroupHead
  const assessmentUnit: AssessmentUnit = currentUser.reviewStream === 'orm' ? 'orm' : 'icsg'
  const assessmentRole = currentUser.isChecker ? 'checker' : 'maker'
  const assessmentContributionKey = `${assessmentUnit}-${assessmentRole}`
  const savedAssessmentContribution = getLatestAssessmentContribution(
    stored?.reviewContributions,
    assessmentContributionKey,
  )
  const savedMakerContribution = getLatestAssessmentContribution(
    stored?.reviewContributions,
    `${assessmentUnit}-maker`,
  )
  const savedGroupHeadContribution = currentUser.isGroupHead
    ? getLatestAssessmentContribution(stored?.reviewContributions, currentUser.id)
    : undefined

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [rejectInfoOpen, setRejectInfoOpen] = useState(false)
  const [successOpen, setSuccessOpen] = useState(false)
  const [successOverride, setSuccessOverride] = useState<{ title: string; message: string } | null>(null)
  const [action, setAction] = useState<ReviewAction>('submit')
  const [tab, setTab] = useState<ReviewTab>('documents')
  const [initiatorTab, setInitiatorTab] = useState<InitiatorTab>('documents')
  const [groupHeadTab, setGroupHeadTab] = useState<GroupHeadTab>('makersAssessment')
  const [assessmentComment, setAssessmentComment] = useState(
    () => savedAssessmentContribution?.comment ?? savedGroupHeadContribution?.comment ?? '',
  )
  const [complianceRiskRating, setComplianceRiskRating] = useState<number | null>(
    () => stored?.unitRatings?.compliance ?? null,
  )
  const [initiatorDetails, setInitiatorDetails] = useState<VendorInitiatorDetails>(
    () =>
      submission?.status === 'Form Returned'
        ? emptyVendorInitiatorDetails
        : stored?.vendorInitiatorDetails ?? submission?.initiatorDetails ?? emptyVendorInitiatorDetails,
  )
  const [summaryValues, setSummaryValues] = useState<AssessmentSummaryValues>(
    () =>
      savedAssessmentContribution?.summaryValues ??
      savedMakerContribution?.summaryValues ??
      stored?.summaryValues ??
      (isCheckerOrGroupHead ? sampleSummaryValues() : {}),
  )
  const [ratings, setRatings] = useState<RiskAssessmentRatings>(
    () =>
      savedAssessmentContribution?.ratings ??
      savedMakerContribution?.ratings ??
      (currentUser.isReviewer ? (isCheckerOrGroupHead ? sampleRatings() : {}) : stored?.ratings ?? {}),
  )
  const [ormAssessmentCriteriaValues, setOrmAssessmentCriteriaValues] = useState<ORMAssessmentCriteriaValues>(
    () =>
      savedAssessmentContribution?.ormAssessmentCriteria ??
      savedMakerContribution?.ormAssessmentCriteria ??
      stored?.ormAssessmentCriteria ??
      createEmptyORMAssessmentCriteria(),
  )
  const [operationalRisks, setOperationalRisks] = useState<OperationalRiskEntry[]>(() => {
    const savedRisks = normalizeOperationalRiskEntries(
      savedAssessmentContribution?.operationalRisks ??
        savedMakerContribution?.operationalRisks ??
        stored?.operationalRisks,
      stored?.operationalRisk,
    )
    return savedRisks.length > 0
      ? savedRisks
      : [{ ...(isCheckerOrGroupHead ? sampleOperationalRiskEntry : emptyOperationalRiskEntry) }]
  })

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [tab, groupHeadTab])

  if (!submission) {
    return (
      <div>
        <Breadcrumb items={[{ label: 'Vendor Onboarding', to: '/vendor-onboarding' }, 'View']} />
        <h1 className="mt-3 text-3xl font-bold text-slate-900">Submission not found</h1>
      </div>
    )
  }

  const documentCategories = getVendorDocuments(submission.vendorName, submission.vendorId).filter(
    (category) => category.title !== 'SLA Document',
  )
  const documentCount = documentCategories.reduce((sum, category) => sum + category.files.length, 0)
  const submittedQualificationForm = getVendorQualificationForm(submission)
  const hasFullVendorSubmission =
    submission.status === 'Form Returned' && submission.resubmissionStage === 'stage2'
  const essentialInformationForView: VendorEssentialInformation = {
    organizationDetails: submittedQualificationForm.organizationDetails,
    financialHealth: submittedQualificationForm.financialHealth,
    operationalCapacity: submittedQualificationForm.operationalCapacity,
    complianceGovernance: submittedQualificationForm.complianceGovernance,
    reputationalFitness: submittedQualificationForm.reputationalFitness,
  }
  const qualificationForm = submittedQualificationForm

  // Any group head rejecting halts the process; only the Integrated Reviewer's
  // approval (the top of the escalation chain, see [[approval_chain_flow]]) completes it.
  const isFinalApprover = currentUser.id === 'integrated-reviewer'
  const isCaseCompletingAction =
    currentUser.isGroupHead && ((action === 'approve' && isFinalApprover) || action === 'reject')
  const reportRecipients = isCaseCompletingAction
    ? [...onboardingReportRecipients(), groupEmailRecipient(initiatorDetails.businessUnit || submission.businessUnit)]
    : []

  function handleRatingChange(parameterKey: string, rating: RatingKey) {
    const nextRatings = { ...ratings, [parameterKey]: rating }
    setRatings(nextRatings)
    if (id && currentUser.isReviewer && assessmentUnit === 'icsg') {
      const complete = riskAssessmentParameters.every((parameter) => nextRatings[parameter.key])
      saveUnitRiskRating(id, 'icsg', complete ? calculateTotalAssessmentScore(nextRatings) : null)
    }
  }

  function handleApplyRatings(nextScenarioRatings: Record<string, RatingKey>) {
    const nextRatings = { ...ratings, ...nextScenarioRatings }
    setRatings(nextRatings)
    if (id && currentUser.isReviewer && assessmentUnit === 'icsg') {
      const complete = riskAssessmentParameters.every((parameter) => nextRatings[parameter.key])
      saveUnitRiskRating(id, 'icsg', complete ? calculateTotalAssessmentScore(nextRatings) : null)
    }
  }

  function handleORMCriterionChange(
    criterionKey: string,
    field: keyof ORMAssessmentCriterionValue,
    value: string | RatingKey | null,
  ) {
    const nextValues = updateORMAssessmentCriterion(ormAssessmentCriteriaValues, criterionKey, field, value)
    setOrmAssessmentCriteriaValues(nextValues)
    if (id && currentUser.isReviewer) {
      saveReviewData(id, { ormAssessmentCriteria: nextValues })
      saveUnitRiskRating(
        id,
        'orm',
        areORMAssessmentCriteriaComplete(nextValues) ? calculateORMAssessmentScore(nextValues) : null,
      )
    }
  }

  function handleFillORMTestData() {
    const nextValues = createSampleORMAssessmentCriteria()
    setOrmAssessmentCriteriaValues(nextValues)
    if (id && currentUser.isReviewer) {
      saveReviewData(id, { ormAssessmentCriteria: nextValues })
      saveUnitRiskRating(id, 'orm', calculateORMAssessmentScore(nextValues))
    }
  }

  function handleComplianceRatingChange(rating: number | null) {
    if (rating !== null && (!Number.isFinite(rating) || rating < 0 || rating > 100)) return
    setComplianceRiskRating(rating)
    if (id) saveUnitRiskRating(id, 'compliance', rating)
  }

  // Maps the acting user to their stage in onboardingWorkflowStages.
  function currentWorkflowStageKey(): string {
    if (!currentUser.isReviewer && !currentUser.isGroupHead) return 'initiated'
    if (currentUser.isGroupHead) return currentUser.id
    return currentUser.reviewStream === 'orm' ? 'orm' : 'icsgCompliance'
  }

  function handleConfirm() {
    setConfirmOpen(false)
    setSuccessOverride(null)

    if (currentUser.role === 'Initiator - Procurement' && action === 'shareForms' && id) {
      proceedToStage2VendorForms(id)
      appendWorkflowHistoryEntry(id, {
        stageKey: 'initiated-stage1',
        decision: 'approved',
        actorName: currentUser.name,
        actorRole: currentUser.role,
        timestampLabel: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        comment: 'Initial vendor feedback approved; full onboarding forms shared with vendor.',
      })
      setSuccessOpen(true)
      return
    }

    if (currentUser.role === 'Initiator - Procurement' && action === 'submit' && id) {
      const createdCaseId = createVendorCaseAndSubmit(id, initiatorDetails)
      saveReviewData(id, {
        summaryValues,
        ratings,
        operationalRisks,
        vendorInitiatorDetails: initiatorDetails,
      })
      appendWorkflowHistoryEntry(id, {
        stageKey: 'initiated',
        decision: 'submitted',
        actorName: currentUser.name,
        actorRole: currentUser.role,
        timestampLabel: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        comment: `Case ${createdCaseId} created for ${initiatorDetails.businessUnit} (${initiatorDetails.vendorClass} · ${initiatorDetails.locationOfIncorporation} · ${initiatorDetails.businessStage}).`,
      })
      setSuccessOverride({
        title: `Case ${createdCaseId} Created`,
        message: `Vendor information has been verified and Case ${createdCaseId} has been routed to ORM, ICSG, and Compliance reviewers for assessment.`,
      })
      setSuccessOpen(true)
      return
    }

    if (action === 'submit' && id) {
      saveReviewData(id, {
        summaryValues,
        ...(assessmentUnit === 'orm' ? { ormAssessmentCriteria: ormAssessmentCriteriaValues } : { ratings }),
        operationalRisks,
        vendorInitiatorDetails: initiatorDetails,
      })
    }
    if (id && (action === 'submit' || action === 'approve' || action === 'reject')) {
      const timestampLabel = new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
      if (currentUser.isReviewer) {
        const completeRating =
          assessmentUnit === 'orm'
            ? areORMAssessmentCriteriaComplete(ormAssessmentCriteriaValues)
            : riskAssessmentParameters.every((parameter) => ratings[parameter.key])
        saveAssessmentContribution(id, {
          key: assessmentContributionKey,
          team: assessmentUnit === 'orm' ? 'ORM' : 'ICSG',
          role: currentUser.isChecker ? 'Checker' : 'Maker',
          actorName: currentUser.name,
          actorRole: currentUser.role,
          decision: action === 'submit' ? 'Submitted' : action === 'approve' ? 'Approved' : 'Rejected',
          timestampLabel,
          summaryValues,
          ...(assessmentUnit === 'orm'
            ? { ormAssessmentCriteria: ormAssessmentCriteriaValues }
            : { ratings }),
          assessmentUnit,
          unitRating: completeRating
            ? assessmentUnit === 'orm'
              ? calculateORMAssessmentScore(ormAssessmentCriteriaValues)
              : calculateTotalAssessmentScore(ratings)
            : undefined,
          operationalRisks: assessmentUnit === 'orm' ? operationalRisks : undefined,
          comment: assessmentComment,
        })
        if (
          submission &&
          assessmentUnit === 'icsg' &&
          currentUser.isChecker &&
          action === 'approve' &&
          completeRating
        ) {
          updateVendorRiskCategory(submission.vendorId, getICSGBand(calculateTotalAssessmentScore(ratings)).label)
        }
      } else if (currentUser.isGroupHead) {
        const team =
          currentUser.id === 'group-head-orm'
            ? 'ORM'
            : currentUser.id === 'group-head-icsg'
              ? 'ICSG'
              : currentUser.id === 'group-head-compliance'
                ? 'Compliance'
                : 'Integrated Review'
        saveAssessmentContribution(id, {
          key: currentUser.id,
          team,
          role: currentUser.role,
          actorName: currentUser.name,
          actorRole: currentUser.role,
          decision: action === 'approve' ? 'Approved' : 'Rejected',
          timestampLabel,
          ...(currentUser.id === 'group-head-compliance'
            ? { assessmentUnit: 'compliance' as const, unitRating: complianceRiskRating ?? undefined }
            : {}),
          comment: assessmentComment,
        })
      }
    }
    if (id) {
      appendWorkflowHistoryEntry(id, {
        stageKey: currentWorkflowStageKey(),
        decision: action === 'submit' ? 'submitted' : action === 'approve' ? 'approved' : 'rejected',
        actorName: currentUser.name,
        actorRole: currentUser.role,
        timestampLabel: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        comment: action === 'submit' ? assessmentComment || undefined : assessmentComment,
      })
    }
    if (isCaseCompletingAction && id) {
      updateOnboardingSubmissionStatus(id, action === 'approve' ? 'Approved' : 'Rejected')
      saveCaseCompletion(id, {
        decision: action === 'approve' ? 'approved' : 'rejected',
        decidedByName: currentUser.name,
        decidedByRole: currentUser.role,
        decidedAtLabel: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        comment: assessmentComment,
      })
    }
    setSuccessOpen(true)
  }

  function handleRejectInsufficientInfo(reason: string) {
    if (!id) return
    setRejectInfoOpen(false)
    rejectVendorInformationForResubmission(id, reason)
    appendWorkflowHistoryEntry(id, {
      stageKey: 'initiated',
      decision: 'rejected',
      actorName: currentUser.name,
      actorRole: currentUser.role,
      timestampLabel: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      comment: `Insufficient information — sent back to vendor for re-submission: ${reason}`,
    })
    setSuccessOverride({
      title: 'Returned for Re-submission',
      message: `${submission?.vendorName} has been notified to update their information and re-submit.`,
    })
    setSuccessOpen(true)
  }

  function handleCloseSuccess() {
    setSuccessOpen(false)
    navigate('/vendor-onboarding')
  }

  function startAction(next: ReviewAction) {
    setAction(next)
    setConfirmOpen(true)
  }

  if (currentUser.role === 'Initiator - Procurement') {
    const canSubmitInitiatorForm =
      submission.status === 'Form Returned' &&
      submission.resubmissionStage === 'stage2' &&
      !submission.rejectionReason &&
      isVendorInitiatorDetailsComplete(initiatorDetails) &&
      isVendorEssentialInformationComplete(essentialInformationForView)
    const isFullVendorFormReturned =
      submission.status === 'Form Returned' &&
      submission.resubmissionStage === 'stage2' &&
      !submission.rejectionReason
    const initiatorReadOnly = submission.status !== 'Form Returned' || !isFullVendorFormReturned

    if (submission.status === 'Form Shared') {
      return (
        <div>
          <Breadcrumb items={[{ label: 'Vendor Onboarding', to: '/vendor-onboarding' }, 'View']} />

          <div className="mt-3 flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">{submission.vendorName}</h1>
              <p className="mt-1 text-slate-500">Vendor ID: {submission.vendorId}</p>
            </div>
            <OnboardingStatusBadge status={submission.status} />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:grid-cols-3">
            <div>
              <p className="text-sm font-medium text-slate-500">Name of Vendor</p>
              <p className="mt-1.5 font-semibold text-slate-900">{submission.vendorName}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Email Address</p>
              <p className="mt-1.5 font-semibold text-slate-900">{submission.vendorEmail ?? '—'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Date Form was Shared</p>
              <p className="mt-1.5 font-semibold text-slate-900">
                {submission.formSharedLabel ?? submission.submittedLabel}
              </p>
            </div>
          </div>
        </div>
      )
    }

    return (
      <div>
        <Breadcrumb items={[{ label: 'Vendor Onboarding', to: '/vendor-onboarding' }, 'View']} />

        <div className="mt-3 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{submission.vendorName}</h1>
            <p className="mt-1 text-slate-500">
              Vendor ID: {submission.vendorId}
              {submission.caseId && (
                <>
                  <span className="mx-1.5">&middot;</span>
                  Case ID: {submission.caseId}
                </>
              )}
              <span className="mx-1.5">&middot;</span>
              Submitted: {submission.submittedLabel}
            </p>
          </div>
          <OnboardingStatusBadge status={submission.status} />
        </div>

        <div className="mt-5 flex gap-6 border-b border-slate-200">
          {initiatorTabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setInitiatorTab(t.key)}
              className={`-mb-px border-b-2 pb-3 text-sm font-semibold ${
                initiatorTab === t.key ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {initiatorTab === 'documents' && (
          <>
            {submission.status === 'Form Returned' && !submission.rejectionReason && submission.resubmissionStage !== 'stage2' && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-4 text-sm text-indigo-800">
                <div className="flex items-center gap-3">
                  <Send className="h-5 w-5 shrink-0 text-indigo-600" />
                  <div>
                    <p>
                      <strong>Stage 1 Feedback Received:</strong> Review the vendor&apos;s initial response below and
                      proceed to share the full onboarding forms.
                    </p>
                    {submission.vendorInitialFeedback && (
                      <p className="mt-1 whitespace-pre-wrap">{submission.vendorInitialFeedback}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {submission.status === 'Form Returned' && submission.rejectionReason && (
              <div className="mt-4 flex flex-wrap items-start justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                  <div>
                    <p className="font-semibold">Information Rejected — Awaiting Vendor Re-submission</p>
                    {submission.rejectionReason && <p className="mt-1">{submission.rejectionReason}</p>}
                  </div>
                </div>
                <Link
                  to={`/vendor-onboarding/${submission.id}/vendor-form`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Vendor Re-submission Form
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}

            {(hasFullVendorSubmission ||
              submission.status === 'Pending' ||
              submission.status === 'Approved' ||
              submission.status === 'Rejected') && (
              <VendorQualificationFormCard form={qualificationForm} />
            )}

            {(hasFullVendorSubmission ||
              submission.status === 'Pending' ||
              submission.status === 'Approved' ||
              submission.status === 'Rejected') && (
              <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-6 py-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Additional Documents</h2>
                    <p className="mt-0.5 text-sm text-slate-500">
                      Uploaded compliance, legal, financial, and operational documentation ({documentCount} files)
                    </p>
                  </div>
                </div>
                <div className="divide-y divide-slate-200 px-6">
                  {documentCategories.map((category) => (
                    <DocumentCategoryCard
                      key={category.title}
                      category={category}
                      vendorId={submission.vendorId}
                      canEditExpiry={currentUser.isReviewer || currentUser.isGroupHead}
                    />
                  ))}
                </div>
              </div>
            )}

            {(hasFullVendorSubmission ||
              submission.status === 'Pending' ||
              submission.status === 'Approved' ||
              submission.status === 'Rejected') && (
              <PartnerInitiatorDetailsForm
                value={initiatorDetails}
                onChange={setInitiatorDetails}
                readOnly={initiatorReadOnly}
                entityType="vendor"
              />
            )}

            {submission.status === 'Form Returned' && !submission.rejectionReason && submission.resubmissionStage !== 'stage2' && (
              <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setRejectInfoOpen(true)}
                  className="rounded-lg border border-red-600 bg-white px-6 py-3 font-semibold text-red-600 hover:bg-red-50"
                >
                  Reject (Insufficient Info)
                </button>
                <button
                  type="button"
                  onClick={() => startAction('shareForms')}
                  className="rounded-lg bg-brand-600 px-8 py-3 font-semibold text-white hover:bg-brand-700"
                >
                  Approve &amp; Share Onboarding Forms
                </button>
              </div>
            )}

            {submission.status === 'Form Returned' && submission.resubmissionStage === 'stage2' && (
              <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setRejectInfoOpen(true)}
                  className="rounded-lg border border-red-600 bg-white px-6 py-3 font-semibold text-red-600 hover:bg-red-50"
                >
                  Reject (Insufficient Info)
                </button>
                <button
                  type="button"
                  disabled={!canSubmitInitiatorForm}
                  onClick={() => startAction('submit')}
                  className="rounded-lg bg-brand-600 px-8 py-3 font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                >
                  Submit &amp; Create Case
                </button>
              </div>
            )}
          </>
        )}

        {initiatorTab === 'workflowHistory' && (
          <WorkflowHistoryTab stages={onboardingWorkflowStages} entries={workflowEntries} />
        )}

        <RejectInformationModal
          open={rejectInfoOpen}
          partnerName={submission.vendorName}
          entityLabel="vendor"
          onCancel={() => setRejectInfoOpen(false)}
          onConfirm={handleRejectInsufficientInfo}
        />
        <ConfirmSubmissionModal
          open={confirmOpen}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={handleConfirm}
          title={
            action === 'submit'
              ? 'Create Case & Submit for Assessment'
              : actionCopy[action].title
          }
          message={
            action === 'submit'
              ? 'Are you sure the vendor information is satisfactory and you want to create a case for ORM, ICSG, and Compliance review?'
              : actionCopy[action].message
          }
          confirmLabel={actionCopy[action].confirmLabel}
          confirmClassName={actionCopy[action].confirmClassName}
        />
        <SubmittedSuccessModal
          open={successOpen}
          onClose={handleCloseSuccess}
          title={successOverride?.title ?? actionCopy[action].successTitle}
          message={successOverride?.message ?? actionCopy[action].successMessage}
        />
      </div>
    )
  }

  if (!currentUser.isReviewer && !currentUser.isGroupHead) {
    return (
      <div>
        <Breadcrumb items={[{ label: 'Vendor Onboarding', to: '/vendor-onboarding' }, 'View']} />
        <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
          Vendor onboarding actions are available to Procurement users only.
        </p>
      </div>
    )
  }

  if (currentUser.isGroupHead) {
    const priorGroupHeadComments: ApprovalChainComment[] =
      currentUser.id === 'group-head-orm'
        ? [groupHeadApprovals.icsg]
        : currentUser.id === 'group-head-compliance'
          ? [groupHeadApprovals.icsg, groupHeadApprovals.orm]
          : currentUser.id === 'integrated-reviewer'
            ? [groupHeadApprovals.icsg, groupHeadApprovals.orm, groupHeadApprovals.compliance]
            : []

    return (
      <div>
        <Breadcrumb items={[{ label: 'Vendor Onboarding', to: '/vendor-onboarding' }, 'Group Head Review']} />

        <div className="mt-3 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{submission.vendorName}</h1>
            <p className="mt-1 text-slate-500">
              Vendor ID: {submission.vendorId}
              <span className="mx-1.5">&middot;</span>
              Submitted: {submission.submittedLabel}
              <span className="mx-1.5">&middot;</span>
              {documentCount} Documents
            </p>
          </div>
          <OnboardingStatusBadge status={submission.status} />
        </div>

        <div className="mt-5 flex gap-6 border-b border-slate-200">
          {groupHeadTabs.map((t) =>
            t.key === 'workflowHistory' ? (
              <button
                key={t.key}
                type="button"
                onClick={() => setGroupHeadTab(t.key)}
                className={`-mb-px border-b-2 pb-3 text-sm font-semibold ${
                  groupHeadTab === t.key ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                {t.label}
              </button>
            ) : (
              <span
                key={t.key}
                className={`-mb-px cursor-default border-b-2 pb-3 text-sm font-semibold ${
                  groupHeadTab === t.key ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-400'
                }`}
              >
                {t.label}
              </span>
            ),
          )}
        </div>

        {groupHeadTab === 'makersAssessment' && (
          assessmentUnit === 'orm' ? (
            <ORMAssessmentTab
              values={savedMakerContribution?.ormAssessmentCriteria ?? createEmptyORMAssessmentCriteria()}
              readOnly
              onNext={() => setGroupHeadTab('documents')}
            />
          ) : (
            <MakersAssessmentTab
              summaryValues={summaryValues}
              ratings={ratings}
              submittedLabel={submission.submittedLabel}
              onNext={() => setGroupHeadTab('documents')}
              riskBandForScore={getICSGBand}
              comment={savedMakerContribution?.comment}
            />
          )
        )}

        {groupHeadTab === 'documents' && (
          <>
            <PartnerInitiatorDetailsForm value={initiatorDetails} entityType="vendor" readOnly />
            <VendorQualificationFormCard form={qualificationForm} />
            <DocumentsTab
              categories={documentCategories}
              vendorId={submission.vendorId}
              canEditExpiry={currentUser.isReviewer || currentUser.isGroupHead}
              onBack={() => setGroupHeadTab('makersAssessment')}
              onNext={() => setGroupHeadTab('riskAssessment')}
            />
          </>
        )}

        {groupHeadTab === 'riskAssessment' && (
          <RiskAssessmentTab
            value={operationalRisks}
            onChange={setOperationalRisks}
            onBack={() => setGroupHeadTab('documents')}
            readOnly
            title="ORM Risk Assessment"
            subtitle="Risk assessment completed by Operational Risk reviewer"
            isFinalTab={false}
            onNext={() => setGroupHeadTab('approvalChain')}
          />
        )}

        {groupHeadTab === 'approvalChain' && (
          <ApprovalChainTab
            onBack={() => setGroupHeadTab('riskAssessment')}
            comment={assessmentComment}
            onCommentChange={setAssessmentComment}
            onApprove={() => startAction('approve')}
            onReject={() => startAction('reject')}
            groupHeadComments={priorGroupHeadComments}
            complianceRating={complianceRiskRating}
            onComplianceRatingChange={
              currentUser.id === 'group-head-compliance' ? handleComplianceRatingChange : undefined
            }
            approveDisabled={currentUser.id === 'group-head-compliance' && complianceRiskRating === null}
          />
        )}

        {groupHeadTab === 'workflowHistory' && (
          <WorkflowHistoryTab stages={onboardingWorkflowStages} entries={workflowEntries} />
        )}

        <ConfirmSubmissionModal
          open={confirmOpen}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={handleConfirm}
          title={actionCopy[action].title}
          message={actionCopy[action].message}
          confirmLabel={actionCopy[action].confirmLabel}
          confirmClassName={actionCopy[action].confirmClassName}
        />
        <SubmittedSuccessModal
          open={successOpen}
          onClose={handleCloseSuccess}
          title={actionCopy[action].successTitle}
          message={actionCopy[action].successMessage}
          sharedWithEmails={isCaseCompletingAction ? reportRecipients.map((r) => r.email) : undefined}
          onViewReport={isCaseCompletingAction ? () => navigate(`/vendor-onboarding/${id}/report`) : undefined}
        />
      </div>
    )
  }

  const isChecker = currentUser.isChecker
  const isOrm = currentUser.reviewStream === 'orm'
  const summaryComplete = assessmentSummaryFields.every((field) => (summaryValues[field.key] ?? '').trim() !== '')
  const assessmentComplete = isOrm
    ? areORMAssessmentCriteriaComplete(ormAssessmentCriteriaValues)
    : riskAssessmentParameters.every((param) => ratings[param.key])
  const operationalRiskComplete = !isOrm || areOperationalRiskEntriesComplete(operationalRisks)
  const submitDisabled = !summaryComplete || !assessmentComplete || !operationalRiskComplete

  const tabs: { key: ReviewTab; label: string }[] = [
    { key: 'documents', label: 'View Documents' },
    { key: 'summary', label: 'Assessment Summary' },
    { key: 'assessment', label: isOrm ? 'ORM Assessment' : 'Vendor Assessment' },
    ...(isOrm ? [{ key: 'riskAssessment' as ReviewTab, label: 'Risk Assessment' }] : []),
    { key: 'workflowHistory', label: 'Workflow History' },
  ]

  return (
    <div>
      <Breadcrumb items={[{ label: 'Vendor Onboarding', to: '/vendor-onboarding' }, 'Review']} />

      <div className="mt-3 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{submission.vendorName}</h1>
          <p className="mt-1 text-slate-500">
            Vendor ID: {submission.vendorId}
            <span className="mx-1.5">&middot;</span>
            Submitted: {submission.submittedLabel}
            <span className="mx-1.5">&middot;</span>
            {documentCount} Documents
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/vendor-onboarding')}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Back
          </button>
          <OnboardingStatusBadge status={submission.status} />
        </div>
      </div>

      <div className="mt-5 flex gap-6 border-b border-slate-200">
        {tabs.map((t) =>
          t.key === 'workflowHistory' ? (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`-mb-px border-b-2 pb-3 text-sm font-semibold ${
                tab === t.key ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              {t.label}
            </button>
          ) : (
            <span
              key={t.key}
              className={`-mb-px cursor-default border-b-2 pb-3 text-sm font-semibold ${
                tab === t.key ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-400'
              }`}
            >
              {t.label}
            </span>
          ),
        )}
      </div>

      {tab === 'documents' && (
        <>
          <PartnerInitiatorDetailsForm value={initiatorDetails} entityType="vendor" readOnly />
          <VendorQualificationFormCard form={qualificationForm} />
          <DocumentsTab
            categories={documentCategories}
            vendorId={submission.vendorId}
            canEditExpiry={currentUser.isReviewer || currentUser.isGroupHead}
            onNext={() => setTab('summary')}
          />
        </>
      )}

      {tab === 'summary' && (
        <AssessmentSummaryTab
          values={summaryValues}
          onChange={(key, value) => setSummaryValues((prev) => ({ ...prev, [key]: value }))}
          onBack={() => setTab('documents')}
          onNext={() => setTab('assessment')}
          readOnly={isChecker}
        />
      )}

      {tab === 'assessment' && (
        isOrm ? (
          <ORMAssessmentTab
            values={ormAssessmentCriteriaValues}
            onChange={handleORMCriterionChange}
            onFillTestData={handleFillORMTestData}
            onBack={() => setTab('summary')}
            onNext={() => setTab('riskAssessment')}
            readOnly={isChecker}
          />
        ) : (
          <VendorAssessmentTab
            ratings={ratings}
            onRate={handleRatingChange}
            onApplyRatings={handleApplyRatings}
            onBack={() => setTab('summary')}
            readOnly={isChecker}
            isFinalTab
            onSubmit={() => startAction('submit')}
            submitDisabled={submitDisabled}
            approveDisabled={submitDisabled}
            riskBandForScore={getICSGBand}
            onApprove={() => startAction('approve')}
            onReject={() => startAction('reject')}
            comment={assessmentComment}
            onCommentChange={setAssessmentComment}
          />
        )
      )}

      {tab === 'riskAssessment' && (
        <RiskAssessmentTab
          value={operationalRisks}
          onChange={setOperationalRisks}
          onBack={() => setTab('assessment')}
          readOnly={isChecker}
          onSubmit={() => startAction('submit')}
          submitDisabled={submitDisabled}
          approveDisabled={submitDisabled}
          onApprove={() => startAction('approve')}
          onReject={() => startAction('reject')}
          comment={assessmentComment}
          onCommentChange={setAssessmentComment}
        />
      )}

      {tab === 'workflowHistory' && (
        <WorkflowHistoryTab stages={onboardingWorkflowStages} entries={workflowEntries} />
      )}

      <ConfirmSubmissionModal
        open={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirm}
        title={actionCopy[action].title}
        message={actionCopy[action].message}
        confirmLabel={actionCopy[action].confirmLabel}
        confirmClassName={actionCopy[action].confirmClassName}
      />
      <SubmittedSuccessModal
        open={successOpen}
        onClose={handleCloseSuccess}
        title={actionCopy[action].successTitle}
        message={actionCopy[action].successMessage}
      />
    </div>
  )
}
