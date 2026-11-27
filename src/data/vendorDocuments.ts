import type { DocumentCategory } from '../types/document'

const DOCUMENT_EXPIRY_STORAGE_KEY = 'tprm-vendor-document-expiries'

type DocumentExpiryStore = Record<string, Record<string, string>>

function isISODate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const parsed = new Date(year, month - 1, day)
  return parsed.getFullYear() === year && parsed.getMonth() === month - 1 && parsed.getDate() === day
}

function readDocumentExpiryStore(): DocumentExpiryStore {
  if (typeof window === 'undefined') return {}
  try {
    const raw = localStorage.getItem(DOCUMENT_EXPIRY_STORAGE_KEY)
    if (!raw) return {}
    const parsed: Record<string, unknown> = JSON.parse(raw)
    return Object.fromEntries(
      Object.entries(parsed).flatMap(([vendorId, files]) => {
        if (!files || typeof files !== 'object' || Array.isArray(files)) return []
        const validFiles = Object.fromEntries(
          Object.entries(files).filter(
            (entry): entry is [string, string] => typeof entry[1] === 'string' && (entry[1] === '' || isISODate(entry[1])),
          ),
        )
        return [[vendorId, validFiles]]
      }),
    )
  } catch (error) {
    console.error('Unable to read saved vendor document expiry dates.', error)
    return {}
  }
}

function expiryDateFromLabel(label?: string): string {
  if (!label) return ''
  const parsed = new Date(label)
  if (Number.isNaN(parsed.getTime())) return ''
  const year = parsed.getFullYear()
  const month = String(parsed.getMonth() + 1).padStart(2, '0')
  const day = String(parsed.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function formatDocumentExpiryDate(value?: string): string {
  if (!value || !isISODate(value)) return ''
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function getDocumentExpiryDate(vendorId: string, documentName: string, fallback = ''): string {
  const storedFiles = readDocumentExpiryStore()[vendorId]
  return storedFiles && Object.prototype.hasOwnProperty.call(storedFiles, documentName)
    ? storedFiles[documentName]
    : fallback
}

export function updateVendorDocumentExpiry(vendorId: string, documentName: string, expiryDate: string) {
  if (expiryDate !== '' && !isISODate(expiryDate)) {
    throw new Error('Document expiry date must be a valid calendar date.')
  }
  const store = readDocumentExpiryStore()
  store[vendorId] = { ...store[vendorId], [documentName]: expiryDate }
  localStorage.setItem(DOCUMENT_EXPIRY_STORAGE_KEY, JSON.stringify(store))
}

export function getVendorDocuments(vendorName: string, vendorId = vendorName): DocumentCategory[] {
  const categories: DocumentCategory[] = [
    {
      title: 'SLA Document',
      subtitle: 'Service Level Agreement',
      files: [
        {
          name: `SLA Document - ${vendorName}`,
          fileType: 'XLSX',
          sizeLabel: '2.1 MB',
          uploadedLabel: 'Feb 18, 2025',
        },
      ],
    },
    {
      title: 'Corporate Information',
      subtitle: '2 documents',
      files: [
        { name: 'Company Profile', fileType: 'PDF', sizeLabel: '2.3 MB', uploadedLabel: 'Feb 15, 2025' },
        { name: 'Company Organogram', fileType: 'PDF', sizeLabel: '1.8 MB', uploadedLabel: 'Feb 15, 2025' },
      ],
    },
    {
      title: 'HR Policies',
      subtitle: '1 document',
      files: [
        {
          name: 'Staff Recruitment and Selection Policy',
          fileType: 'PDF',
          sizeLabel: '950 KB',
          uploadedLabel: 'Feb 15, 2025',
          expiresLabel: 'Feb 15, 2027',
        },
      ],
    },
    {
      title: 'Risk Management',
      subtitle: '2 documents',
      files: [
        {
          name: 'Business Continuity Plan',
          fileType: 'PDF',
          sizeLabel: '3.2 MB',
          uploadedLabel: 'Feb 15, 2025',
          expiresLabel: 'Feb 15, 2027',
        },
        {
          name: 'BCP Test Reports',
          fileType: 'PDF',
          sizeLabel: '1.5 MB',
          uploadedLabel: 'Feb 15, 2025',
          expiresLabel: 'Feb 15, 2026',
        },
      ],
    },
    {
      title: 'Operations',
      subtitle: '1 document',
      files: [
        { name: 'Operations Manual', fileType: 'PDF', sizeLabel: '4.1 MB', uploadedLabel: 'Feb 15, 2025' },
      ],
    },
    {
      title: 'Financial Documents',
      subtitle: '1 document',
      files: [
        {
          name: 'Audited Financial Statements (2024)',
          fileType: 'PDF',
          sizeLabel: '2.7 MB',
          uploadedLabel: 'Feb 15, 2025',
        },
      ],
    },
    {
      title: 'Legal Documents',
      subtitle: '6 documents',
      files: [
        {
          name: 'Business Registration Certificate',
          fileType: 'PDF',
          sizeLabel: '580 KB',
          uploadedLabel: 'Feb 15, 2025',
          expiresLabel: 'Dec 31, 2028',
        },
        {
          name: 'Memorandum and Articles of Association',
          fileType: 'PDF',
          sizeLabel: '1.2 MB',
          uploadedLabel: 'Feb 15, 2025',
        },
        { name: 'Certificate of Incorporation', fileType: 'PDF', sizeLabel: '420 KB', uploadedLabel: 'Feb 15, 2025' },
        { name: 'Form CO2', fileType: 'PDF', sizeLabel: '350 KB', uploadedLabel: 'Feb 15, 2025' },
        { name: 'Form CO7', fileType: 'PDF', sizeLabel: '380 KB', uploadedLabel: 'Feb 15, 2025' },
        {
          name: 'Service Level Agreement',
          fileType: 'PDF',
          sizeLabel: '1.8 MB',
          uploadedLabel: 'Feb 15, 2025',
          expiresLabel: 'Feb 15, 2028',
        },
      ],
    },
    {
      title: 'Licenses & Certifications',
      subtitle: '4 documents',
      files: [
        {
          name: 'License to Operate',
          fileType: 'PDF',
          sizeLabel: '620 KB',
          uploadedLabel: 'Feb 15, 2025',
          expiresLabel: 'Jun 30, 2027',
        },
        {
          name: 'ISO 27001 Certificate',
          fileType: 'PDF',
          sizeLabel: '520 KB',
          uploadedLabel: 'Feb 15, 2025',
          expiresLabel: 'Feb 15, 2028',
        },
        {
          name: 'ISO 22301 Certificate',
          fileType: 'PDF',
          sizeLabel: '490 KB',
          uploadedLabel: 'Feb 15, 2025',
          expiresLabel: 'Feb 15, 2028',
        },
        {
          name: 'PCI DSS Certificate',
          fileType: 'PDF',
          sizeLabel: '670 KB',
          uploadedLabel: 'Feb 15, 2025',
          expiresLabel: 'Feb 15, 2026',
        },
      ],
    },
    {
      title: 'Policy Documents',
      subtitle: '4 documents',
      files: [
        {
          name: 'Information Security Policy',
          fileType: 'PDF',
          sizeLabel: '1.1 MB',
          uploadedLabel: 'Feb 15, 2025',
          expiresLabel: 'Feb 15, 2027',
        },
        {
          name: 'Business Continuity Policy',
          fileType: 'PDF',
          sizeLabel: '890 KB',
          uploadedLabel: 'Feb 15, 2025',
          expiresLabel: 'Feb 15, 2027',
        },
        {
          name: 'AML/CFT Policy',
          fileType: 'PDF',
          sizeLabel: '1.3 MB',
          uploadedLabel: 'Feb 15, 2025',
          expiresLabel: 'Feb 15, 2027',
        },
        {
          name: 'KYC Policy',
          fileType: 'PDF',
          sizeLabel: '780 KB',
          uploadedLabel: 'Feb 15, 2025',
          expiresLabel: 'Feb 15, 2027',
        },
      ],
    },
  ]

  return categories.map((category) => ({
    ...category,
    files: category.files.map((file) => {
      const expiryDate = getDocumentExpiryDate(vendorId, file.name, expiryDateFromLabel(file.expiresLabel))
      return {
        ...file,
        expiryDate,
        expiresLabel: formatDocumentExpiryDate(expiryDate) || undefined,
      }
    }),
  }))
}

export function getVendorDocumentReportEntries(vendorName: string, vendorId = vendorName) {
  return getVendorDocuments(vendorName, vendorId).flatMap((category) =>
    category.files.map((file) => ({
      label: `${category.title} - ${file.name} - Expiry date`,
      value: file.expiresLabel ?? 'Not specified',
    })),
  )
}
