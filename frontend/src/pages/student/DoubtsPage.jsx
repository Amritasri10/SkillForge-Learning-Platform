import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { doubtAPI } from '../../services/api'
import { unwrapArray } from '../../utils/apiHelpers'
import Loader     from '../../components/ui/Loader'
import EmptyState from '../../components/ui/EmptyState'
import Badge      from '../../components/ui/Badge'
import Modal      from '../../components/ui/Modal'
import toast      from 'react-hot-toast'
import { MdAdd, MdThumbUp, MdQuestionAnswer, MdSearch } from 'react-icons/md'
import { formatDistanceToNow } from 'date-fns'

export default function DoubtsPage() {
  const [doubts,  setDoubts]  = useState([])
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')
  const [status,  setStatus]  = useState('')
  const [showNew, setShowNew] = useState(false)
  const [form,    setForm]    = useState({ title: '', description: '', subject: '' })
  const [posting, setPosting] = useState(false)

  const fetch = async () => {
    setLoading(true)
    try {
      const res = await doubtAPI.getAll({ ...(search && { search }), ...(status && { status }) })
      setDoubts(unwrapArray(res, 'doubts'))
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [search, status])

  const handlePost = async (e) => {
    e.preventDefault()
    if (!form.title || !form.description) { toast.error('Fill in all fields'); return }
    setPosting(true)
    try {
      await doubtAPI.create(form)
      toast.success('Doubt posted!')
      setShowNew(false)
      setForm({ title: '', description: '', subject: '' })
      fetch()
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to post') }
    finally { setPosting(false) }
  }

  const statusVariant = { open: 'blue', answered: 'green', closed: 'slate' }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Doubt Forum</h1>
          <p className="text-slate-400 text-sm mt-0.5">Ask questions, get answers from experts</p>
        </div>
        <button onClick={() => setShowNew(true)} className="btn-primary flex items-center gap-2">
          <MdAdd />Ask Doubt
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl" />
          <input type="text" placeholder="Search doubts..." value={search}
            onChange={e => setSearch(e.target.value)} className="input pl-10" />
        </div>
        <select value={status} onChange={e => setStatus(e.target.value)} className="input w-auto">
          <option value="">All Status</option>
          <option value="open">Open</option>
          <option value="answered">Answered</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {loading ? <Loader /> : doubts.length === 0 ? (
        <EmptyState icon={<MdQuestionAnswer />} title="No doubts yet" description="Be the first to ask a question!" />
      ) : (
        <div className="space-y-3">
          {doubts.map(d => (
            <Link key={d._id} to={`/doubts/${d._id}`}
              className="card p-5 hover:border-slate-600 transition-all block group">
              <div className="flex items-start gap-4">
                <img src={d.student?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(d.student?.name||'S')}&background=2563eb&color=fff&size=36`}
                  alt="" className="w-10 h-10 rounded-full flex-shrink-0 object-cover" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2 flex-wrap mb-1">
                    <h3 className="text-white font-medium group-hover:text-primary-400 transition-colors">{d.title}</h3>
                    <Badge label={d.status} variant={statusVariant[d.status] || 'slate'} />
                  </div>
                  <p className="text-slate-400 text-sm line-clamp-2 mb-2">{d.description}</p>
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span>{d.student?.name}</span>
                    <span>{formatDistanceToNow(new Date(d.createdAt), { addSuffix: true })}</span>
                    {d.subject && <Badge label={d.subject} variant="primary" />}
                    <span className="flex items-center gap-1"><MdThumbUp />{d.upvotes?.length || 0}</span>
                    <span className="flex items-center gap-1"><MdQuestionAnswer />{d.replies?.length || 0}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* New Doubt Modal */}
      <Modal isOpen={showNew} onClose={() => setShowNew(false)} title="Ask a Doubt">
        <form onSubmit={handlePost} className="space-y-4">
          <div>
            <label className="label">Title *</label>
            <input type="text" placeholder="Brief description of your doubt..." value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="input" required />
          </div>
          <div>
            <label className="label">Description *</label>
            <textarea rows={5} placeholder="Explain your doubt in detail..." value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="input resize-none" required />
          </div>
          <div>
            <label className="label">Subject (optional)</label>
            <input type="text" placeholder="e.g. Mathematics, Reasoning..." value={form.subject}
              onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} className="input" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowNew(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={posting} className="btn-primary flex-1">{posting ? 'Posting...' : 'Post Doubt'}</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
