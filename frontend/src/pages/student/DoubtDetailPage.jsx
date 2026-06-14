import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { doubtAPI } from '../../services/api'
import { useAuth }  from '../../context/AuthContext'
import { unwrap } from '../../utils/apiHelpers'
import Loader from '../../components/ui/Loader'
import Badge  from '../../components/ui/Badge'
import toast  from 'react-hot-toast'
import { formatDistanceToNow } from 'date-fns'
import { MdThumbUp, MdSend, MdArrowBack, MdVerified } from 'react-icons/md'

export default function DoubtDetailPage() {
  const { id } = useParams()
  const { user, isInstructor } = useAuth()
  const [doubt,   setDoubt]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [reply,   setReply]   = useState('')
  const [posting, setPosting] = useState(false)

  useEffect(() => {
    doubtAPI.getById(id)
      .then(r => setDoubt(r.data.data?.doubt || r.data.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id])

  const handleUpvote = async () => {
    try {
      await doubtAPI.upvote(id)
      const hasVoted = doubt.upvotes?.includes(user?._id)
      setDoubt(d => ({
        ...d,
        upvotes: hasVoted ? d.upvotes.filter(x => x !== user?._id) : [...(d.upvotes||[]), user?._id],
      }))
    } catch {}
  }

  const handleReply = async (e) => {
    e.preventDefault()
    if (!reply.trim()) return
    setPosting(true)
    try {
      const res = await doubtAPI.reply(id, { message: reply })
      const d = res.data.data || {}
      setDoubt(d.doubt || d)
      setReply('')
      toast.success('Reply posted!')
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to reply') }
    finally { setPosting(false) }
  }

  const handleResolve = async () => {
    try {
      await doubtAPI.resolve(id, { isResolved: true })
      setDoubt(d => ({ ...d, status: 'closed', isResolved: true }))
      toast.success('Marked as resolved')
    } catch {}
  }

  if (loading) return <Loader fullscreen />
  if (!doubt)  return null

  const isOwner = doubt.student?._id === user?._id

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <Link to="/doubts" className="flex items-center gap-2 text-slate-400 hover:text-white text-sm">
        <MdArrowBack />Back to Doubts
      </Link>

      {/* Question */}
      <div className="card p-6">
        <div className="flex items-start gap-4">
          <img src={doubt.student?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(doubt.student?.name||'S')}&background=2563eb&color=fff&size=44`}
            alt="" className="w-11 h-11 rounded-full flex-shrink-0 object-cover" />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <h1 className="text-white font-bold text-lg">{doubt.title}</h1>
              <Badge label={doubt.status} variant={doubt.status === 'answered' ? 'green' : doubt.status === 'closed' ? 'slate' : 'blue'} />
            </div>
            <p className="text-slate-300 leading-relaxed mb-4">{doubt.description}</p>
            {doubt.imageUrl && <img src={doubt.imageUrl} alt="" className="rounded-xl max-h-64 object-cover mb-4" />}
            <div className="flex items-center gap-4 text-sm text-slate-500">
              <span className="font-medium text-slate-400">{doubt.student?.name}</span>
              <span>{formatDistanceToNow(new Date(doubt.createdAt), { addSuffix: true })}</span>
              {doubt.subject && <Badge label={doubt.subject} variant="primary" />}
              <button onClick={handleUpvote}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                  doubt.upvotes?.includes(user?._id) ? 'text-primary-400 bg-primary-500/10' : 'hover:bg-slate-800'}`}>
                <MdThumbUp />{doubt.upvotes?.length || 0}
              </button>
              {(isOwner || isInstructor) && doubt.status !== 'closed' && (
                <button onClick={handleResolve} className="text-green-400 hover:text-green-300 text-xs">Mark Resolved</button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Replies */}
      {doubt.replies?.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-white font-semibold">{doubt.replies.length} {doubt.replies.length === 1 ? 'Reply' : 'Replies'}</h2>
          {doubt.replies.map((r, i) => (
            <div key={i} className={`card p-5 ${r.isInstructor ? 'border-green-500/30 bg-green-500/5' : ''}`}>
              <div className="flex gap-3">
                <img src={r.user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(r.user?.name||'U')}&background=2563eb&color=fff&size=36`}
                  alt="" className="w-9 h-9 rounded-full flex-shrink-0 object-cover" />
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-white text-sm font-medium">{r.user?.name}</span>
                    {r.isInstructor && <span className="flex items-center gap-1 text-green-400 text-xs"><MdVerified />Expert</span>}
                    <span className="text-slate-500 text-xs">{formatDistanceToNow(new Date(r.createdAt || new Date()), { addSuffix: true })}</span>
                  </div>
                  <p className="text-slate-300 text-sm leading-relaxed">{r.message}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reply Box */}
      {doubt.status !== 'closed' && (
        <div className="card p-5">
          <h3 className="text-white font-semibold mb-3">Your Reply</h3>
          <form onSubmit={handleReply} className="flex gap-3">
            <textarea rows={3} value={reply} onChange={e => setReply(e.target.value)}
              placeholder="Write your answer..." className="input resize-none flex-1" />
            <button type="submit" disabled={posting || !reply.trim()}
              className="btn-primary px-4 self-end flex items-center gap-2">
              <MdSend />{posting ? '...' : 'Reply'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
