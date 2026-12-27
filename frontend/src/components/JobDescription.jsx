import { useRef } from 'react'
import { FileSpreadsheet, FileText, FileUp, BriefcaseBusiness, UploadCloud, X } from 'lucide-react'

const tabs = [
  { id: 'text', label: 'Paste text', icon: FileText },
  { id: 'pdf', label: 'PDF', icon: FileUp },
  { id: 'xlsx', label: 'Excel', icon: FileSpreadsheet },
]

export default function JobDescription({
  jdType, onTypeChange, jdText, onTextChange, jdFile, onFile, onRemoveFile, formatBytes,
}) {
  const inputRef = useRef(null)
  const accept = jdType === 'pdf' ? '.pdf,application/pdf' : '.xlsx,.xls'
  const selectedTab = tabs.find(tab => tab.id === jdType)

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start justify-between border-b border-slate-100 px-5 py-5 sm:px-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <BriefcaseBusiness size={19} />
          </span>
          <div>
            <div className="text-xs font-semibold tracking-wide text-indigo-600">STEP 01</div>
            <h2 className="mt-1 text-base font-semibold text-slate-900">Job description</h2>
            <p className="mt-1 text-xs text-slate-500">Add the role you are hiring for.</p>
          </div>
        </div>
        <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-500">1 JD only</span>
      </div>

      <div className="p-5 sm:p-6">
        <div className="mb-4 grid grid-cols-3 rounded-xl bg-slate-100 p-1">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onTypeChange(id)}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-xs font-semibold transition sm:gap-2 ${jdType === id ? 'bg-white text-indigo-700 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-800'}`}
            >
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>

        {jdType === 'text' ? (
          <div>
            <label htmlFor="jd-text" className="mb-2 block text-xs font-semibold text-slate-700">Paste job description</label>
            <textarea
              id="jd-text"
              value={jdText}
              onChange={event => onTextChange(event.target.value)}
              placeholder={'Paste the job description here...\n\nInclude responsibilities, required skills, experience and qualifications.'}
              className="min-h-[260px] w-full resize-y rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
            />
            <div className="mt-2 flex justify-between text-[11px] text-slate-400">
              <span>Plain text supported</span>
              <span>{jdText.length.toLocaleString()} characters</span>
            </div>
          </div>
        ) : (
          <div>
            <input
              ref={inputRef}
              type="file"
              accept={accept}
              className="hidden"
              onChange={event => {
                onFile(event.target.files?.[0])
                event.target.value = ''
              }}
            />
            {jdFile ? (
              <div className="flex min-h-[260px] items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600">
                  {jdType === 'pdf' ? <FileText size={21} /> : <FileSpreadsheet size={21} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-800">{jdFile.name}</p>
                  <p className="mt-1 text-xs text-slate-500">{formatBytes(jdFile.size)} · {selectedTab.label} file</p>
                </div>
                <button type="button" onClick={onRemoveFile} className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-rose-600" aria-label="Remove job description">
                  <X size={17} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="flex min-h-[260px] w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-5 text-center transition hover:border-indigo-400 hover:bg-indigo-50/40"
              >
                <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200">
                  <UploadCloud size={23} />
                </span>
                <span className="text-sm font-semibold text-slate-800">Upload job description</span>
                <span className="mt-1 text-xs text-slate-500">Choose one {jdType === 'pdf' ? 'PDF' : 'XLS or XLSX'} file</span>
                <span className="mt-4 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm">Browse files</span>
              </button>
            )}
          </div>
        )}
        <p className="mt-4 text-[11px] leading-5 text-slate-400">
          Supported formats: TXT via paste, PDF, XLS and XLSX. Only one job description can be used per screening.
        </p>
      </div>
    </section>
  )
}
