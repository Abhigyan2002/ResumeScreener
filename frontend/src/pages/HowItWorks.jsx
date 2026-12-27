import {
  FileText,
  Upload,
  BrainCircuit,
  ChartNoAxesCombined,
  ArrowRight,
  CheckCircle2,
  BriefcaseBusiness,
  Files,
  Sparkles
} from 'lucide-react'

const steps = [
  {
    number: '01',
    title: 'Upload Job Description',
    description:
      'Provide the job description in your preferred format. You can paste plain text or upload a PDF or Excel file.',
    icon: BriefcaseBusiness,
    details: ['Plain text', 'PDF document', 'XLS / XLSX']
  },
  {
    number: '02',
    title: 'Upload Candidate Resumes',
    description:
      'Upload one or multiple candidate resumes in PDF format. All resumes will be evaluated against the same job description.',
    icon: Files,
    details: ['Multiple PDF files', 'Bulk upload', 'Individual candidate analysis']
  },
  {
    number: '03',
    title: 'Intelligent Screening',
    description:
      'The screening engine processes the job requirements and candidate profiles to evaluate their relevance to the role.',
    icon: BrainCircuit,
    details: ['Skill matching', 'Experience evaluation', 'Qualification comparison']
  },
  {
    number: '04',
    title: 'Review Candidate Scores',
    description:
      'View the candidate rankings and compare their suitability. Identify strengths and missing qualifications.',
    icon: ChartNoAxesCombined,
    details: ['Match percentage', 'Candidate ranking', 'Skill gap analysis']
  }
]

export default function HowItWorks() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8">

      {/* Header */}
      <div className="mx-auto max-w-2xl text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
          <Sparkles size={14} />
          SIMPLE. SMART. EFFICIENT.
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          How TalentLens works
        </h1>

        <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">
          From job requirements to candidate rankings, TalentLens
          simplifies the resume screening process in four steps.
        </p>
      </div>

      {/* Steps */}
      <div className="mt-14 grid gap-5 sm:grid-cols-2">
        {steps.map((step) => {
          const Icon = step.icon

          return (
            <div
              key={step.number}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Icon size={23} />
                </div>

                <span className="text-3xl font-semibold text-slate-100">
                  {step.number}
                </span>
              </div>

              <h2 className="mt-6 text-lg font-semibold text-slate-900">
                {step.title}
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                {step.description}
              </p>

              <div className="mt-5 space-y-2">
                {step.details.map((detail) => (
                  <div
                    key={detail}
                    className="flex items-center gap-2 text-xs text-slate-600"
                  >
                    <CheckCircle2 size={15} className="text-emerald-500" />
                    {detail}
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* CTA */}
      <div className="mt-10 rounded-2xl bg-indigo-600 p-8 text-center sm:p-10">
        <h2 className="text-2xl font-semibold text-white">
          Ready to find your next great hire?
        </h2>

        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-indigo-100">
          Start screening resumes and discover candidates
          who best match your requirements.
        </p>

        <a
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
        >
          Start screening
          <ArrowRight size={16} />
        </a>
      </div>

    </div>
  )
}