import { useEffect, useState } from 'react'
import { videoAPI, batchAPI, courseAPI } from '../../services/api'
import { unwrapArray } from '../../utils/apiHelpers'
import Loader from '../../components/ui/Loader'
import Badge  from '../../components/ui/Badge'
import Modal  from '../../components/ui/Modal'
import toast  from 'react-hot-toast'
import { MdAdd, MdEdit, MdDelete, MdSearch, MdVideoLibrary } from 'react-icons/md'

const INIT = { title: '', description: '', videoUrl: '', subject: '', topic: '', order: 0, isFree: false, batch: '', course: '', duration: 0 }

export default function AdminVideosPage() {
  const [videos,    setVideos]    = useState([])
  const [batches,   setBatches]   = useState([])
  const [courses,   setCourses]   = useState([])
  const [loading,   setLoading]   = useState(true)
  const [search,    setSearch]    = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing,   setEditing]   = useState(null)
  const [form,      setForm]      = useState(INIT)
  const [saving,    setSaving]    = useState(false)

  const fetch = async () => {
    setLoading(true)
    try {
      const [v, b, c] = await Promise.all([videoAPI.getAll({ limit: 50 }), batchAPI.getAll({ limit: 100 }), courseAPI.getAll({ limit: 100 })])
      setVideos(unwrapArray(v, 'videos'))
      setBatches(unwrapArray(b, 'batches'))
      setCourses(unwrapArray(c, 'courses'))
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [])

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const openCreate = () => { setEditing(null); setForm(INIT); setShowModal(true) }
  const openEdit   = (v) => { setEditing(v); setForm({ ...v, batch: v.batch?._id || v.batch || '', course: v.course?._id || v.course || '' }); setShowModal(true) }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form, order: Number(form.order), duration: Number(form.duration) }
      editing ? await videoAPI.update(editing._id, payload) : await videoAPI.create(payload)
      toast.success(editing ? 'Video updated!' : 'Video created!')
      setShowModal(false); fetch()
    } catch (e) { toast.error(e.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this video?')) return
    try { await videoAPI.delete(id); toast.success('Deleted'); fetch() }
    catch { toast.error('Delete failed') }
  }

  const filtered = videos.filter(v => !search || v.title.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Videos</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2"><MdAdd />Add Video</button>
      </div>
      <div className="relative max-w-sm">
        <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl" />
        <input type="text" placeholder="Search videos..." value={search} onChange={e => setSearch(e.target.value)} className="input pl-10" />
      </div>
      {loading ? <Loader /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  {['Video', 'Subject', 'Batch/Course', 'Views', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left text-slate-400 text-xs font-medium px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filtered.map(v => (
                  <tr key={v._id} className="hover:bg-slate-800/30">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img src={v.thumbnail || 'https://placehold.co/64x36/1e293b/64748b?text=V'} alt="" className="w-16 h-9 rounded-lg object-cover" />
                        <p className="text-white text-sm font-medium line-clamp-1">{v.title}</p>
                      </div>
                    </td>
                    <td className="px-5 py-4"><Badge label={v.subject || 'General'} variant="primary" /></td>
                    <td className="px-5 py-4 text-slate-400 text-sm">{v.batch?.name || v.course?.title || '—'}</td>
                    <td className="px-5 py-4 text-slate-300 text-sm">{v.views?.toLocaleString() || 0}</td>
                    <td className="px-5 py-4">{v.isFree ? <Badge label="Free" variant="green" /> : <Badge label="Paid" variant="slate" />}</td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(v)} className="p-1.5 text-slate-400 hover:text-primary-400 rounded-lg transition-colors"><MdEdit /></button>
                        <button onClick={() => handleDelete(v._id)} className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg transition-colors"><MdDelete /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Video' : 'Add Video'} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2"><label className="label">Title *</label><input type="text" value={form.title} onChange={set('title')} className="input" required /></div>
            <div className="sm:col-span-2"><label className="label">Video URL *</label><input type="url" value={form.videoUrl} onChange={set('videoUrl')} className="input" required placeholder="https://..." /></div>
            <div><label className="label">Batch</label><select value={form.batch} onChange={set('batch')} className="input"><option value="">None</option>{batches.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}</select></div>
            <div><label className="label">Course</label><select value={form.course} onChange={set('course')} className="input"><option value="">None</option>{courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}</select></div>
            <div><label className="label">Subject</label><input type="text" value={form.subject} onChange={set('subject')} className="input" placeholder="Mathematics" /></div>
            <div><label className="label">Topic</label><input type="text" value={form.topic} onChange={set('topic')} className="input" /></div>
            <div><label className="label">Duration (seconds)</label><input type="number" value={form.duration} onChange={set('duration')} className="input" min="0" /></div>
            <div><label className="label">Order</label><input type="number" value={form.order} onChange={set('order')} className="input" min="0" /></div>
            <div className="flex items-center gap-3"><input type="checkbox" id="vFree" checked={form.isFree} onChange={set('isFree')} className="w-4 h-4 accent-primary-500" /><label htmlFor="vFree" className="text-slate-300 text-sm">Free Video</label></div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Saving...' : 'Save'}</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
