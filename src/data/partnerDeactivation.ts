import { partnerSubmissions } from './partnerSubmissions'
import type { PartnerDeactivationRecord } from '../types/deactivation'

const STORAGE_KEY = 'tprm-partner-deactivation-records'

const DEFAULT_RECORDS: PartnerDeactivationRecord[] = [
  ...partnerSubmissions
  .filter((submission) => submission.status === 'Approved')
  .map((submission) => ({
    id: submission.id,
    partnerId: submission.partnerId,
    partnerName: submission.partnerName,
    businessUnit: submission.businessUnit ?? '—',
    status: 'Active' as const,
  })),
  {
    id: 'DEACT-001',
    partnerId: 'PRT-009',
    partnerName: 'Meridian Digital Finance',
    businessUnit: 'Technology & Digital Banking',
    status: 'Pending Procurement' as const,
    ormConfirmedBy: 'Amara Chukwu',
    ormConfirmedAtLabel: 'November 25, 2026, 10:30 AM',
  },
  {
    id: 'DEACT-002',
    partnerId: 'PRT-010',
    partnerName: 'Coastline Payments Ltd',
    businessUnit: 'Retail Banking',
    status: 'Deactivated' as const,
    ormConfirmedBy: 'Femi Adigun',
    ormConfirmedAtLabel: 'November 20, 2026, 2:15 PM',
    deactivatedBy: 'Procurement User',
    deactivatedAtLabel: 'November 21, 2026, 9:45 AM',
  },
]

function loadRecords(): PartnerDeactivationRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return [...DEFAULT_RECORDS]

    const saved = JSON.parse(raw) as Array<
      Omit<PartnerDeactivationRecord, 'status'> & {
        status: PartnerDeactivationRecord['status'] | 'Pending Partnership Management'
      }
    >
    if (!Array.isArray(saved)) return [...DEFAULT_RECORDS]

    const normalizedSaved = saved.map((record) => ({
      ...record,
      status: record.status === 'Pending Partnership Management' ? 'Pending Procurement' : record.status,
    }))
    const savedById = new Map(normalizedSaved.map((record) => [record.id, record]))
    const knownIds = new Set(DEFAULT_RECORDS.map((record) => record.id))
    return [
      ...DEFAULT_RECORDS.map((record) => savedById.get(record.id) ?? record),
      ...normalizedSaved.filter((record) => !knownIds.has(record.id)),
    ]
  } catch {
    return [...DEFAULT_RECORDS]
  }
}

export const partnerDeactivationRecords = loadRecords()

function persistRecords() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(partnerDeactivationRecords))
  } catch {
    // Ignore storage errors in demo mode.
  }
}

function nowLabel() {
  return new Date().toLocaleString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function confirmPartnerNoLongerInBusiness(id: string, confirmedBy: string): boolean {
  const record = partnerDeactivationRecords.find((item) => item.id === id)
  if (!record || record.status !== 'Active') return false

  record.status = 'Pending Procurement'
  record.ormConfirmedBy = confirmedBy
  record.ormConfirmedAtLabel = nowLabel()
  persistRecords()
  return true
}

export function deactivatePartner(id: string, deactivatedBy: string): boolean {
  const record = partnerDeactivationRecords.find((item) => item.id === id)
  if (!record || record.status !== 'Pending Procurement') return false

  record.status = 'Deactivated'
  record.deactivatedBy = deactivatedBy
  record.deactivatedAtLabel = nowLabel()
  persistRecords()
  return true
}
