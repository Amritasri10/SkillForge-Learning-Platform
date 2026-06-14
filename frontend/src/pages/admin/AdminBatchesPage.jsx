import { useEffect, useState } from 'react'
import { batchAPI, courseAPI, categoryAPI } from '../../services/api'
import { unwrapArray } from '../../utils/apiHelpers'
import Loader  from '../../components/ui/Loader'
import Badge   from '../../components/ui/Badge'
import Modal   from '../../components/ui/Modal'
import toast   from 'react-hot-toast'
import { MdAdd, MdEdit, MdDelete, MdMenuBook, MdSearch } from 'react-icons/md'
import { format } from 'date-fns'

const INIT = { name: '', description: '', course: '', price: 0, discountPrice: '', isFree: false, language: 'Hindi', startDate: '', endDate: '', maxStudents: '' }

export default function AdminBatchesPage() {
  const [batches,    setBatches]    = useState([])
  const [courses,    setCourses]    = useState([])
  const [loading,    setLoading]    = useState(true)
  const [search,     setSearch]     = useState('')
  const [showModal,  setShowModal]  = useState(false)
  const [editing,    setEditing]    = useState(null)
  const [form,       setForm]       = useState(INIT)
  const [saving,     setSaving]     = useState(false)

  const fetch = async () => {
    setLoading(true)
    try {
      const [b, c] = await Promise.all([batchAPI.getAll({ limit: 50 }), courseAPI.getAll({ limit: 100 })])
      setBatches(unwrapArray(b, 'batches'))
      setCourses(unwrapArray(c, 'courses'))
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [])

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const openCreate = () => { setEditing(null); setForm(INIT); setShowModal(true) }
  const openEdit   = (b) => { setEditing(b); setForm({ ...b, course: b.course?._id || b.course || '' }); setShowModal(true) }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form, price: Number(form.price), discountPrice: form.discountPrice ? Number(form.discountPrice) : undefined, maxStudents: form.maxStudents ? Number(form.maxStudents) : undefined }
      editing ? await batchAPI.update(editing._id, payload) : await batchAPI.create(payload)
      toast.success(editing ? 'Batch updated!' : 'Batch created!')
      setShowModal(false)
      fetch()
    } catch (e) { toast.error(e.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this batch?')) return
    try { await batchAPI.delete(id); toast.success('Deleted'); fetch() }
    catch { toast.error('Delete failed') }
  }

  const filtered = batches.filter(b => !search || b.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Batches</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2"><MdAdd />Add Batch</button>
      </div>
      <div className="relative max-w-sm">
        <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl" />
        <input type="text" placeholder="Search batches..." value={search} onChange={e => setSearch(e.target.value)} className="input pl-10" />
      </div>
      {loading ? <Loader /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  {['Batch', 'Course', 'Price', 'Students', 'Start Date', 'Actions'].map(h => (
                    <th key={h} className="text-left text-slate-400 text-xs font-medium px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filtered.map(b => (
                  <tr key={b._id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img src={b.thumbnail || 'https://placehold.co/48x32/1e293b/64748b?text=B'} alt="" className="w-12 h-8 rounded-lg object-cover" />
                        <p className="text-white text-sm font-medium">{b.name}</p>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-300 text-sm">{b.course?.title || '—'}</td>
                    <td className="px-5 py-4">{b.isFree ? <Badge label="Free" variant="green" /> : <span className="text-white text-sm">₹{(b.discountPrice || b.price || 0).toLocaleString()}</span>}</td>
                    <td className="px-5 py-4 text-slate-300 text-sm">{b.enrolledStudents?.length || 0}</td>
                    <td className="px-5 py-4 text-slate-400 text-sm">{b.startDate ? format(new Date(b.startDate), 'dd MMM yyyy') : '—'}</td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(b)} className="p-1.5 text-slate-400 hover:text-primary-400 rounded-lg transition-colors"><MdEdit /></button>
                        <button onClick={() => handleDelete(b._id)} className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg transition-colors"><MdDelete /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Batch' : 'Create Batch'} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label">Name *</label>
              <input type="text" value={form.name} onChange={set('name')} className="input" required />
            </div>
            <div>
              <label className="label">Course</label>
              <select value={form.course} onChange={set('course')} className="input">
                <option value="">Select course</option>
                {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
              </select>
            </div>
            <div><label className="label">Language</label><input type="text" value={form.language} onChange={set('language')} className="input" /></div>
            <div><label className="label">Price (₹)</label><input type="number" value={form.price} onChange={set('price')} className="input" min="0" /></div>
            <div><label className="label">Discount Price (₹)</label><input type="number" value={form.discountPrice} onChange={set('discountPrice')} className="input" min="0" /></div>
            <div><label className="label">Start Date</label><input type="date" value={form.startDate?.slice(0,10) || ''} onChange={set('startDate')} className="input" /></div>
            <div><label className="label">End Date</label><input type="date" value={form.endDate?.slice(0,10) || ''} onChange={set('endDate')} className="input" /></div>
            <div><label className="label">Max Students</label><input type="number" value={form.maxStudents} onChange={set('maxStudents')} className="input" min="0" /></div>
            <div className="flex items-center gap-3">
              <input type="checkbox" id="bIsFree" checked={form.isFree} onChange={set('isFree')} className="w-4 h-4 accent-primary-500" />
              <label htmlFor="bIsFree" className="text-slate-300 text-sm">Free Batch</label>
            </div>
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
