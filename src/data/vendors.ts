import type { Vendor } from '../types/vendor'

export const vendors: Vendor[] = [
  { id: 'VND-002', vendorId: 'VND-002', name: 'Global Financial Services Inc', vendorClass: 'Class B', status: 'Active', riskCategory: 'High Risk', dueDiligenceComplete: true },
  { id: 'VND-004', vendorId: 'VND-004', name: 'Enterprise Solutions Group', vendorClass: 'Class A', status: 'Active', riskCategory: 'Moderate Risk', dueDiligenceComplete: true },
  { id: 'VND-007', vendorId: 'VND-007', name: 'Digital Innovations Corp', vendorClass: 'Class A', status: 'Active', riskCategory: 'Moderate Risk', dueDiligenceComplete: true },
  { id: 'VND-008', vendorId: 'VND-008', name: 'Financial Tech Partners', vendorClass: 'Class B', status: 'Active', riskCategory: 'High Risk', dueDiligenceComplete: true },
  { id: 'VND-009', vendorId: 'VND-009', name: 'Secure Data Solutions', vendorClass: 'Class C', status: 'Active', riskCategory: 'Low Risk', dueDiligenceComplete: true },
  { id: 'VND-001', vendorId: 'VND-001', name: 'Apex Logistics Ltd', vendorClass: 'Class A', status: 'Active', riskCategory: 'Low Risk', dueDiligenceComplete: true },
  { id: 'VND-003', vendorId: 'VND-003', name: 'Prime Consulting Group', vendorClass: 'Class B', status: 'Active', riskCategory: 'Moderate Risk', dueDiligenceComplete: true },
  { id: 'VND-005', vendorId: 'VND-005', name: 'NorthBridge Capital', vendorClass: 'Class C', status: 'Active', riskCategory: 'High Risk', dueDiligenceComplete: true },
  { id: 'VND-006', vendorId: 'VND-006', name: 'Vertex Cloud Systems', vendorClass: 'Class A', status: 'Active', riskCategory: 'High Risk', dueDiligenceComplete: false },
  { id: 'VND-010', vendorId: 'VND-010', name: 'Summit Payment Systems', vendorClass: 'Class B', status: 'Active', riskCategory: 'Moderate Risk', dueDiligenceComplete: false },
  { id: 'VND-011', vendorId: 'VND-011', name: 'Horizon Data Labs', vendorClass: 'Class C', status: 'Active', riskCategory: 'Low Risk', dueDiligenceComplete: true },
  { id: 'VND-012', vendorId: 'VND-012', name: 'BlueRiver Analytics', vendorClass: 'Class A', status: 'Active', riskCategory: 'High Risk', dueDiligenceComplete: false },
  { id: 'VND-013', vendorId: 'VND-013', name: 'Sterling Compliance Partners', vendorClass: 'Class B', status: 'Active', riskCategory: 'Low Risk', dueDiligenceComplete: false },
  { id: 'VND-014', vendorId: 'VND-014', name: 'Redwood IT Services', vendorClass: 'Class C', status: 'Active', riskCategory: 'Moderate Risk', dueDiligenceComplete: false },
  { id: 'VND-015', vendorId: 'VND-015', name: 'Meridian Business Solutions', vendorClass: 'Class A', status: 'Active', riskCategory: 'Moderate Risk', dueDiligenceComplete: false },
  { id: 'VND-016', vendorId: 'VND-016', name: 'Pinnacle Outsourcing Co', vendorClass: 'Class B', status: 'Inactive', riskCategory: 'High Risk', dueDiligenceComplete: false },
  { id: 'VND-017', vendorId: 'VND-017', name: 'Falcon Security Systems', vendorClass: 'Class C', status: 'Active', riskCategory: 'Low Risk', dueDiligenceComplete: false },
  { id: 'VND-018', vendorId: 'VND-018', name: 'Crestpoint Advisory', vendorClass: 'Class A', status: 'Inactive', riskCategory: 'High Risk', dueDiligenceComplete: false },
  { id: 'VND-019', vendorId: 'VND-019', name: 'Lighthouse Data Partners', vendorClass: 'Class B', status: 'Active', riskCategory: 'Moderate Risk', dueDiligenceComplete: false },
  { id: 'VND-020', vendorId: 'VND-020', name: 'Anchor Trust Services', vendorClass: 'Class C', status: 'Active', riskCategory: 'Low Risk', dueDiligenceComplete: false },
]

const RISK_CATEGORY_STORAGE_KEY = 'tprm-icsg-vendor-risk-categories'

function isRiskCategory(value: unknown): value is Vendor['riskCategory'] {
  return value === 'High Risk' || value === 'Above Average Risk' || value === 'Moderate Risk' || value === 'Low Risk'
}

function readStoredRiskCategories(): Record<string, Vendor['riskCategory']> {
  if (typeof window === 'undefined') return {}
  const raw = localStorage.getItem(RISK_CATEGORY_STORAGE_KEY)
  if (!raw) return {}
  try {
    const parsed: Record<string, unknown> = JSON.parse(raw)
    return Object.fromEntries(Object.entries(parsed).filter((entry): entry is [string, Vendor['riskCategory']] => isRiskCategory(entry[1])))
  } catch (error) {
    console.error('Unable to read saved ICSG vendor risk categories.', error)
    return {}
  }
}

const savedRiskCategories = readStoredRiskCategories()
for (const vendor of vendors) {
  const savedCategory = savedRiskCategories[vendor.vendorId]
  if (savedCategory) vendor.riskCategory = savedCategory
}

export function updateVendorRiskCategory(vendorId: string, category: Vendor['riskCategory']) {
  const categories = readStoredRiskCategories()
  categories[vendorId] = category
  localStorage.setItem(RISK_CATEGORY_STORAGE_KEY, JSON.stringify(categories))
  const vendor = vendors.find((entry) => entry.vendorId === vendorId || entry.id === vendorId)
  if (vendor) vendor.riskCategory = category
}
