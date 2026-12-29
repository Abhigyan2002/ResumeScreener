import { useRef, useState } from 'react'
import { FileText, Files, UploadCloud, X, FilePlus2 } from 'lucide-react'

export default function ResumeUpload({
  resumes,
  onAdd,
  onRemove,
  formatBytes,
  portalMode,
}) {
  const isCandidate = portalMode === 'candidate'
  const inputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleDrop = (event) => {
    event.preventDefault()
    setIsDragging(false)
    onAdd(event.dataTransfer.files)
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start justify-between border-b border-slate-100 px-5 py-5 sm:px-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <Files size={19} />
          </span>
          <div>
            <div className="text-xs font-semibold tracking-wide text-violet-600">STEP 02</div>
            <h2 className="mt-1 text-base font-semibold text-slate-900">
              {isCandidate ? 'Your resumes' : 'Candidate resumes'}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {isCandidate
                ? 'Upload one or more versions of your resume.'
                : 'Upload one or more candidate profiles.'}
            </p>
          </div>
        </div>
        <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-500">PDF only</span>
      </div>

      <div className="p-5 sm:p-6">
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          multiple
          className="hidden"
          onChange={event => {
            onAdd(event.target.files)
            event.target.value = ''
          }}
        />
        <div
          onDragOver={event => { event.preventDefault(); setIsDragging(true) }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed px-5 text-center transition ${isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300 bg-slate-50/60 hover:border-indigo-400 hover:bg-indigo-50/40'}`}
        >
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200">
            <UploadCloud size={23} />
          </span>
          <p className="text-sm font-semibold text-slate-800">Drop your resumes here</p>
          <p className="mt-1 text-xs text-slate-500">or browse from your computer</p>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:text-indigo-700"
          >
            <FilePlus2 size={15} /> Browse resumes
          </button>
          <p className="mt-4 text-[11px] text-slate-400">PDF files only · Multiple selection supported</p>
        </div>

        <div className="mt-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="text-xs font-semibold text-slate-700">Selected resumes</div>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">{resumes.length} files</span>
          </div>
          {resumes.length === 0 ? (
            <div className="flex items-center gap-2 rounded-xl border border-slate-100 bg-white px-3 py-3 text-xs text-slate-400">
              <FileText size={15} /> Your uploaded resumes will appear here.
            </div>
          ) : (
            <ul className="max-h-52 space-y-2 overflow-y-auto pr-1">
              {resumes.map((file, index) => (
                <li key={`${file.name}-${file.size}-${file.lastModified}`} className="flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                    <FileText size={17} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-slate-700">{file.name}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">{formatBytes(file.size)}</p>
                  </div>
                  <button type="button" onClick={() => onRemove(index)} aria-label={`Remove ${file.name}`} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600">
                    <X size={15} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
