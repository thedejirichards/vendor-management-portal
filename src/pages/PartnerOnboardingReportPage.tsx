import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Breadcrumb from '../components/Breadcrumb'
import CaseReportView, { type CaseReportSection } from '../components/CaseReportView'
import { partnerSubmissions } from '../data/partnerSubmissions'
import { assessmentSummaryFields } from '../data/assessmentSummaryFields'
import { riskAssessmentParameters, scoreForRating, getRiskBand } from '../data/riskAssessmentParameters'
import { getOperationalRiskReportEntries, normalizeOperationalRiskEntries } from '../data/operationalRisk'
import { getReviewData } from '../data/reviewData'
import { getCaseCompletion } from '../data/caseCompletions'
import { partnerOnboardingReportRecipients, groupEmailRecipient } from '../data/reportRecipients'
import { getVendorDocumentReportEntries } from '../data/vendorDocuments'

export default function PartnerOnboardingReportPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const submission = partnerSubmissions.find((s) => s.id === id)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  if (!submission || !id) {
    return (
      <div>
        <Breadcrumb items={[{ label: 'Partnership Onboarding', to: '/partner-onboarding' }, 'Report']} />
        <h1 className="mt-3 text-3xl font-bold text-slate-900">Report not found</h1>
      </div>
    )
  }

  const reviewData = getReviewData(id)
  const completion = getCaseCompletion(id)
  const initiatorDetails = reviewData?.partnerInitiatorDetails ?? submission.initiatorDetails

  const sections: CaseReportSection[] = []

  sections.push({
    title: 'Partner Documents and Expiry Dates',
    entries: getVendorDocumentReportEntries(submission.partnerName, submission.partnerId),
  })

  if (initiatorDetails) {
    sections.push({
      title: 'Partnership Engagement Details',
      entries: [
        { label: 'Background', value: initiatorDetails.background || '—' },
        { label: 'Services to be Rendered / Purpose of the Relationship', value: initiatorDetails.servicesPurpose || '—' },
        { label: 'Location of Incorporation', value: initiatorDetails.locationOfIncorporation || '—' },
        { label: 'Business Unit Engaging the Partner', value: initiatorDetails.businessUnit || '—' },
        { label: 'Business Stage', value: initiatorDetails.businessStage || '—' },
      ],
    })
  }

  if (reviewData?.summaryValues) {
    sections.push({
      title: 'Assessment Summary',
      entries: assessmentSummaryFields
        .filter((field) => (reviewData.summaryValues[field.key] ?? '').trim() !== '')
        .map((field) => ({ label: field.label, value: reviewData.summaryValues[field.key] })),
    })
  }

  if (reviewData?.ratings && Object.keys(reviewData.ratings).length > 0) {
    const totalScore = riskAssessmentParameters.reduce(
      (sum, param) => sum + scoreForRating(param.maxScore, reviewData.ratings[param.key] ?? null),
      0,
    )
    const band = getRiskBand(totalScore)
    sections.push({
      title: 'Partner Risk Assessment',
      entries: [
        ...riskAssessmentParameters
          .filter((param) => reviewData.ratings[param.key])
          .map((param) => ({ label: param.label, value: String(reviewData.ratings[param.key]) })),
        { label: 'Total Score', value: `${totalScore} / 100 (${band.label})` },
      ],
    })
  }

  const operationalRiskEntries = getOperationalRiskReportEntries(
    normalizeOperationalRiskEntries(reviewData?.operationalRisks, reviewData?.operationalRisk),
  )
  if (operationalRiskEntries.length > 0) {
    sections.push({
      title: 'ORM Risk Assessment',
      entries: operationalRiskEntries,
    })
  }

  const businessUnit = initiatorDetails?.businessUnit ?? submission.businessUnit
  const recipients = [...partnerOnboardingReportRecipients(), groupEmailRecipient(businessUnit)]

  return (
    <div>
      <Breadcrumb items={[{ label: 'Partnership Onboarding', to: '/partner-onboarding' }, 'Report']} />

      <CaseReportView
        processLabel="Partnership Onboarding"
        caseId={submission.caseId ?? submission.id}
        vendorName={submission.partnerName}
        vendorId={submission.partnerId}
        businessUnit={businessUnit}
        statusLabel={submission.status}
        submittedLabel={submission.submittedLabel}
        sections={sections}
        completion={completion}
        recipients={recipients}
        onBack={() => navigate(`/partner-onboarding/${submission.id}`)}
      />
    </div>
  )
}
