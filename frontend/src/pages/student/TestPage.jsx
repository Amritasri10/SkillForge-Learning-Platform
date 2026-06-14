import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { testAPI } from '../../services/api'
import Loader from '../../components/ui/Loader'
import toast  from 'react-hot-toast'
import { MdTimer, MdChevronLeft, MdChevronRight } from 'react-icons/md'

export default function TestPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [test,      setTest]      = useState(null)
  const [answers,   setAnswers]   = useState({})
  const [current,   setCurrent]   = useState(0)
  const [timeLeft,  setTimeLeft]  = useState(0)
  const [loading,   setLoading]   = useState(true)
  const [submitting,setSubmitting]= useState(false)
  const [started,   setStarted]   = useState(false)
  const timer = useRef(null)

  useEffect(() => {
    testAPI.getById(id)
      .then(r => {
        const t = r.data.data?.test || r.data.data
        setTest(t)
        setTimeLeft((t?.duration || 60) * 60)
      })
      .catch(() => navigate(-1))
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    if (!started || timeLeft <= 0) return
    timer.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timer.current); handleSubmit(); return 0 }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timer.current)
  }, [started])

  const handleAnswer = (qIdx, optIdx) => setAnswers(a => ({ ...a, [qIdx]: optIdx }))

  const handleSubmit = async () => {
    clearInterval(timer.current)
    setSubmitting(true)
    try {
      const formatted = test.questions.map((_, i) => ({
        questionIndex: i,
        selectedOption: answers[i] !== undefined ? answers[i] : -1,
      }))
      const res = await testAPI.submit(id, { answers: formatted })
      const d = res.data.data || {}
      const attemptId = d.attemptId || d.attempt?._id
      toast.success('Test submitted!')
      navigate(`/tests/${id}/result/${attemptId}`)
    } catch (e) {
      toast.error(e.response?.data?.message || 'Submission failed')
      setSubmitting(false)
    }
  }

  if (loading) return <Loader fullscreen />
  if (!test)   return null

  const formatTime = (s) => `${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`
  const answered   = Object.keys(answers).length
  const q          = test.questions[current]

  if (!started) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center">
        <div className="card p-8 space-y-6">
          <div className="w-20 h-20 bg-purple-500/10 rounded-2xl flex items-center justify-center text-5xl mx-auto">📝</div>
          <h1 className="text-2xl font-bold text-white">{test.title}</h1>
          <div className="grid grid-cols-3 gap-4 text-sm">
            {[
              ['Questions', test.totalQuestions],
              ['Duration', `${test.duration} min`],
              ['Total Marks', test.totalMarks],
            ].map(([l, v]) => (
              <div key={l} className="bg-slate-800 rounded-xl p-3">
                <p className="text-slate-400">{l}</p>
                <p className="text-white font-bold text-lg">{v}</p>
              </div>
            ))}
          </div>
          {test.instructions?.length > 0 && (
            <div className="text-left bg-slate-800 rounded-xl p-4">
              <p className="text-slate-300 text-sm font-medium mb-2">Instructions:</p>
              <ul className="space-y-1">
                {test.instructions.map((ins, i) => <li key={i} className="text-slate-400 text-sm">• {ins}</li>)}
              </ul>
            </div>
          )}
          <button onClick={() => setStarted(true)} className="btn-primary w-full py-3 text-base">Start Test</button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 card px-5 py-3">
        <h2 className="text-white font-semibold text-sm truncate max-w-xs">{test.title}</h2>
        <div className="flex items-center gap-4">
          <span className="text-slate-400 text-sm">{answered}/{test.questions.length} answered</span>
          <div className={`flex items-center gap-1.5 font-mono font-bold px-3 py-1.5 rounded-xl ${timeLeft < 300 ? 'bg-red-500/20 text-red-400' : 'bg-slate-800 text-white'}`}>
            <MdTimer className="text-lg" />{formatTime(timeLeft)}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Question */}
        <div className="lg:col-span-3 card p-6 space-y-6">
          <div className="flex items-start gap-3">
            <span className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white text-sm font-bold flex-shrink-0">{current+1}</span>
            <p className="text-white font-medium leading-relaxed">{q.question}</p>
          </div>

          {q.imageUrl && <img src={q.imageUrl} alt="question" className="w-full max-h-48 object-contain rounded-xl" />}

          <div className="space-y-3">
            {q.options.map((opt, i) => (
              <button key={i} onClick={() => handleAnswer(current, i)}
                className={`w-full text-left px-4 py-3.5 rounded-xl border transition-all text-sm ${
                  answers[current] === i
                    ? 'border-primary-500 bg-primary-500/10 text-white'
                    : 'border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-600 hover:bg-slate-700'
                }`}>
                <span className="inline-block w-5 h-5 rounded-full border border-current mr-3 text-center text-xs leading-5 flex-shrink-0">
                  {['A','B','C','D'][i]}
                </span>
                {opt}
              </button>
            ))}
          </div>

          <div className="flex justify-between pt-2">
            <button onClick={() => setCurrent(c => Math.max(0, c-1))} disabled={current===0}
              className="btn-secondary py-2 px-4 flex items-center gap-1 text-sm disabled:opacity-40">
              <MdChevronLeft />Prev
            </button>
            {current < test.questions.length - 1 ? (
              <button onClick={() => setCurrent(c => c+1)} className="btn-primary py-2 px-4 flex items-center gap-1 text-sm">
                Next<MdChevronRight />
              </button>
            ) : (
              <button onClick={handleSubmit} disabled={submitting} className="btn-primary py-2 px-4 text-sm bg-green-600 hover:bg-green-700">
                {submitting ? 'Submitting...' : 'Submit Test'}
              </button>
            )}
          </div>
        </div>

        {/* Question Navigator */}
        <div className="card p-4">
          <p className="text-slate-400 text-xs mb-3 font-medium">QUESTION NAVIGATOR</p>
          <div className="grid grid-cols-5 lg:grid-cols-4 gap-1.5">
            {test.questions.map((_, i) => (
              <button key={i} onClick={() => setCurrent(i)}
                className={`w-8 h-8 rounded-lg text-xs font-medium transition-all ${
                  current === i ? 'bg-primary-600 text-white' :
                  answers[i] !== undefined ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                  'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}>
                {i+1}
              </button>
            ))}
          </div>
          <div className="mt-4 space-y-1.5 text-xs text-slate-400">
            <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-green-500/20 border border-green-500/30" />Answered</div>
            <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-slate-800" />Not answered</div>
          </div>
          <button onClick={handleSubmit} disabled={submitting} className="btn-primary w-full mt-4 py-2 text-sm bg-green-600 hover:bg-green-700">
            {submitting ? '...' : 'Submit'}
          </button>
        </div>
      </div>
    </div>
  )
}
