
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Files,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react'

import { Routes, Route, Navigate } from 'react-router-dom'

import Navbar from './components/Navbar.jsx'
import JobDescription from './components/JobDescription.jsx'
import ResumeUpload from './components/ResumeUpload.jsx'
import HowItWorks from './pages/HowItWorks.jsx'
import './App.css'

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
).replace(/\/$/, '')

// Convert file size into a readable format
const formatBytes = (bytes) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// Main screening dashboard
function Dashboard({ portalMode }) {
  const isRecruiter = portalMode === 'recruiter'
  const [jdType, setJdType] = useState('text')
  const [jdText, setJdText] = useState('')
  const [jdFile, setJdFile] = useState(null)
  const [resumes, setResumes] = useState([])
  const [notice, setNotice] = useState('')
  const [apiError, setApiError] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [results, setResults] = useState(null)
  const analysisRequestId = useRef(0)

  const jdInputRef = useRef(null)

  useEffect(() => {
    analysisRequestId.current += 1
  }, [portalMode])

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
    analysisRequestId.current += 1
    setJdType(type)
    setJdFile(null)
    setJdText('')
    setNotice('')
    setApiError('')
    setResults(null)
  }

  // Validate and store the job description file
  const handleJdFile = (file) => {
    if (!file) return

    analysisRequestId.current += 1
    const valid =
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf')

    if (!valid) {
      setNotice('Please select a PDF file for the job description.')
      return
    }

    setJdFile(file)
    setNotice('')
    setApiError('')
    setResults(null)
  }

  // Add multiple PDF resumes
  const addResumes = (incoming) => {
    analysisRequestId.current += 1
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
    } else {
      setNotice('')
    }
    setApiError('')
    setResults(null)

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
    analysisRequestId.current += 1
    setResumes((current) => current.filter((_, i) => i !== index))
    setApiError('')
    setResults(null)
  }

  // Trigger the screening process
  const handleAnalyze = async () => {
    if (!canAnalyze || isAnalyzing) return

    const requestId = ++analysisRequestId.current
    setIsAnalyzing(true)
    setNotice('')
    setApiError('')
    setResults(null)

    const formData = new FormData()
    resumes.forEach((file) => formData.append('resume', file))

    const isPdfJd = jdType === 'pdf'
    if (isPdfJd) {
      formData.append('job_description', jdFile)
    } else {
      formData.append('job_description', jdText.trim())
    }

    const role = portalMode === 'recruiter' ? 'recruiter' : 'candidate'
    const format = isPdfJd ? 'pdf' : 'text'
    const suffix = portalMode === 'recruiter' ? 'r' : 'c'

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/${role}/analyze/${format}_${suffix}`,
        {
          method: 'POST',
          body: formData,
        },
      )
      let payload
      try {
        payload = await response.json()
      } catch {
        throw new Error('The analysis API returned an unreadable response.')
      }

      if (!response.ok) {
        const detail = payload.detail || payload.message
        const message = Array.isArray(detail)
          ? detail.map((item) => item.msg).filter(Boolean).join(' ')
          : detail
        throw new Error(
          message || `Analysis failed with status ${response.status}.`,
        )
      }

      if (payload.success !== true || !Array.isArray(payload.data) || payload.data.length === 0) {
        throw new Error('The analysis API returned an unexpected response.')
      }

      if (requestId === analysisRequestId.current) {
        setResults({ portalMode, data: payload.data })
      }
    } catch (error) {
      if (requestId === analysisRequestId.current) {
        setApiError(
          {
            portalMode,
            message: error instanceof Error
              ? error.message
              : 'Unable to analyze resumes. Please try again.',
          },
        )
      }
    } finally {
      setIsAnalyzing(false)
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
              {isRecruiter ? 'AI-ASSISTED RECRUITMENT' : 'AI-ASSISTED RESUME REVIEW'}
            </div>

            <h1 className="max-w-2xl text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              {isRecruiter ? (
                <>
                  Find the right candidate,{' '}
                  <span className="text-indigo-600">faster.</span>
                </>
              ) : (
                <>
                  See how your resume fits the role{' '}
                  <span className="text-indigo-600">with confidence.</span>
                </>
              )}
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
              {isRecruiter
                ? 'Add a job description and candidate resumes. Compare each profile against the role in one screening workspace.'
                : 'Compare your resume with the job requirements, see your match score, and get personalized suggestions to strengthen your application.'}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 shadow-sm sm:self-auto">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {isRecruiter ? 'Workspace ready' : 'Ready to review'}
          </div>
        </section>

        {/* Upload sections */}
        <div className="grid items-start gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <JobDescription
            jdType={jdType}
            onTypeChange={handleJdTypeChange}
            jdText={jdText}
            onTextChange={(value) => {
              analysisRequestId.current += 1
              setJdText(value)
              setNotice('')
              setApiError('')
              setResults(null)
            }}
            jdFile={jdFile}
            onFile={handleJdFile}
            onRemoveFile={() => {
              analysisRequestId.current += 1
              setJdFile(null)
              setApiError('')
              setResults(null)
            }}
            inputRef={jdInputRef}
            formatBytes={formatBytes}
          />

          <ResumeUpload
            resumes={resumes}
            onAdd={addResumes}
            onRemove={removeResume}
            formatBytes={formatBytes}
            portalMode={portalMode}
          />
        </div>

        {/* Screening readiness section */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                {isRecruiter ? 'Ready to screen?' : 'Ready to review your match?'}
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
              disabled={!canAnalyze || isAnalyzing}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Sparkles size={17} />
              {isAnalyzing ? 'Analyzing…' : 'Analyze resumes'}
              {!isAnalyzing && <ArrowRight size={16} />}
            </button>
          </div>

          {/* Upload status */}
          <div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
            <StatusItem
              label="Job description"
              complete={jdReady}
            />

            <StatusItem
              label={isRecruiter ? 'Candidate resumes' : 'Your resumes'}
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
            <div className="mt-4 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              {notice}
            </div>
          )}

          {apiError?.portalMode === portalMode && (
            <div role="alert" className="mt-4 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {apiError.message}
            </div>
          )}
        </section>

        {results?.portalMode === portalMode && (
          <AnalysisResults results={results.data} portalMode={portalMode} />
        )}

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

function AnalysisResults({ results, portalMode }) {
  const isRecruiter = portalMode === 'recruiter'
  const summary = results[results.length - 1]
  const candidates = results.slice(0, -1)

  return (
    <section className="analysis-results" aria-live="polite">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="analysis-results__eyebrow">
            {isRecruiter ? 'Recruiter screening' : 'Candidate feedback'}
          </p>
          <h2 className="analysis-results__title">
            Analysis results
          </h2>
        </div>
        <span className="analysis-results__count">
          {candidates.length} {candidates.length === 1 ? 'resume' : 'resumes'} analyzed
        </span>
      </div>

      <SummaryCard
        title={isRecruiter ? 'Recruiter recommendation' : 'Overall feedback'}
        content={isRecruiter ? summary.comments : summary.overall_suggestions}
      />

      {isRecruiter && (
        <RankingCard items={summary.ranking_suggestions ?? []} />
      )}

      <div className="analysis-results__cards">
        {candidates.map((result, index) => {
          const candidate = isRecruiter ? result : result.responseSchema
          const suggestions = isRecruiter ? [] : result.suggestions

          return (
            <AnalysisCard
              key={`${candidate.fileName}-${index}`}
              candidate={candidate}
              suggestions={suggestions}
              isRecruiter={isRecruiter}
            />
          )
        })}
      </div>
    </section>
  )
}

function RankingCard({ items }) {
  const candidates = Array.isArray(items)
    ? items.filter((item) => typeof item === 'string' && item.trim())
    : []

  return (
    <section className="analysis-ranking">
      <h3 className="analysis-ranking__title">Suitable candidate ranking</h3>
      {candidates.length > 0 ? (
        <ol className="analysis-ranking__list">
          {candidates.map((candidate, index) => (
            <li key={`${candidate}-${index}`}>{candidate}</li>
          ))}
        </ol>
      ) : (
        <p className="analysis-ranking__empty">No suitable candidates were ranked.</p>
      )}
    </section>
  )
}

function SummaryCard({ title, content }) {
  const items = toBulletItems(content)

  return (
    <section className="analysis-summary">
      <h3 className="analysis-summary__title">{title}</h3>
      {items.length > 0 ? (
        <ul className="analysis-summary__list">
          {items.map((item, index) => (
            <li key={`${item}-${index}`}>{item}</li>
          ))}
        </ul>
      ) : (
        <p className="analysis-summary__empty">No summary was returned.</p>
      )}
    </section>
  )
}

function AnalysisCard({ candidate, suggestions, isRecruiter }) {
  const [suggestionsOpen, setSuggestionsOpen] = useState(false)
  const suggestionId = useId()

  return (
    <article className="analysis-card">
      <div className="analysis-card__header">
        <div className="analysis-card__identity">
          <h3 className="analysis-card__name">
            {candidate.name || 'Candidate'}
          </h3>
          <p className="analysis-card__filename">{candidate.fileName}</p>
        </div>
        <div className="analysis-card__scores">
          <div className="analysis-card__score">
            <span className="analysis-card__score-value analysis-card__score-value--match">
              {candidate.matching_score}%
            </span>
            <span className="analysis-card__score-label">Match</span>
          </div>
          <div className="analysis-card__score analysis-card__score--confidence">
            <span className="analysis-card__score-value">
              {candidate.confidence_level}%
            </span>
            <span className="analysis-card__score-label">Confidence</span>
          </div>
        </div>
      </div>

      <div className="analysis-card__details">
        <ResultList title="Strengths" items={candidate.pros} positive />
        <ResultList title="Areas to improve" items={candidate.cons} />
      </div>

      {!isRecruiter && (
        <div className="analysis-card__suggestions">
          <button
            type="button"
            className="suggestion-toggle"
            aria-expanded={suggestionsOpen}
            aria-controls={suggestionId}
            onClick={() => setSuggestionsOpen((open) => !open)}
          >
            <span>{suggestionsOpen ? 'Hide suggestions' : 'View suggestions'}</span>
            <ChevronDown
              size={17}
              className={`suggestion-toggle__icon${suggestionsOpen ? ' is-open' : ''}`}
              aria-hidden="true"
            />
          </button>
          <div
            id={suggestionId}
            className={`suggestion-panel${suggestionsOpen ? ' is-open' : ''}`}
            aria-hidden={!suggestionsOpen}
          >
            <div className="suggestion-panel__inner">
              {suggestions.length > 0 ? (
                <ResultList title="Resume suggestions" items={suggestions} />
              ) : (
                <p className="analysis-card__no-suggestions">
                  No resume suggestions were returned.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </article>
  )
}

function ResultList({ title, items, positive = false }) {
  const Icon = positive ? ThumbsUp : ThumbsDown

  return (
    <section className="result-list">
      <h4 className="result-list__title">
        <Icon
          size={14}
          className={positive ? 'result-list__icon--positive' : 'result-list__icon'}
          aria-hidden="true"
        />
        {title}
      </h4>
      {items.length > 0 ? (
        <ul className="result-list__items">
          {items.map((item, index) => (
            <li key={`${item}-${index}`}>
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="result-list__empty">No details provided.</p>
      )}
    </section>
  )
}

function toBulletItems(content) {
  if (Array.isArray(content)) {
    return content
      .filter((item) => typeof item === 'string')
      .map((item) => item.trim())
      .filter(Boolean)
  }

  if (typeof content !== 'string') return []

  return content
    .split(/\r?\n|(?<=[.!?])\s+/)
    .map((item) => item.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim())
    .filter(Boolean)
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
