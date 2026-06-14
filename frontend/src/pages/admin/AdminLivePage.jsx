import { useEffect, useState } from 'react'
import { liveAPI, batchAPI, courseAPI } from '../../services/api'
import { unwrapArray } from '../../utils/apiHelpers'
import Loader from '../../components/ui/Loader'
import Badge  from '../../components/ui/Badge'
import Modal  from '../../components/ui/Modal'
import toast  from 'react-hot-toast'
import { MdAdd, MdPlayArrow, MdStop, MdLiveTv, MdSearch } from 'react-icons/md'
import { format } from 'date-fns'

const INIT = { title: '', description: '', scheduledAt: '', duration: 60, batch: '', course: '', subject: '', isFree: true, chatEnabled: true }

export default function AdminLivePage() {
  const [classes,   setClasses]   = useState([])
  const [batches,   setBatches]   = useState([])
  const [courses,   setCourses]   = useState([])
  const [loading,   setLoading]   = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [saving,    setSaving]    = useState(false)
  const [form,      setForm]      = useState(INIT)

  const fetch = async () => {
    setLoading(true)
    try {
      const [l, b, c] = await Promise.all([liveAPI.getAll(), batchAPI.getAll({ limit: 100 }), courseAPI.getAll({ limit: 100 })])
      setClasses(unwrapArray(l, 'liveClasses'))
      setBatches(unwrapArray(b, 'batches'))
      setCourses(unwrapArray(c, 'courses'))
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [])

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const handleCreate = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await liveAPI.create({ ...form, duration: Number(form.duration) })
      toast.success('Live class scheduled!')
      setShowModal(false); fetch()
    } catch (e) { toast.error(e.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  const handleStart = async (id) => {
    try { await liveAPI.start(id); toast.success('Class started!'); fetch() }
    catch (e) { toast.error(e.response?.data?.message || 'Failed') }
  }

  const handleEnd = async (id) => {
    try { await liveAPI.end(id); toast.success('Class ended'); fetch() }
    catch (e) { toast.error(e.response?.data?.message || 'Failed') }
  }

  const statusVariant = { scheduled: 'blue', live: 'red', ended: 'slate', cancelled: 'yellow' }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Live Classes</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2"><MdAdd />Schedule Class</button>
      </div>

      {loading ? <Loader /> : (
        <div className="grid gap-4">
          {classes.map(c => (
            <div key={c._id} className="card p-5">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 ${c.status === 'live' ? 'bg-red-500/20 text-red-400 animate-pulse' : 'bg-slate-800 text-slate-400'}`}>
                    <MdLiveTv />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-white font-semibold">{c.title}</h3>
                      <Badge label={c.status} variant={statusVariant[c.status]} />
                    </div>
                    <p className="text-slate-400 text-sm">{c.description}</p>
                    <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-500">
                      {c.scheduledAt && <span>📅 {format(new Date(c.scheduledAt), 'dd MMM yyyy, hh:mm a')}</span>}
                      {c.subject && <span>📚 {c.subject}</span>}
                      <span>👥 {c.currentViewers || 0} viewers</span>
                      {c.roomId && <span className="font-mono text-slate-600">Room: {c.roomId.slice(0, 8)}...</span>}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  {c.status === 'scheduled' && (
                    <button onClick={() => handleStart(c._id)} className="btn-primary py-1.5 px-3 text-sm flex items-center gap-1">
                      <MdPlayArrow />Start
                    </button>
                  )}
                  {c.status === 'live' && (
                    <button onClick={() => handleEnd(c._id)} className="bg-red-600 hover:bg-red-700 text-white font-semibold px-3 py-1.5 rounded-xl text-sm flex items-center gap-1 transition-all">
                      <MdStop />End
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
          {classes.length === 0 && <p className="text-slate-500 text-center py-8">No live classes scheduled</p>}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Schedule Live Class" size="lg">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2"><label className="label">Title *</label><input type="text" value={form.title} onChange={set('title')} className="input" required /></div>
            <div className="sm:col-span-2"><label className="label">Description</label><textarea rows={2} value={form.description} onChange={set('description')} className="input resize-none" /></div>
            <div><label className="label">Scheduled At *</label><input type="datetime-local" value={form.scheduledAt} onChange={set('scheduledAt')} className="input" required /></div>
            <div><label className="label">Duration (min)</label><input type="number" value={form.duration} onChange={set('duration')} className="input" min="1" /></div>
            <div><label className="label">Subject</label><input type="text" value={form.subject} onChange={set('subject')} className="input" /></div>
            <div><label className="label">Batch</label><select value={form.batch} onChange={set('batch')} className="input"><option value="">None</option>{batches.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}</select></div>
            <div className="flex items-center gap-3"><input type="checkbox" id="lFree" checked={form.isFree} onChange={set('isFree')} className="w-4 h-4 accent-primary-500" /><label htmlFor="lFree" className="text-slate-300 text-sm">Free</label></div>
            <div className="flex items-center gap-3"><input type="checkbox" id="lChat" checked={form.chatEnabled} onChange={set('chatEnabled')} className="w-4 h-4 accent-primary-500" /><label htmlFor="lChat" className="text-slate-300 text-sm">Enable Chat</label></div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Scheduling...' : 'Schedule'}</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
