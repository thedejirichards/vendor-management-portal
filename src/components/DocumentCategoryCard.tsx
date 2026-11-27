import { useState } from 'react'
import { FileText, File, Download, Eye } from 'lucide-react'
import type { DocumentCategory } from '../types/document'
import { formatDocumentExpiryDate, updateVendorDocumentExpiry } from '../data/vendorDocuments'

interface DocumentCategoryCardProps {
  category: DocumentCategory
  vendorId?: string
  canEditExpiry?: boolean
}

function DocumentFileRow({
  file,
  vendorId,
  canEditExpiry,
}: {
  file: DocumentCategory['files'][number]
  vendorId?: string
  canEditExpiry: boolean
}) {
  const [expiryDate, setExpiryDate] = useState(file.expiryDate ?? '')
  const [saveError, setSaveError] = useState('')

  function handleExpiryDateChange(value: string) {
    if (!vendorId) return
    try {
      updateVendorDocumentExpiry(vendorId, file.name, value)
      setExpiryDate(value)
      setSaveError('')
    } catch (error) {
      console.error(`Unable to save expiry date for ${file.name}.`, error)
      setSaveError('Unable to save this expiry date. Please try again.')
    }
  }

  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <div className="flex items-start gap-3">
        <File className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
        <div>
          <p className="font-semibold text-slate-900">{file.name}</p>
          <p className="mt-0.5 text-xs text-slate-500">
            {file.fileType}
            <span className="mx-1.5">&middot;</span>
            {file.sizeLabel}
            <span className="mx-1.5">&middot;</span>
            Uploaded: {file.uploadedLabel}
            {!canEditExpiry && (
              <>
                <span className="mx-1.5">&middot;</span>
                Expires: {formatDocumentExpiryDate(expiryDate) || 'Not specified'}
              </>
            )}
          </p>
          {canEditExpiry && (
            <label className="mt-2 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
              Expiry date
              <input
                type="date"
                aria-label={`Expiry date for ${file.name}`}
                value={expiryDate}
                onChange={(event) => handleExpiryDateChange(event.target.value)}
                className="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
              />
            </label>
          )}
          {saveError && <p role="alert" className="mt-1 text-xs text-red-600">{saveError}</p>}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">Uploaded</span>
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          <Download className="h-3.5 w-3.5" />
          Download
        </button>
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          <Eye className="h-3.5 w-3.5" />
          View
        </button>
      </div>
    </div>
  )
}

export default function DocumentCategoryCard({
  category,
  vendorId,
  canEditExpiry = false,
}: DocumentCategoryCardProps) {
  return (
    <div>
      <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-4">
        <FileText className="h-5 w-5 text-slate-600" />
        <div className="flex items-baseline gap-2">
          <h3 className="text-lg font-extrabold text-slate-900">{category.title}</h3>
          <p className="text-sm text-slate-500">{category.subtitle}</p>
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {category.files.map((file) => (
          <DocumentFileRow
            key={`${vendorId ?? ''}:${file.name}`}
            file={file}
            vendorId={vendorId}
            canEditExpiry={canEditExpiry && Boolean(vendorId)}
          />
        ))}
      </div>
    </div>
  )
}
