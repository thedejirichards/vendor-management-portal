import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, ExternalLink } from 'lucide-react'
import Breadcrumb from '../components/Breadcrumb'
import PartnerStatusBadge from '../components/PartnerStatusBadge'
import DocumentCategoryCard from '../components/DocumentCategoryCard'
import DocumentsTab from '../components/DocumentsTab'
import VendorQualificationFormCard from '../components/VendorQualificationFormCard'
import PartnerInitiatorDetailsForm from '../components/PartnerInitiatorDetailsForm'
import AssessmentSummaryTab from '../components/AssessmentSummaryTab'
import VendorAssessmentTab from '../components/VendorAssessmentTab'
import RiskAssessmentTab from '../components/RiskAssessmentTab'
import MakersAssessmentTab from '../components/MakersAssessmentTab'
import ApprovalChainTab from '../components/ApprovalChainTab'
import WorkflowHistoryTab from '../components/WorkflowHistoryTab'
import ConfirmSubmissionModal from '../components/ConfirmSubmissionModal'
import SubmittedSuccessModal from '../components/SubmittedSuccessModal'
import RejectInformationModal from '../components/RejectInformationModal'
import {
  createPartnerCaseAndSubmit,
  emptyPartnerInitiatorDetails,
  isPartnerInitiatorDetailsComplete,
  partnerSubmissions,
  rejectPartnerInformationForResubmission,
  updatePartnerSubmissionStatus,
} from '../data/partnerSubmissions'
import { getVendorDocuments } from '../data/vendorDocuments'
import { getPartnerQualificationForm } from '../data/vendorQualificationForms'
import { assessmentSummaryFields } from '../data/assessmentSummaryFields'
import { riskAssessmentParameters, testScoreScenarios } from '../data/riskAssessmentParameters'
import { getReviewData, saveReviewData } from '../data/reviewData'
import { saveCaseCompletion } from '../data/caseCompletions'
import { getWorkflowHistory, appendWorkflowHistoryEntry } from '../data/workflowHistory'
import { partnerWorkflowStages } from '../data/workflowStages'
import { partnerOnboardingReportRecipients, groupEmailRecipient } from '../data/reportRecipients'
import {
  areOperationalRiskEntriesComplete,
  emptyOperationalRiskEntry,
  normalizeOperationalRiskEntries,
  sampleOperationalRiskEntry,
} from '../data/operationalRisk'
import { groupHeadApprovals, type ApprovalChainComment } from '../data/approvalChain'
import { useCurrentUser } from '../context/useCurrentUser'
import type { AssessmentSummaryValues, OperationalRiskEntry, RatingKey, RiskAssessmentRatings } from '../types/assessment'
import type { PartnerInitiatorDetails } from '../types/partnerOnboarding'

type ReviewTab = 'documents' | 'summary' | 'assessment' | 'riskAssessment' | 'workflowHistory'
type ReviewAction = 'submit' | 'approve' | 'reject'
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
  { key: 'documents', label: 'Documents & Review' },
  { key: 'workflowHistory', label: 'Workflow History' },
]

const actionCopy: Record<
  ReviewAction,
  { title: string; message: string; confirmLabel: string; confirmClassName: string; successTitle: string; successMessage: string }
> = {
  submit: {
    title: 'Confirm Submission',
    message: 'Are you sure you want to submit this partnership assessment?',
    confirmLabel: 'Yes, Submit',
    confirmClassName: 'bg-brand-600 text-white hover:bg-brand-700',
    successTitle: 'Submitted Successfully',
    successMessage: 'The partnership case has been submitted to ORM, ICSG, and Compliance for review.',
  },
  approve: {
    title: 'Confirm Approval',
    message: 'Are you sure you want to approve this partnership assessment?',
    confirmLabel: 'Approve',
    confirmClassName: 'bg-brand-600 text-white hover:bg-brand-700',
    successTitle: 'Approved',
    successMessage: 'The partnership assessment has been approved.',
  },
  reject: {
    title: 'Confirm Rejection',
    message: 'Are you sure you want to reject this partnership assessment?',
    confirmLabel: 'Reject',
    confirmClassName: 'border border-brand-600 bg-white text-brand-600 hover:bg-brand-50',
    successTitle: 'Rejected',
    successMessage: 'The partnership assessment has been rejected.',
  },
}

function sampleSummaryValues(): AssessmentSummaryValues {
  return Object.fromEntries(assessmentSummaryFields.map((field) => [field.key, field.sampleValue]))
}

function sampleRatings(): RiskAssessmentRatings {
  return testScoreScenarios.find((scenario) => scenario.key === 'mediumRisk')?.ratings ?? {}
}

export default function PartnerOnboardingDetailPage() {
  const { id } = useParams()
  const { currentUser } = useCurrentUser()
  return <PartnerSubmissionReview key={`${id ?? 'none'}-${currentUser.id}`} />
}

function PartnerSubmissionReview() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentUser } = useCurrentUser()
  const submission = partnerSubmissions.find((s) => s.id === id)

  const stored = id ? getReviewData(id) : undefined
  const workflowEntries = id ? getWorkflowHistory(id) : []
  const isCheckerOrGroupHead = currentUser.isChecker || currentUser.isGroupHead

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [rejectInfoOpen, setRejectInfoOpen] = useState(false)
  const [successOpen, setSuccessOpen] = useState(false)
  const [successOverride, setSuccessOverride] = useState<{ title: string; message: string } | null>(null)
  const [action, setAction] = useState<ReviewAction>('submit')
  const [tab, setTab] = useState<ReviewTab>('documents')
  const [initiatorTab, setInitiatorTab] = useState<InitiatorTab>('documents')
  const [groupHeadTab, setGroupHeadTab] = useState<GroupHeadTab>('makersAssessment')
  const [groupHeadComment, setGroupHeadComment] = useState('')
  const [checkerComment, setCheckerComment] = useState('')
  const [initiatorDetails, setInitiatorDetails] = useState<PartnerInitiatorDetails>(
    () => stored?.partnerInitiatorDetails ?? submission?.initiatorDetails ?? emptyPartnerInitiatorDetails,
  )
  const [summaryValues, setSummaryValues] = useState<AssessmentSummaryValues>(
    () => stored?.summaryValues ?? (isCheckerOrGroupHead ? sampleSummaryValues() : {}),
  )
  const [ratings, setRatings] = useState<RiskAssessmentRatings>(
    () => stored?.ratings ?? (isCheckerOrGroupHead ? sampleRatings() : {}),
  )
  const [operationalRisks, setOperationalRisks] = useState<OperationalRiskEntry[]>(() => {
    const savedRisks = normalizeOperationalRiskEntries(stored?.operationalRisks, stored?.operationalRisk)
    return savedRisks.length > 0
      ? savedRisks
      : [{ ...(isCheckerOrGroupHead ? sampleOperationalRiskEntry : emptyOperationalRiskEntry) }]
  })

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [tab, groupHeadTab, initiatorTab])

  if (!submission) {
    return (
      <div>
        <Breadcrumb items={[{ label: 'Partnership Onboarding', to: '/partner-onboarding' }, 'View']} />
        <h1 className="mt-3 text-3xl font-bold text-slate-900">Partner submission not found</h1>
      </div>
    )
  }

  const documentCategories = getVendorDocuments(submission.partnerName, submission.partnerId).filter(
    (category) => category.title !== 'SLA Document',
  )
  const documentCount = documentCategories.reduce((sum, category) => sum + category.files.length, 0)
  const qualificationForm = getPartnerQualificationForm(submission)

  // Any approver rejecting halts the process; only the Integrated Reviewer's
  // approval (after CCO and Group Heads) completes the case.
  const isFinalApprover = currentUser.id === 'integrated-reviewer'
  const isCaseCompletingAction =
    currentUser.isGroupHead && ((action === 'approve' && isFinalApprover) || action === 'reject')
  const reportRecipients = isCaseCompletingAction
    ? [
        ...partnerOnboardingReportRecipients(),
        groupEmailRecipient(initiatorDetails.businessUnit || submission.businessUnit),
      ]
    : []

  function currentWorkflowStageKey(): string {
    if (!currentUser.isReviewer && !currentUser.isGroupHead) return 'initiated'
    if (currentUser.isGroupHead) return currentUser.id
    return currentUser.reviewStream === 'orm' ? 'orm' : 'icsgCompliance'
  }

  function handleConfirm() {
    setConfirmOpen(false)
    setSuccessOverride(null)

    if (currentUser.role === 'Initiator - Procurement' && action === 'submit' && id) {
      const createdCaseId = createPartnerCaseAndSubmit(id, initiatorDetails)
      saveReviewData(id, {
        summaryValues,
        ratings,
        operationalRisks,
        partnerInitiatorDetails: initiatorDetails,
      })
      appendWorkflowHistoryEntry(id, {
        stageKey: 'initiated',
        decision: 'submitted',
        actorName: currentUser.name,
        actorRole: currentUser.role,
        timestampLabel: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        comment: `Case ${createdCaseId} created for ${initiatorDetails.businessUnit} (${initiatorDetails.locationOfIncorporation} · ${initiatorDetails.businessStage}).`,
      })
      setSuccessOverride({
        title: `Case ${createdCaseId} Created`,
        message: `Partner information has been verified and Case ${createdCaseId} has been routed to ORM, ICSG, and Compliance reviewers for assessment.`,
      })
      setSuccessOpen(true)
      return
    }

    if (action === 'submit' && id) {
      saveReviewData(id, {
        summaryValues,
        ratings,
        operationalRisks,
        partnerInitiatorDetails: initiatorDetails,
      })
    }

    if (id) {
      appendWorkflowHistoryEntry(id, {
        stageKey: currentWorkflowStageKey(),
        decision: action === 'submit' ? 'submitted' : action === 'approve' ? 'approved' : 'rejected',
        actorName: currentUser.name,
        actorRole: currentUser.role,
        timestampLabel: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        comment: action === 'submit' ? undefined : currentUser.isGroupHead ? groupHeadComment : checkerComment,
      })
    }

    if (isCaseCompletingAction && id) {
      updatePartnerSubmissionStatus(id, action === 'approve' ? 'Approved' : 'Rejected')
      saveCaseCompletion(id, {
        decision: action === 'approve' ? 'approved' : 'rejected',
        decidedByName: currentUser.name,
        decidedByRole: currentUser.role,
        decidedAtLabel: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        comment: groupHeadComment,
      })
    }
    setSuccessOpen(true)
  }

  function handleRejectInsufficientInfo(reason: string) {
    if (!id) return
    setRejectInfoOpen(false)
    rejectPartnerInformationForResubmission(id, reason)
    appendWorkflowHistoryEntry(id, {
      stageKey: 'initiated',
      decision: 'rejected',
      actorName: currentUser.name,
      actorRole: currentUser.role,
      timestampLabel: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      comment: `Insufficient information — sent back to partner for re-submission: ${reason}`,
    })
    setSuccessOverride({
      title: 'Returned for Re-submission',
      message: `${submission?.partnerName} has been notified to update their information and re-submit.`,
    })
    setSuccessOpen(true)
  }

  function handleCloseSuccess() {
    setSuccessOpen(false)
    navigate('/partner-onboarding')
  }

  function startAction(next: ReviewAction) {
    setAction(next)
    setConfirmOpen(true)
  }

  if (currentUser.role === 'Initiator - Procurement') {
    const canSubmitInitiatorForm =
      submission.status === 'Form Returned' && isPartnerInitiatorDetailsComplete(initiatorDetails)
    const initiatorReadOnly = submission.status !== 'Form Returned'

    if (submission.status === 'Form Shared') {
      return (
        <div>
          <Breadcrumb items={[{ label: 'Partnership Onboarding', to: '/partner-onboarding' }, 'View']} />
          <div className="mt-3 flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">{submission.partnerName}</h1>
              <p className="mt-1 text-slate-500">Partner ID: {submission.partnerId}</p>
            </div>
            <PartnerStatusBadge status={submission.status} />
          </div>
          <div className="mt-5 grid gap-5 rounded-2xl border border-slate-200 bg-white p-6 sm:grid-cols-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Partner Name</p>
              <p className="mt-1 font-semibold text-slate-900">{submission.partnerName}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Email Address</p>
              <p className="mt-1 font-semibold text-slate-900">{submission.partnerEmail ?? '—'}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Form Shared</p>
              <p className="mt-1 font-semibold text-slate-900">
                {submission.formSharedLabel ?? submission.submittedLabel}
              </p>
            </div>
          </div>
          {submission.rejectionReason && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
              <p className="font-semibold">Information requested for re-submission</p>
              <p className="mt-1">{submission.rejectionReason}</p>
            </div>
          )}
          <Link
            to={`/partner-onboarding/${submission.id}/partner-form`}
            className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            {submission.rejectionReason ? 'Open Partner Re-submission Form' : 'Open Partner Form'}
            <ExternalLink className="h-4 w-4" />
          </Link>
        </div>
      )
    }

    return (
      <div>
        <Breadcrumb items={[{ label: 'Partnership Onboarding', to: '/partner-onboarding' }, 'Review']} />

        <div className="mt-3 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{submission.partnerName}</h1>
            <p className="mt-1 text-slate-500">
              Partner ID: {submission.partnerId}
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
          <PartnerStatusBadge status={submission.status} />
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
            {submission.status === 'Form Returned' && submission.rejectionReason && (
              <div className="mt-4 flex flex-wrap items-start justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                  <div>
                    <p className="font-semibold">Partner information returned for completion</p>
                    {submission.rejectionReason && <p className="mt-1">{submission.rejectionReason}</p>}
                  </div>
                </div>
              </div>
            )}

            <VendorQualificationFormCard
              form={qualificationForm}
              title="Partner Onboarding & Qualification Form"
              submittedBadgeLabel="Submitted by Partner"
            />

            <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-6 py-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Supporting Documents</h2>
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
                    vendorId={submission.partnerId}
                    canEditExpiry={currentUser.isReviewer || currentUser.isGroupHead}
                  />
                ))}
              </div>
            </div>

            {(submission.status === 'Form Returned' ||
              submission.status === 'Pending' ||
              submission.status === 'Approved' ||
              submission.status === 'Rejected') && (
              <PartnerInitiatorDetailsForm
                value={initiatorDetails}
                onChange={setInitiatorDetails}
                readOnly={initiatorReadOnly}
              />
            )}

            {submission.status === 'Form Returned' && (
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
          <WorkflowHistoryTab stages={partnerWorkflowStages} entries={workflowEntries} />
        )}

        <RejectInformationModal
          open={rejectInfoOpen}
          partnerName={submission.partnerName}
          onCancel={() => setRejectInfoOpen(false)}
          onConfirm={handleRejectInsufficientInfo}
        />
        <ConfirmSubmissionModal
          open={confirmOpen}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={handleConfirm}
          title="Create Case & Submit for Assessment"
          message="Are you sure the partner information is satisfactory and you want to create a case for ORM, ICSG, and Compliance review?"
          confirmLabel="Yes, Submit"
          confirmClassName="bg-brand-600 text-white hover:bg-brand-700"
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

  if (
    (currentUser.isReviewer || currentUser.isGroupHead) &&
    (submission.status === 'Form Shared' || submission.status === 'Form Returned')
  ) {
    const formReturned = submission.status === 'Form Returned'
    return (
      <div>
        <Breadcrumb items={[{ label: 'Partnership Onboarding', to: '/partner-onboarding' }, 'View']} />
        <div className="mt-3 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{submission.partnerName}</h1>
            <p className="mt-1 text-slate-500">Partner ID: {submission.partnerId}</p>
          </div>
          <PartnerStatusBadge status={submission.status} />
        </div>
        <p className="mt-5 rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm text-slate-600">
          {formReturned
            ? 'The partner has returned the form. Procurement must complete Partnership Engagement Details and submit the case before assessment begins.'
            : 'The form has been shared with the partner. Assessment will begin after the partner returns the form and Procurement submits the case.'}
        </p>
        {formReturned && (
          <>
            <VendorQualificationFormCard
              form={qualificationForm}
              title="Partner Onboarding & Qualification Form"
              submittedBadgeLabel="Submitted by Partner"
            />
            <div className="mt-5 rounded-2xl border border-slate-200 bg-white px-6">
              <h2 className="border-b border-slate-200 py-4 text-lg font-bold text-slate-900">Supporting Documents</h2>
              <div className="divide-y divide-slate-200">
                {documentCategories.map((category) => (
                  <DocumentCategoryCard
                    key={category.title}
                    category={category}
                    vendorId={submission.partnerId}
                    canEditExpiry
                  />
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    )
  }

  if (!currentUser.isReviewer && !currentUser.isGroupHead) {
    return (
      <div>
        <Breadcrumb items={[{ label: 'Partnership Onboarding', to: '/partner-onboarding' }, 'Review']} />
        <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
          Partnership engagement details are available to Procurement users only.
        </p>
      </div>
    )
  }

  if (currentUser.isGroupHead) {
    const priorApproverComments: ApprovalChainComment[] =
      currentUser.id === 'chief-compliance-officer'
        ? []
        : currentUser.id === 'group-head-icsg'
          ? [groupHeadApprovals.cco]
          : currentUser.id === 'group-head-orm'
            ? [groupHeadApprovals.cco, groupHeadApprovals.icsg]
            : currentUser.id === 'group-head-compliance'
              ? [groupHeadApprovals.cco, groupHeadApprovals.icsg, groupHeadApprovals.orm]
              : currentUser.id === 'integrated-reviewer'
                ? [
                    groupHeadApprovals.cco,
                    groupHeadApprovals.icsg,
                    groupHeadApprovals.orm,
                    groupHeadApprovals.compliance,
                  ]
                : []

    return (
      <div>
        <Breadcrumb items={[{ label: 'Partnership Onboarding', to: '/partner-onboarding' }, 'Approval Review']} />

        <div className="mt-3 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{submission.partnerName}</h1>
            <p className="mt-1 text-slate-500">
              Partner ID: {submission.partnerId}
              {submission.caseId && (
                <>
                  <span className="mx-1.5">&middot;</span>
                  Case ID: {submission.caseId}
                </>
              )}
              <span className="mx-1.5">&middot;</span>
              Submitted: {submission.submittedLabel}
              <span className="mx-1.5">&middot;</span>
              {documentCount} Documents
            </p>
          </div>
          <PartnerStatusBadge status={submission.status} />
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
          <MakersAssessmentTab
            summaryValues={summaryValues}
            ratings={ratings}
            submittedLabel={submission.submittedLabel}
            onNext={() => setGroupHeadTab('documents')}
          />
        )}

        {groupHeadTab === 'documents' && (
          <>
            <PartnerInitiatorDetailsForm value={initiatorDetails} readOnly />
            <VendorQualificationFormCard
              form={qualificationForm}
              title="Partner Onboarding & Qualification Form"
              submittedBadgeLabel="Submitted by Partner"
            />
            <DocumentsTab
              categories={documentCategories}
              vendorId={submission.partnerId}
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
            comment={groupHeadComment}
            onCommentChange={setGroupHeadComment}
            onApprove={() => startAction('approve')}
            onReject={() => startAction('reject')}
            groupHeadComments={priorApproverComments}
            groupHeadsTabLabel="CCO & Group Heads"
          />
        )}

        {groupHeadTab === 'workflowHistory' && (
          <WorkflowHistoryTab stages={partnerWorkflowStages} entries={workflowEntries} />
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
          onViewReport={isCaseCompletingAction ? () => navigate(`/partner-onboarding/${id}/report`) : undefined}
        />
      </div>
    )
  }

  const isChecker = currentUser.isChecker
  const isOrm = currentUser.reviewStream === 'orm'
  const summaryComplete = assessmentSummaryFields.every((field) => (summaryValues[field.key] ?? '').trim() !== '')
  const assessmentComplete = riskAssessmentParameters.every((param) => ratings[param.key])
  const operationalRiskComplete = !isOrm || areOperationalRiskEntriesComplete(operationalRisks)
  const submitDisabled = !summaryComplete || !assessmentComplete || !operationalRiskComplete

  const tabs: { key: ReviewTab; label: string }[] = [
    { key: 'documents', label: 'View Documents' },
    { key: 'summary', label: 'Assessment Summary' },
    { key: 'assessment', label: 'Partner Assessment' },
    ...(isOrm ? [{ key: 'riskAssessment' as ReviewTab, label: 'Risk Assessment' }] : []),
    { key: 'workflowHistory', label: 'Workflow History' },
  ]

  return (
    <div>
      <Breadcrumb items={[{ label: 'Partnership Onboarding', to: '/partner-onboarding' }, 'Review']} />

      <div className="mt-3 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{submission.partnerName}</h1>
          <p className="mt-1 text-slate-500">
            Partner ID: {submission.partnerId}
            {submission.caseId && (
              <>
                <span className="mx-1.5">&middot;</span>
                Case ID: {submission.caseId}
              </>
            )}
            <span className="mx-1.5">&middot;</span>
            Submitted: {submission.submittedLabel}
            <span className="mx-1.5">&middot;</span>
            {documentCount} Documents
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/partner-onboarding')}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Back
          </button>
          <PartnerStatusBadge status={submission.status} />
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
          <PartnerInitiatorDetailsForm value={initiatorDetails} readOnly />
          <VendorQualificationFormCard
            form={qualificationForm}
            title="Partner Onboarding & Qualification Form"
            submittedBadgeLabel="Submitted by Partner"
          />
          <DocumentsTab
            categories={documentCategories}
            vendorId={submission.partnerId}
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
        <VendorAssessmentTab
          ratings={ratings}
          onRate={(paramKey, rating: RatingKey) => setRatings((prev) => ({ ...prev, [paramKey]: rating }))}
          onApplyRatings={(scenarioRatings) =>
            setRatings((prev) => ({ ...prev, ...scenarioRatings }))
          }
          onBack={() => setTab('summary')}
          readOnly={isChecker}
          isFinalTab={!isOrm}
          onNext={() => setTab('riskAssessment')}
          onSubmit={() => startAction('submit')}
          submitDisabled={submitDisabled}
          onApprove={() => startAction('approve')}
          onReject={() => startAction('reject')}
          comment={checkerComment}
          onCommentChange={setCheckerComment}
        />
      )}

      {tab === 'riskAssessment' && (
        <RiskAssessmentTab
          value={operationalRisks}
          onChange={setOperationalRisks}
          onBack={() => setTab('assessment')}
          readOnly={isChecker}
          onSubmit={() => startAction('submit')}
          submitDisabled={submitDisabled}
          onApprove={() => startAction('approve')}
          onReject={() => startAction('reject')}
          comment={checkerComment}
          onCommentChange={setCheckerComment}
        />
      )}

      {tab === 'workflowHistory' && (
        <WorkflowHistoryTab stages={partnerWorkflowStages} entries={workflowEntries} />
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
