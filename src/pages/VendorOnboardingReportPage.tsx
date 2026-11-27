import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Breadcrumb from '../components/Breadcrumb'
import CaseReportView, { type CaseReportSection } from '../components/CaseReportView'
import { onboardingSubmissions } from '../data/onboardingSubmissions'
import { assessmentSummaryFields } from '../data/assessmentSummaryFields'
import { riskAssessmentParameters, scoreForRating, getICSGBand } from '../data/riskAssessmentParameters'
import { getOperationalRiskReportEntries, normalizeOperationalRiskEntries } from '../data/operationalRisk'
import { getOverallRiskRatingEntries, getReviewContributionSections, getReviewData } from '../data/reviewData'
import { getCaseCompletion } from '../data/caseCompletions'
import { onboardingReportRecipients, groupEmailRecipient } from '../data/reportRecipients'
import { getVendorDocumentReportEntries } from '../data/vendorDocuments'

export default function VendorOnboardingReportPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const submission = onboardingSubmissions.find((s) => s.id === id)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  if (!submission || !id) {
    return (
      <div>
        <Breadcrumb items={[{ label: 'Vendor Onboarding', to: '/vendor-onboarding' }, 'Report']} />
        <h1 className="mt-3 text-3xl font-bold text-slate-900">Report not found</h1>
      </div>
    )
  }

  const reviewData = getReviewData(id)
  const hasReviewContributions = (reviewData?.reviewContributions?.length ?? 0) > 0
  const completion = getCaseCompletion(id)
  const initiatorDetails = reviewData?.vendorInitiatorDetails ?? submission.initiatorDetails

  const sections: CaseReportSection[] = []

  sections.push({
    title: 'Vendor Documents and Expiry Dates',
    entries: getVendorDocumentReportEntries(submission.vendorName, submission.vendorId),
  })

  if (initiatorDetails) {
    sections.push({
      title: 'Vendor Engagement Details',
      entries: [
        { label: 'Background of the Vendor', value: initiatorDetails.background || '—' },
        { label: 'Services to be Rendered / Purpose of the Relationship', value: initiatorDetails.servicesPurpose || '—' },
        { label: 'Location of Incorporation', value: initiatorDetails.locationOfIncorporation || '—' },
        { label: 'Vendor Class', value: initiatorDetails.vendorClass || '—' },
        { label: 'Business Unit Engaging the Vendor', value: initiatorDetails.businessUnit || '—' },
        { label: 'Business Stage', value: initiatorDetails.businessStage || '—' },
      ],
    })
  }

  if (reviewData?.summaryValues && !hasReviewContributions) {
    sections.push({
      title: 'Assessment Summary',
      entries: assessmentSummaryFields
        .filter((field) => (reviewData.summaryValues[field.key] ?? '').trim() !== '')
        .map((field) => ({ label: field.label, value: reviewData.summaryValues[field.key] })),
    })
  }

  if (reviewData?.ratings && Object.keys(reviewData.ratings).length > 0 && !hasReviewContributions) {
    const totalScore = riskAssessmentParameters.reduce(
      (sum, param) => sum + scoreForRating(param.maxScore, reviewData.ratings[param.key] ?? null),
      0,
    )
    const band = getICSGBand(totalScore)
    sections.push({
      title: 'Vendor Assessment',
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
  if (operationalRiskEntries.length > 0 && !hasReviewContributions) {
    sections.push({
      title: 'ORM Risk Assessment',
      entries: operationalRiskEntries,
    })
  }

  sections.push(...getReviewContributionSections(reviewData?.reviewContributions))
  sections.push({
    title: 'Overall Vendor Risk Rating',
    entries: getOverallRiskRatingEntries(reviewData?.unitRatings),
  })

  const businessUnit = initiatorDetails?.businessUnit ?? submission.businessUnit
  const recipients = [...onboardingReportRecipients(), groupEmailRecipient(businessUnit)]

  return (
    <div>
      <Breadcrumb items={[{ label: 'Vendor Onboarding', to: '/vendor-onboarding' }, 'Report']} />

      <CaseReportView
        processLabel="Vendor Onboarding"
        caseId={submission.caseId ?? submission.id}
        vendorName={submission.vendorName}
        vendorId={submission.vendorId}
        businessUnit={businessUnit}
        statusLabel={submission.status}
        submittedLabel={submission.submittedLabel}
        sections={sections}
        completion={completion}
        recipients={recipients}
        onBack={() => navigate(`/vendor-onboarding/${submission.id}`)}
      />
    </div>
  )
}
