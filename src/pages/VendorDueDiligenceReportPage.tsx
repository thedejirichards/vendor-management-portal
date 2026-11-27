import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Breadcrumb from '../components/Breadcrumb'
import CaseReportView, { type CaseReportSection } from '../components/CaseReportView'
import { dueDiligenceRequests } from '../data/dueDiligenceRequests'
import { assessmentSummaryFields } from '../data/assessmentSummaryFields'
import { businessAssessmentFields } from '../data/businessAssessmentFields'
import { riskAssessmentParameters, scoreForRating, getRiskBand } from '../data/riskAssessmentParameters'
import { getOperationalRiskReportEntries, normalizeOperationalRiskEntries } from '../data/operationalRisk'
import { getOverallRiskRatingEntries, getReviewContributionSections, getReviewData } from '../data/reviewData'
import { getCaseCompletion } from '../data/caseCompletions'
import { dueDiligenceReportRecipients, groupEmailRecipient } from '../data/reportRecipients'
import { getDocumentComparisons } from '../data/documentComparisons'

export default function VendorDueDiligenceReportPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const request = dueDiligenceRequests.find((r) => r.id === id)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  if (!request || !id) {
    return (
      <div>
        <Breadcrumb items={[{ label: 'Vendor Due Diligence', to: '/vendor-due-diligence' }, 'Report']} />
        <h1 className="mt-3 text-3xl font-bold text-slate-900">Report not found</h1>
      </div>
    )
  }

  const reviewData = getReviewData(id)
  const hasReviewContributions = (reviewData?.reviewContributions?.length ?? 0) > 0
  const completion = getCaseCompletion(id)

  const sections: CaseReportSection[] = []

  sections.push({
    title: 'Reviewed Documents and Expiry Dates',
    entries: getDocumentComparisons(request.vendorId).flatMap((item) => {
      const versions = item.updated ? [item.existing, item.updated] : [item.existing]
      return versions.map((document) => ({
          label: `${item.title} - ${document.name} - Expiry date`,
          value: document.expiryDate
            ? new Date(`${document.expiryDate}T00:00:00`).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })
            : 'Not specified',
        }))
    }),
  })

  sections.push({
    title: 'Deactivation Recommendation',
    entries: [
      {
        label: 'Recommended for deactivation',
        value: request.deactivationRecommended ? 'Yes' : 'No',
      },
    ],
  })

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
    const band = getRiskBand(totalScore)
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

  const hasBusinessUnitContribution = reviewData?.reviewContributions?.some(
    (contribution) => contribution.key === 'business-unit',
  )
  if (reviewData?.businessAssessmentValues && !hasBusinessUnitContribution) {
    sections.push({
      title: 'Business Assessment',
      entries: businessAssessmentFields
        .filter((field) => (reviewData.businessAssessmentValues?.[field.key] ?? '').trim() !== '')
        .map((field) => ({ label: field.label, value: reviewData.businessAssessmentValues?.[field.key] ?? '' })),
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

  const recipients = [...dueDiligenceReportRecipients(), groupEmailRecipient(request.businessUnit)]

  return (
    <div>
      <Breadcrumb items={[{ label: 'Vendor Due Diligence', to: '/vendor-due-diligence' }, 'Report']} />

      <CaseReportView
        processLabel="Vendor Due Diligence"
        caseId={request.requestId}
        vendorName={request.vendorName}
        vendorId={request.vendorId}
        businessUnit={request.businessUnit}
        statusLabel={request.status}
        submittedLabel={request.submittedLabel}
        sections={sections}
        completion={completion}
        recipients={recipients}
        onBack={() => navigate(`/vendor-due-diligence/${request.id}`)}
      />
    </div>
  )
}
