export type OrganizationType = 'Sole Prop' | 'Partnership' | 'PLC' | 'LLC'

export type YearsInBusinessOption = '<1 year' | '1-2 years' | '3-5 years' | '5+ years'

export interface RegulatoryDisclosure {
  disclosed: boolean
  explanation?: string
}

export interface VendorQualificationForm {
  organizationDetails: {
    legalName: string
    cacNumber: string
    tin: string
    organizationType: OrganizationType
    primaryBusinessAddress: string
    cityState: string
    contactPersonNameTitle: string
    phoneNumber: string
    emailAddress: string
    website: string
  }
  financialHealth: {
    totalEmployees: string
    annualTurnover: string
    largestContractAmount: string
    largestContractDurationMonths: string
    accessBankAccountNumber: string
    bankContactPhone: string
    permissionToContactBank: boolean
  }
  operationalCapacity: {
    yearsInCurrentBusiness: YearsInBusinessOption
    workedWithNigerianBanks: boolean
    nigerianBankNames?: string
    banksCountLast3Years: string
  }
  complianceGovernance: {
    taxClearanceIssuedOn: string
    workedWithAccessBankPreviously: boolean
    previousAccessBankDetails?: string
    currentVendorDifferentEntity: boolean
    differentEntityExplanation?: string
    accessBankRelatedOwnership: boolean
    relatedOwnershipName?: string
  }
  reputationalFitness: {
    fraudAllegations: RegulatoryDisclosure
    regulatorySanctions: RegulatoryDisclosure
    publicLitigation: RegulatoryDisclosure
    leadershipBusinessFailures: RegulatoryDisclosure
    activeMediaControversies: RegulatoryDisclosure
  }
  tier2Conditional: {
    professionalCertifications: string
    iso9001: boolean
    iso14001: boolean
    otherQualityCertifications?: string
  }
}
