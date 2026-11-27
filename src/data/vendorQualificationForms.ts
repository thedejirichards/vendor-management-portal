import type { OnboardingSubmission } from '../types/onboarding'
import type { PartnerSubmission } from '../types/partnerOnboarding'
import type {
  OrganizationType,
  VendorQualificationForm,
  YearsInBusinessOption,
} from '../types/qualificationForm'

const VENDOR_FORM_STORAGE_KEY = 'tprm-vendor-qualification-forms'
const PARTNER_FORM_STORAGE_KEY = 'tprm-partner-qualification-forms'

export type VendorEssentialInformation = Omit<VendorQualificationForm, 'tier2Conditional'>

interface VendorPreset {
  cacNumber: string
  tin: string
  organizationType: OrganizationType
  primaryBusinessAddress: string
  cityState: string
  contactPersonNameTitle: string
  phoneNumber: string
  emailAddress: string
  website: string
  totalEmployees: string
  annualTurnover: string
  largestContractAmount: string
  largestContractDurationMonths: string
  accessBankAccountNumber: string
  bankContactPhone: string
  permissionToContactBank: boolean
  yearsInCurrentBusiness: YearsInBusinessOption
  workedWithNigerianBanks: boolean
  nigerianBankNames?: string
  banksCountLast3Years: string
  taxClearanceIssuedOn: string
  workedWithAccessBankPreviously: boolean
  previousAccessBankDetails?: string
  currentVendorDifferentEntity: boolean
  differentEntityExplanation?: string
  accessBankRelatedOwnership: boolean
  relatedOwnershipName?: string
  professionalCertifications: string
  iso9001: boolean
  iso14001: boolean
  otherQualityCertifications?: string
}

const PRESETS: Record<string, VendorPreset> = {
  'VND-013': {
    cacNumber: 'RC 1482910',
    tin: '20491823-0001',
    organizationType: 'LLC',
    primaryBusinessAddress: '14 Adeola Odeku Street, Victoria Island',
    cityState: 'Lagos / Lagos State',
    contactPersonNameTitle: 'Adebayo Ogunleye — Head of Enterprise Delivery',
    phoneNumber: '+234 803 412 8890',
    emailAddress: 'a.ogunleye@premiersolutions.ng',
    website: 'https://www.premiersolutions.ng',
    totalEmployees: '84',
    annualTurnover: '₦485,000,000',
    largestContractAmount: '₦140,000,000',
    largestContractDurationMonths: '24',
    accessBankAccountNumber: '0048291734',
    bankContactPhone: '+234 802 771 4500',
    permissionToContactBank: true,
    yearsInCurrentBusiness: '5+ years',
    workedWithNigerianBanks: true,
    nigerianBankNames: 'Zenith Bank, Guaranty Trust Bank, Fidelity Bank',
    banksCountLast3Years: '3',
    taxClearanceIssuedOn: 'January 18, 2026',
    workedWithAccessBankPreviously: true,
    previousAccessBankDetails: 'Enterprise Risk Advisory Upgrade / Jan 2023 – Dec 2024',
    currentVendorDifferentEntity: false,
    accessBankRelatedOwnership: false,
    professionalCertifications: 'NITDA Registered IT Service Provider, CBN Licensed Compliance Partner',
    iso9001: true,
    iso14001: false,
    otherQualityCertifications: 'ISO/IEC 27001:2022',
  },
  'VND-014': {
    cacNumber: 'RC 1639402',
    tin: '21849302-0001',
    organizationType: 'PLC',
    primaryBusinessAddress: '28 Bourdillon Road, Ikoyi',
    cityState: 'Lagos / Lagos State',
    contactPersonNameTitle: 'Chidinma Nwankwo — VP Commercial Operations',
    phoneNumber: '+234 809 550 2314',
    emailAddress: 'c.nwankwo@swifttech.ng',
    website: 'https://www.swifttech.ng',
    totalEmployees: '142',
    annualTurnover: '₦920,000,000',
    largestContractAmount: '₦260,000,000',
    largestContractDurationMonths: '36',
    accessBankAccountNumber: '0071948205',
    bankContactPhone: '+234 805 601 9921',
    permissionToContactBank: true,
    yearsInCurrentBusiness: '5+ years',
    workedWithNigerianBanks: true,
    nigerianBankNames: 'First Bank of Nigeria, United Bank for Africa',
    banksCountLast3Years: '2',
    taxClearanceIssuedOn: 'February 04, 2026',
    workedWithAccessBankPreviously: false,
    currentVendorDifferentEntity: false,
    accessBankRelatedOwnership: false,
    professionalCertifications: 'PCI DSS QSA Partner, Cisco Gold Integrator',
    iso9001: true,
    iso14001: true,
    otherQualityCertifications: 'ISO 22301 (Business Continuity)',
  },
  'VND-015': {
    cacNumber: 'RC 1290445',
    tin: '19384710-0001',
    organizationType: 'Partnership',
    primaryBusinessAddress: '5th Floor, Heritage Place, Lugard Avenue',
    cityState: 'Ikoyi / Lagos State',
    contactPersonNameTitle: 'Ibrahim Danjuma — Managing Partner',
    phoneNumber: '+234 803 778 1904',
    emailAddress: 'i.danjuma@apexconsulting.com.ng',
    website: 'https://www.apexconsulting.com.ng',
    totalEmployees: '46',
    annualTurnover: '₦310,000,000',
    largestContractAmount: '₦85,000,000',
    largestContractDurationMonths: '18',
    accessBankAccountNumber: '0029384711',
    bankContactPhone: '+234 802 310 6620',
    permissionToContactBank: true,
    yearsInCurrentBusiness: '3-5 years',
    workedWithNigerianBanks: true,
    nigerianBankNames: 'Stanbic IBTC, Sterling Bank',
    banksCountLast3Years: '2',
    taxClearanceIssuedOn: 'January 29, 2026',
    workedWithAccessBankPreviously: false,
    currentVendorDifferentEntity: false,
    accessBankRelatedOwnership: false,
    professionalCertifications: 'ICAN Accredited Audit & Advisory Firm, FRC Registered',
    iso9001: true,
    iso14001: false,
  },
}

const ORG_TYPES: OrganizationType[] = ['LLC', 'PLC', 'Partnership', 'Sole Prop']
const YEARS_OPTIONS: YearsInBusinessOption[] = ['5+ years', '3-5 years', '1-2 years', '<1 year']

function hashSeed(input: string): number {
  let hash = 0
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0
  }
  return hash
}

function slugifyDomain(name: string): string {
  const cleaned = name
    .toLowerCase()
    .replace(/\b(ltd|inc|corp|co|plc|llc|limited)\b/g, '')
    .replace(/[^a-z0-9]+/g, '')
  return cleaned || 'vendor'
}

export function getVendorQualificationForm(submission: OnboardingSubmission): VendorQualificationForm {
  try {
    const raw = localStorage.getItem(VENDOR_FORM_STORAGE_KEY)
    if (raw) {
      const stored = JSON.parse(raw) as Record<string, VendorQualificationForm>
      if (stored[submission.id]) return stored[submission.id]
    }
  } catch {
    // Ignore storage read errors
  }
  return buildQualificationForm(submission.id, submission.vendorId, submission.vendorName, submission.vendorEmail)
}

export function saveVendorQualificationForm(vendorId: string, form: VendorQualificationForm) {
  try {
    const raw = localStorage.getItem(VENDOR_FORM_STORAGE_KEY)
    const stored = raw ? (JSON.parse(raw) as Record<string, VendorQualificationForm>) : {}
    stored[vendorId] = form
    localStorage.setItem(VENDOR_FORM_STORAGE_KEY, JSON.stringify(stored))
  } catch {
    // Ignore storage errors
  }
}

export function isVendorEssentialInformationComplete(information: VendorEssentialInformation): boolean {
  const { organizationDetails, financialHealth, operationalCapacity, complianceGovernance, reputationalFitness } =
    information
  const requiredTextFields = [
    organizationDetails.legalName,
    organizationDetails.cacNumber,
    organizationDetails.tin,
    organizationDetails.primaryBusinessAddress,
    organizationDetails.cityState,
    organizationDetails.contactPersonNameTitle,
    organizationDetails.phoneNumber,
    organizationDetails.emailAddress,
    financialHealth.totalEmployees,
    financialHealth.annualTurnover,
    financialHealth.largestContractAmount,
    financialHealth.largestContractDurationMonths,
    financialHealth.accessBankAccountNumber,
    financialHealth.bankContactPhone,
    operationalCapacity.banksCountLast3Years,
    complianceGovernance.taxClearanceIssuedOn,
  ]
  if (requiredTextFields.some((field) => field.trim() === '')) return false
  if (operationalCapacity.workedWithNigerianBanks && !operationalCapacity.nigerianBankNames?.trim()) return false
  if (
    complianceGovernance.workedWithAccessBankPreviously &&
    !complianceGovernance.previousAccessBankDetails?.trim()
  ) {
    return false
  }
  if (
    complianceGovernance.currentVendorDifferentEntity &&
    !complianceGovernance.differentEntityExplanation?.trim()
  ) {
    return false
  }
  if (complianceGovernance.accessBankRelatedOwnership && !complianceGovernance.relatedOwnershipName?.trim()) {
    return false
  }
  return Object.values(reputationalFitness).every(
    (disclosure) => !disclosure.disclosed || Boolean(disclosure.explanation?.trim()),
  )
}

export function getPartnerQualificationForm(submission: PartnerSubmission): VendorQualificationForm {
  try {
    const raw = localStorage.getItem(PARTNER_FORM_STORAGE_KEY)
    if (raw) {
      const stored = JSON.parse(raw) as Record<string, VendorQualificationForm>
      if (stored[submission.id]) return stored[submission.id]
    }
  } catch {
    // Ignore storage read errors
  }
  return buildQualificationForm(submission.id, submission.partnerId, submission.partnerName, submission.partnerEmail)
}

export function savePartnerQualificationForm(partnerId: string, form: VendorQualificationForm) {
  try {
    const raw = localStorage.getItem(PARTNER_FORM_STORAGE_KEY)
    const stored = raw ? (JSON.parse(raw) as Record<string, VendorQualificationForm>) : {}
    stored[partnerId] = form
    localStorage.setItem(PARTNER_FORM_STORAGE_KEY, JSON.stringify(stored))
  } catch {
    // Ignore storage errors
  }
}

function buildQualificationForm(
  id: string,
  entityId: string,
  entityName: string,
  entityEmail?: string,
): VendorQualificationForm {
  const preset = PRESETS[id]
  const seed = hashSeed(entityId + entityName)
  const domain = slugifyDomain(entityName)

  if (preset) {
    return {
      organizationDetails: {
        legalName: entityName,
        cacNumber: preset.cacNumber,
        tin: preset.tin,
        organizationType: preset.organizationType,
        primaryBusinessAddress: preset.primaryBusinessAddress,
        cityState: preset.cityState,
        contactPersonNameTitle: preset.contactPersonNameTitle,
        phoneNumber: preset.phoneNumber,
        emailAddress: entityEmail ?? preset.emailAddress,
        website: preset.website,
      },
      financialHealth: {
        totalEmployees: preset.totalEmployees,
        annualTurnover: preset.annualTurnover,
        largestContractAmount: preset.largestContractAmount,
        largestContractDurationMonths: preset.largestContractDurationMonths,
        accessBankAccountNumber: preset.accessBankAccountNumber,
        bankContactPhone: preset.bankContactPhone,
        permissionToContactBank: preset.permissionToContactBank,
      },
      operationalCapacity: {
        yearsInCurrentBusiness: preset.yearsInCurrentBusiness,
        workedWithNigerianBanks: preset.workedWithNigerianBanks,
        nigerianBankNames: preset.nigerianBankNames,
        banksCountLast3Years: preset.banksCountLast3Years,
      },
      complianceGovernance: {
        taxClearanceIssuedOn: preset.taxClearanceIssuedOn,
        workedWithAccessBankPreviously: preset.workedWithAccessBankPreviously,
        previousAccessBankDetails: preset.previousAccessBankDetails,
        currentVendorDifferentEntity: preset.currentVendorDifferentEntity,
        differentEntityExplanation: preset.differentEntityExplanation,
        accessBankRelatedOwnership: preset.accessBankRelatedOwnership,
        relatedOwnershipName: preset.relatedOwnershipName,
      },
      reputationalFitness: {
        fraudAllegations: { disclosed: false },
        regulatorySanctions: { disclosed: false },
        publicLitigation: { disclosed: false },
        leadershipBusinessFailures: { disclosed: false },
        activeMediaControversies: { disclosed: false },
      },
      tier2Conditional: {
        professionalCertifications: preset.professionalCertifications,
        iso9001: preset.iso9001,
        iso14001: preset.iso14001,
        otherQualityCertifications: preset.otherQualityCertifications,
      },
    }
  }

  const workedWithBanks = seed % 4 !== 3
  const turnoverMillions = 120 + (seed % 85) * 10
  const contractMillions = 35 + (seed % 25) * 5
  const months = [12, 18, 24, 36][seed % 4]
  const rcNum = 1000000 + (seed % 899999)
  const tinPrefix = 10000000 + (seed % 89999999)
  const acctSuffix = String(10000000 + (seed % 89999999)).slice(0, 8)

  return {
    organizationDetails: {
      legalName: entityName,
      cacNumber: `RC ${rcNum}`,
      tin: `${tinPrefix}-0001`,
      organizationType: ORG_TYPES[seed % ORG_TYPES.length],
      primaryBusinessAddress: `${10 + (seed % 70)} Akin Adesola Street, Victoria Island`,
      cityState: seed % 3 === 0 ? 'Abuja / FCT' : 'Lagos / Lagos State',
      contactPersonNameTitle: 'Olumide Adeyemi — Client Engagement Director',
      phoneNumber: `+234 803 ${String(200 + (seed % 700))} ${String(1000 + (seed % 8999))}`,
      emailAddress: entityEmail ?? `compliance@${domain}.com`,
      website: `https://www.${domain}.com`,
    },
    financialHealth: {
      totalEmployees: String(25 + (seed % 160)),
      annualTurnover: `₦${turnoverMillions.toLocaleString('en-NG')},000,000`,
      largestContractAmount: `₦${contractMillions.toLocaleString('en-NG')},000,000`,
      largestContractDurationMonths: String(months),
      accessBankAccountNumber: `00${acctSuffix}`,
      bankContactPhone: `+234 802 ${String(300 + (seed % 600))} ${String(2000 + (seed % 7999))}`,
      permissionToContactBank: true,
    },
    operationalCapacity: {
      yearsInCurrentBusiness: YEARS_OPTIONS[seed % 3],
      workedWithNigerianBanks: workedWithBanks,
      nigerianBankNames: workedWithBanks ? 'Zenith Bank, First Bank of Nigeria' : undefined,
      banksCountLast3Years: workedWithBanks ? String(1 + (seed % 3)) : '0',
    },
    complianceGovernance: {
      taxClearanceIssuedOn: 'February 12, 2026',
      workedWithAccessBankPreviously: false,
      currentVendorDifferentEntity: false,
      accessBankRelatedOwnership: false,
    },
    reputationalFitness: {
      fraudAllegations: { disclosed: false },
      regulatorySanctions: { disclosed: false },
      publicLitigation: { disclosed: false },
      leadershipBusinessFailures: { disclosed: false },
      activeMediaControversies: { disclosed: false },
    },
    tier2Conditional: {
      professionalCertifications: 'COREN / NITDA Vendor Registration',
      iso9001: seed % 2 === 0,
      iso14001: seed % 3 === 0,
      otherQualityCertifications: seed % 2 === 0 ? 'ISO/IEC 27001' : undefined,
    },
  }
}
