import { useEffect, useState } from 'react'
import { notesAPI, batchAPI, courseAPI } from '../../services/api'
import { unwrapArray } from '../../utils/apiHelpers'
import Loader from '../../components/ui/Loader'
import Badge  from '../../components/ui/Badge'
import Modal  from '../../components/ui/Modal'
import toast  from 'react-hot-toast'
import { MdAdd, MdEdit, MdDelete, MdSearch, MdNote, MdDownload } from 'react-icons/md'

const INIT = { title: '', description: '', fileUrl: '', fileType: 'pdf', subject: '', topic: '', isFree: false, batch: '', course: '' }

export default function AdminNotesPage() {
  const [notes,     setNotes]     = useState([])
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
      const [n, b, c] = await Promise.all([notesAPI.getAll({ limit: 50 }), batchAPI.getAll({ limit: 100 }), courseAPI.getAll({ limit: 100 })])
      setNotes(unwrapArray(n, 'notes'))
      setBatches(unwrapArray(b, 'batches'))
      setCourses(unwrapArray(c, 'courses'))
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [])

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const openCreate = () => { setEditing(null); setForm(INIT); setShowModal(true) }
  const openEdit   = (n) => { setEditing(n); setForm({ ...n, batch: n.batch?._id || n.batch || '', course: n.course?._id || n.course || '' }); setShowModal(true) }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      editing ? await notesAPI.update(editing._id, form) : await notesAPI.create(form)
      toast.success(editing ? 'Note updated!' : 'Note created!')
      setShowModal(false); fetch()
    } catch (e) { toast.error(e.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this note?')) return
    try { await notesAPI.delete(id); toast.success('Deleted'); fetch() }
    catch { toast.error('Delete failed') }
  }

  const filtered = notes.filter(n => !search || n.title.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Notes</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2"><MdAdd />Add Note</button>
      </div>
      <div className="relative max-w-sm">
        <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl" />
        <input type="text" placeholder="Search notes..." value={search} onChange={e => setSearch(e.target.value)} className="input pl-10" />
      </div>
      {loading ? <Loader /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  {['Note', 'Subject', 'Type', 'Downloads', 'Actions'].map(h => (
                    <th key={h} className="text-left text-slate-400 text-xs font-medium px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filtered.map(n => (
                  <tr key={n._id} className="hover:bg-slate-800/30">
                    <td className="px-5 py-4">
                      <p className="text-white text-sm font-medium">{n.title}</p>
                      <p className="text-slate-400 text-xs">{n.batch?.name || n.course?.title || '—'}</p>
                    </td>
                    <td className="px-5 py-4"><Badge label={n.subject || 'General'} variant="primary" /></td>
                    <td className="px-5 py-4"><Badge label={(n.fileType || 'pdf').toUpperCase()} variant="slate" /></td>
                    <td className="px-5 py-4 text-slate-300 text-sm flex items-center gap-1"><MdDownload className="text-slate-500" />{n.downloads || 0}</td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(n)} className="p-1.5 text-slate-400 hover:text-primary-400 rounded-lg transition-colors"><MdEdit /></button>
                        <button onClick={() => handleDelete(n._id)} className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg transition-colors"><MdDelete /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Note' : 'Add Note'} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2"><label className="label">Title *</label><input type="text" value={form.title} onChange={set('title')} className="input" required /></div>
            <div className="sm:col-span-2"><label className="label">File URL *</label><input type="url" value={form.fileUrl} onChange={set('fileUrl')} className="input" required placeholder="https://..." /></div>
            <div><label className="label">File Type</label><select value={form.fileType} onChange={set('fileType')} className="input">{['pdf','doc','ppt','image'].map(t => <option key={t} value={t}>{t.toUpperCase()}</option>)}</select></div>
            <div><label className="label">Subject</label><input type="text" value={form.subject} onChange={set('subject')} className="input" /></div>
            <div><label className="label">Batch</label><select value={form.batch} onChange={set('batch')} className="input"><option value="">None</option>{batches.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}</select></div>
            <div><label className="label">Course</label><select value={form.course} onChange={set('course')} className="input"><option value="">None</option>{courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}</select></div>
            <div className="flex items-center gap-3"><input type="checkbox" id="nFree" checked={form.isFree} onChange={set('isFree')} className="w-4 h-4 accent-primary-500" /><label htmlFor="nFree" className="text-slate-300 text-sm">Free</label></div>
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
