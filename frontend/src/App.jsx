
import { useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Files,
  Sparkles,
} from 'lucide-react'

import { Routes, Route, Navigate } from 'react-router-dom'

import Navbar from './components/Navbar.jsx'
import JobDescription from './components/JobDescription.jsx'
import ResumeUpload from './components/ResumeUpload.jsx'
import HowItWorks from './pages/HowItWorks.jsx'

// Convert file size into a readable format
const formatBytes = (bytes) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// Main screening dashboard
function Dashboard({ portalMode }) {
  const [jdType, setJdType] = useState('text')
  const [jdText, setJdText] = useState('')
  const [jdFile, setJdFile] = useState(null)
  const [resumes, setResumes] = useState([])
  const [notice, setNotice] = useState('')
  const [isReadyMessage, setIsReadyMessage] = useState(false)

  const jdInputRef = useRef(null)

  // Check whether the job description has been provided
  const jdReady =
    jdType === 'text'
      ? jdText.trim().length > 0
      : Boolean(jdFile)

  // Enable analysis only when both inputs are available
  const canAnalyze = jdReady && resumes.length > 0

  // Calculate total uploaded file size
  const totalSize = useMemo(
    () =>
      resumes.reduce((sum, file) => sum + file.size, 0) +
      (jdFile?.size || 0),
    [resumes, jdFile],
  )

  // Handle job description input type changes
  const handleJdTypeChange = (type) => {
    setJdType(type)
    setJdFile(null)
    setJdText('')
    setNotice('')
    setIsReadyMessage(false)
  }

  // Validate and store the job description file
  const handleJdFile = (file) => {
    if (!file) return

    const valid =
      jdType === 'pdf'
        ? file.type === 'application/pdf' ||
          file.name.toLowerCase().endsWith('.pdf')
        : /\.(xlsx|xls)$/i.test(file.name)

    if (!valid) {
      setNotice(
        jdType === 'pdf'
          ? 'Please select a PDF file for the job description.'
          : 'Please select an XLS or XLSX file.',
      )
      setIsReadyMessage(false)
      return
    }

    setJdFile(file)
    setNotice('')
    setIsReadyMessage(false)
  }

  // Add multiple PDF resumes
  const addResumes = (incoming) => {
    const files = Array.from(incoming || [])

    const valid = files.filter(
      (file) =>
        file.type === 'application/pdf' ||
        file.name.toLowerCase().endsWith('.pdf'),
    )

    if (valid.length !== files.length) {
      setNotice(
        'Only PDF resumes are supported. Non-PDF files were skipped.',
      )
      setIsReadyMessage(false)
    } else {
      setNotice('')
    }

    setResumes((current) => {
      const existing = new Set(
        current.map(
          (file) => `${file.name}-${file.size}-${file.lastModified}`,
        ),
      )

      const additions = valid.filter(
        (file) =>
          !existing.has(
            `${file.name}-${file.size}-${file.lastModified}`,
          ),
      )

      return [...current, ...additions]
    })
  }

  // Remove an individual resume
  const removeResume = (index) => {
    setResumes((current) => current.filter((_, i) => i !== index))
    setIsReadyMessage(false)
  }

  // Trigger the screening process
  const handleAnalyze = () => {
  if (!canAnalyze) return

  setIsReadyMessage(true)

  if (portalMode === 'recruiter') {
    setNotice(
      'Files are ready for recruiter screening. The recruiter API endpoint will be integrated here.'
    )
  } else {
    setNotice(
      'Files are ready for candidate screening. The candidate API endpoint will be integrated here.'
    )
  }
}

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-900">
      <main className="mx-auto max-w-6xl px-5 pb-16 pt-10 sm:px-8 lg:px-10">

        {/* Dashboard heading */}
        <section className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <Sparkles size={13} />
              AI-ASSISTED RECRUITMENT
            </div>

            <h1 className="max-w-2xl text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              Find the right candidate,{' '}
              <span className="text-indigo-600">faster.</span>
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
              Add a job description and candidate resumes. Compare each
              profile against the role in one screening workspace.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 shadow-sm sm:self-auto">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Workspace ready
          </div>
        </section>

        {/* Upload sections */}
        <div className="grid items-start gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <JobDescription
            jdType={jdType}
            onTypeChange={handleJdTypeChange}
            jdText={jdText}
            onTextChange={(value) => {
              setJdText(value)
              setNotice('')
              setIsReadyMessage(false)
            }}
            jdFile={jdFile}
            onFile={handleJdFile}
            onRemoveFile={() => {
              setJdFile(null)
              setIsReadyMessage(false)
            }}
            inputRef={jdInputRef}
            formatBytes={formatBytes}
          />

          <ResumeUpload
            resumes={resumes}
            onAdd={addResumes}
            onRemove={removeResume}
            formatBytes={formatBytes}
          />
        </div>

        {/* Screening readiness section */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Ready to screen?
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {jdReady
                  ? 'Job description added'
                  : 'Add a job description'}

                <span className="px-1 text-slate-300">·</span>

                {resumes.length}{' '}
                {resumes.length === 1 ? 'resume' : 'resumes'} selected
              </p>
            </div>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!canAnalyze}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Sparkles size={17} />
              Analyze resumes
              <ArrowRight size={16} />
            </button>
          </div>

          {/* Upload status */}
          <div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
            <StatusItem
              label="Job description"
              complete={jdReady}
            />

            <StatusItem
              label="Candidate resumes"
              complete={resumes.length > 0}
            />

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Files size={15} className="text-slate-400" />

              {resumes.length}{' '}
              {resumes.length === 1 ? 'resume' : 'resumes'} ·{' '}
              {formatBytes(totalSize)}
            </div>
          </div>

          {/* Notifications */}
          {notice && (
            <div
              className={`mt-4 rounded-xl px-4 py-3 text-sm ${
                isReadyMessage
                  ? 'border border-indigo-100 bg-indigo-50 text-indigo-800'
                  : 'border border-amber-100 bg-amber-50 text-amber-800'
              }`}
            >
              {notice}
            </div>
          )}

          {isReadyMessage && (
            <p className="mt-3 text-xs text-slate-500">
              This is a frontend-only setup at the moment; no scores are
              fabricated or calculated in the browser.
            </p>
          )}
        </section>

        {/* Footer */}
        <footer className="mt-8 flex flex-col items-center justify-between gap-2 text-xs text-slate-400 sm:flex-row">
          <span>TalentLens · Resume screening workspace</span>
          <span>
            PDF resumes only · One job description per screening
          </span>
        </footer>
      </main>
    </div>
  )
}

// Reusable upload status component
function StatusItem({ label, complete }) {
  return (
    <div className="flex items-center gap-2 text-xs text-slate-500">
      <CheckCircle2
        size={15}
        className={
          complete ? 'text-emerald-500' : 'text-slate-300'
        }
      />

      <span>{label}</span>

      <span
        className={`ml-auto font-medium ${
          complete ? 'text-emerald-600' : 'text-slate-400'
        }`}
      >
        {complete ? 'Added' : 'Pending'}
      </span>
    </div>
  )
}

// Application routing
export default function App() {
  const [portalMode, setPortalMode] = useState('recruiter')

  return (
    <>
      <Navbar
        portalMode={portalMode}
        onPortalChange={setPortalMode}
      />

      <Routes>
        <Route
          path="/"
          element={<Dashboard portalMode={portalMode} />}
        />

        <Route
          path="/how-it-works"
          element={<HowItWorks />}
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </>
  )
}
