import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { testAPI } from '../../services/api'
import Loader from '../../components/ui/Loader'
import Badge  from '../../components/ui/Badge'
import { MdCheck, MdClose, MdRemove, MdLeaderboard } from 'react-icons/md'

export default function TestResultPage() {
  const { id, attemptId } = useParams()
  const [result,  setResult]  = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    testAPI.getResult(id, attemptId)
      .then(r => {
        const d = r.data.data || {}
        setResult({ attempt: d.attempt, test: d.test })
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id, attemptId])

  if (loading) return <Loader fullscreen />
  if (!result)  return null

  const { attempt, test } = result
  const pct = attempt?.percentage || 0
  const passed = pct >= (test?.passingMarks ? (test.passingMarks / test.totalMarks) * 100 : 40)

  const scoreColor = pct >= 80 ? 'text-green-400' : pct >= 60 ? 'text-yellow-400' : 'text-red-400'
  const bgColor    = pct >= 80 ? 'from-green-900/20' : pct >= 60 ? 'from-yellow-900/20' : 'from-red-900/20'

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      {/* Score Card */}
      <div className={`card p-8 text-center bg-gradient-to-b ${bgColor} to-slate-900`}>
        <div className="text-6xl mb-4">{pct >= 80 ? '🏆' : pct >= 60 ? '👍' : '💪'}</div>
        <h1 className="text-2xl font-bold text-white mb-1">{test?.title}</h1>
        <Badge label={passed ? 'PASSED' : 'FAILED'} variant={passed ? 'green' : 'red'} className="mb-4" />
        <p className={`text-6xl font-extrabold ${scoreColor} mb-2`}>{pct.toFixed(1)}%</p>
        <p className="text-slate-400">{attempt?.score}/{attempt?.totalMarks} marks</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: <MdCheck className="text-green-400" />,  label: 'Correct',   value: attempt?.correct,   bg: 'bg-green-500/10' },
          { icon: <MdClose className="text-red-400" />,    label: 'Incorrect', value: attempt?.incorrect, bg: 'bg-red-500/10' },
          { icon: <MdRemove className="text-slate-400" />, label: 'Skipped',   value: attempt?.skipped,   bg: 'bg-slate-800' },
          { icon: <MdLeaderboard className="text-primary-400" />, label: 'Rank', value: attempt?.rank || 'N/A', bg: 'bg-primary-500/10' },
        ].map(s => (
          <div key={s.label} className={`card p-4 text-center ${s.bg}`}>
            <div className="flex justify-center text-2xl mb-1">{s.icon}</div>
            <p className="text-white font-bold text-xl">{s.value}</p>
            <p className="text-slate-400 text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Subject-wise breakdown */}
      {attempt?.subjectWise?.length > 0 && (
        <div className="card p-6">
          <h2 className="text-white font-bold mb-4">Subject-wise Performance</h2>
          <div className="space-y-4">
            {attempt.subjectWise.map(s => (
              <div key={s.subject}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-300">{s.subject}</span>
                  <span className="text-slate-400">{s.correct}/{s.attempted} correct</span>
                </div>
                <div className="bg-slate-800 rounded-full h-2">
                  <div className="bg-primary-500 h-full rounded-full" style={{ width: `${s.attempted ? (s.correct/s.attempted)*100 : 0}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Question Review */}
      {attempt?.answers?.length > 0 && test?.questions && (
        <div className="card p-6">
          <h2 className="text-white font-bold mb-4">Question Review</h2>
          <div className="space-y-5">
            {attempt.answers.map((ans, i) => {
              const q = test.questions[i]
              if (!q) return null
              return (
                <div key={i} className={`p-4 rounded-xl border ${ans.isCorrect ? 'border-green-500/20 bg-green-500/5' : ans.selectedOption === -1 ? 'border-slate-700 bg-slate-800/30' : 'border-red-500/20 bg-red-500/5'}`}>
                  <div className="flex items-start gap-2 mb-3">
                    <span className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold mt-0.5">
                      {ans.isCorrect ? <span className="text-green-400">✓</span> : ans.selectedOption === -1 ? <span className="text-slate-400">—</span> : <span className="text-red-400">✗</span>}
                    </span>
                    <p className="text-slate-200 text-sm">{q.question}</p>
                  </div>
                  <div className="ml-8 space-y-1">
                    {q.options.map((opt, j) => (
                      <p key={j} className={`text-xs px-3 py-1.5 rounded-lg ${
                        j === q.correctOption ? 'bg-green-500/20 text-green-300 font-medium' :
                        j === ans.selectedOption && !ans.isCorrect ? 'bg-red-500/20 text-red-300' :
                        'text-slate-500'
                      }`}>{['A','B','C','D'][j]}. {opt}</p>
                    ))}
                  </div>
                  {q.explanation && <p className="ml-8 mt-2 text-slate-400 text-xs italic">{q.explanation}</p>}
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <Link to={`/tests/${id}/leaderboard`} className="btn-outline flex-1 text-center py-3">Leaderboard</Link>
        <Link to="/my-courses" className="btn-primary flex-1 text-center py-3">My Courses</Link>
      </div>
    </div>
  )
}
