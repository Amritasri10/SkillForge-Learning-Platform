import { useEffect, useState } from 'react'
import { courseAPI, categoryAPI } from '../../services/api'
import { unwrapArray } from '../../utils/apiHelpers'
import Loader     from '../../components/ui/Loader'
import EmptyState from '../../components/ui/EmptyState'
import Badge      from '../../components/ui/Badge'
import Modal      from '../../components/ui/Modal'
import toast      from 'react-hot-toast'
import { MdAdd, MdEdit, MdDelete, MdSchool, MdSearch } from 'react-icons/md'

const INIT = { title: '', description: '', price: 0, discountPrice: '', level: 'beginner', language: 'Hindi', isFree: false, category: '', tags: '' }

export default function AdminCoursesPage() {
  const [courses,    setCourses]    = useState([])
  const [categories, setCategories] = useState([])
  const [loading,    setLoading]    = useState(true)
  const [search,     setSearch]     = useState('')
  const [showModal,  setShowModal]  = useState(false)
  const [editing,    setEditing]    = useState(null)
  const [form,       setForm]       = useState(INIT)
  const [saving,     setSaving]     = useState(false)

  const fetch = async () => {
    setLoading(true)
    try {
      const [c, cat] = await Promise.all([courseAPI.getAll({ limit: 50 }), categoryAPI.getAll()])
      setCourses(unwrapArray(c, 'courses'))
      setCategories(unwrapArray(cat, 'categories'))
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [])

  const openCreate = () => { setEditing(null); setForm(INIT); setShowModal(true) }
  const openEdit   = (c) => { setEditing(c); setForm({ ...c, tags: c.tags?.join(', ') || '', category: c.category?._id || c.category || '' }); setShowModal(true) }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form, price: Number(form.price), discountPrice: form.discountPrice ? Number(form.discountPrice) : undefined, tags: form.tags ? form.tags.split(',').map(t => t.trim()) : [] }
      editing ? await courseAPI.update(editing._id, payload) : await courseAPI.create(payload)
      toast.success(editing ? 'Course updated!' : 'Course created!')
      setShowModal(false)
      fetch()
    } catch (e) { toast.error(e.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this course?')) return
    try { await courseAPI.delete(id); toast.success('Deleted'); fetch() }
    catch (e) { toast.error(e.response?.data?.message || 'Delete failed') }
  }

  const filtered = courses.filter(c => !search || c.title.toLowerCase().includes(search.toLowerCase()))
  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Courses</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2"><MdAdd />Add Course</button>
      </div>

      <div className="relative max-w-sm">
        <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl" />
        <input type="text" placeholder="Search courses..." value={search} onChange={e => setSearch(e.target.value)} className="input pl-10" />
      </div>

      {loading ? <Loader /> : filtered.length === 0 ? (
        <EmptyState icon={<MdSchool />} title="No courses" action={<button onClick={openCreate} className="btn-primary">Create Course</button>} />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  {['Course', 'Price', 'Students', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left text-slate-400 text-xs font-medium px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filtered.map(c => (
                  <tr key={c._id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img src={c.thumbnail || 'https://placehold.co/48x32/1e293b/64748b?text=C'} alt="" className="w-12 h-8 rounded-lg object-cover" />
                        <div>
                          <p className="text-white text-sm font-medium">{c.title}</p>
                          <p className="text-slate-400 text-xs">{c.level} · {c.language}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      {c.isFree ? <Badge label="Free" variant="green" /> : <span className="text-white text-sm">₹{(c.discountPrice || c.price).toLocaleString()}</span>}
                    </td>
                    <td className="px-5 py-4 text-slate-300 text-sm">{c.enrolledStudents?.toLocaleString() || 0}</td>
                    <td className="px-5 py-4"><Badge label={c.isActive ? 'Active' : 'Inactive'} variant={c.isActive ? 'green' : 'red'} /></td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(c)} className="p-1.5 text-slate-400 hover:text-primary-400 hover:bg-primary-500/10 rounded-lg transition-colors"><MdEdit /></button>
                        <button onClick={() => handleDelete(c._id)} className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"><MdDelete /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Course' : 'Create Course'} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label">Title *</label>
              <input type="text" value={form.title} onChange={set('title')} className="input" required />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Description</label>
              <textarea rows={3} value={form.description} onChange={set('description')} className="input resize-none" />
            </div>
            <div>
              <label className="label">Price (₹)</label>
              <input type="number" value={form.price} onChange={set('price')} className="input" min="0" />
            </div>
            <div>
              <label className="label">Discount Price (₹)</label>
              <input type="number" value={form.discountPrice} onChange={set('discountPrice')} className="input" min="0" />
            </div>
            <div>
              <label className="label">Level</label>
              <select value={form.level} onChange={set('level')} className="input">
                {['beginner','intermediate','advanced'].map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Language</label>
              <input type="text" value={form.language} onChange={set('language')} className="input" />
            </div>
            <div>
              <label className="label">Category</label>
              <select value={form.category} onChange={set('category')} className="input">
                <option value="">Select category</option>
                {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Tags (comma-separated)</label>
              <input type="text" value={form.tags} onChange={set('tags')} className="input" placeholder="ssc,banking,maths" />
            </div>
            <div className="flex items-center gap-3">
              <input type="checkbox" id="isFree" checked={form.isFree} onChange={set('isFree')} className="w-4 h-4 rounded accent-primary-500" />
              <label htmlFor="isFree" className="text-slate-300 text-sm">Free Course</label>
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
