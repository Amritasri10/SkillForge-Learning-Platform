import { useEffect, useState } from 'react'
import { categoryAPI } from '../../services/api'
import { unwrapArray } from '../../utils/apiHelpers'
import Loader from '../../components/ui/Loader'
import Modal  from '../../components/ui/Modal'
import toast  from 'react-hot-toast'
import { MdAdd, MdEdit, MdDelete, MdSync } from 'react-icons/md'

const INIT = { name: '', description: '', icon: '', imageUrl: '', color: '#3b82f6', order: 0, isActive: true }

export default function AdminCategoriesPage() {
  const [cats,      setCats]      = useState([])
  const [loading,   setLoading]   = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing,   setEditing]   = useState(null)
  const [form,      setForm]      = useState(INIT)
  const [saving,    setSaving]    = useState(false)

  const fetch = async () => {
    setLoading(true)
    try { const res = await categoryAPI.getAll(); setCats(unwrapArray(res, 'categories')) }
    catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [])

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const openCreate = () => { setEditing(null); setForm(INIT); setShowModal(true) }
  const openEdit   = (c) => { setEditing(c); setForm(c); setShowModal(true) }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      editing ? await categoryAPI.update(editing._id, form) : await categoryAPI.create(form)
      toast.success(editing ? 'Category updated!' : 'Category created!')
      setShowModal(false); fetch()
    } catch (e) { toast.error(e.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this category?')) return
    try { await categoryAPI.delete(id); toast.success('Deleted'); fetch() }
    catch { toast.error('Delete failed') }
  }

  const handleSyncCounts = async () => {
    try { await categoryAPI.syncCounts(); toast.success('Counts synced!'); fetch() }
    catch { toast.error('Sync failed') }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-white">Categories</h1>
        <div className="flex gap-2">
          <button onClick={handleSyncCounts} className="btn-secondary flex items-center gap-2 text-sm"><MdSync />Sync Counts</button>
          <button onClick={openCreate} className="btn-primary flex items-center gap-2"><MdAdd />Add Category</button>
        </div>
      </div>
      {loading ? <Loader /> : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {cats.map(c => (
            <div key={c._id} className="card p-4 text-center hover:border-slate-700 transition-all">
              <div className="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center text-2xl" style={{ backgroundColor: `${c.color}20`, color: c.color }}>
                {c.imageUrl ? <img src={c.imageUrl} alt={c.name} className="w-10 h-10 object-cover rounded-lg" /> : (c.icon || '📚')}
              </div>
              <p className="text-white font-medium text-sm mb-0.5">{c.name}</p>
              <p className="text-slate-400 text-xs mb-3">{c.courseCount || 0} courses</p>
              <div className="flex justify-center gap-2">
                <button onClick={() => openEdit(c)} className="p-1.5 text-slate-400 hover:text-primary-400 rounded-lg transition-colors"><MdEdit /></button>
                <button onClick={() => handleDelete(c._id)} className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg transition-colors"><MdDelete /></button>
              </div>
            </div>
          ))}
          {cats.length === 0 && <p className="text-slate-500 col-span-5 text-center py-8">No categories yet</p>}
        </div>
      )}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Category' : 'Create Category'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div><label className="label">Name *</label><input type="text" value={form.name} onChange={set('name')} className="input" required /></div>
          <div><label className="label">Description</label><textarea rows={2} value={form.description} onChange={set('description')} className="input resize-none" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Icon (emoji)</label><input type="text" value={form.icon} onChange={set('icon')} className="input" placeholder="📚" /></div>
            <div><label className="label">Color</label><input type="color" value={form.color} onChange={set('color')} className="input h-10 p-1 cursor-pointer" /></div>
          </div>
          <div><label className="label">Image URL</label><input type="url" value={form.imageUrl} onChange={set('imageUrl')} className="input" placeholder="https://..." /></div>
          <div><label className="label">Order</label><input type="number" value={form.order} onChange={set('order')} className="input" min="0" /></div>
          <div className="flex items-center gap-3"><input type="checkbox" id="cActive" checked={form.isActive} onChange={set('isActive')} className="w-4 h-4 accent-primary-500" /><label htmlFor="cActive" className="text-slate-300 text-sm">Active</label></div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Saving...' : 'Save'}</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
