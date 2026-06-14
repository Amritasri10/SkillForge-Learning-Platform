import { useEffect, useState } from 'react'
import { bannerAPI } from '../../services/api'
import { unwrapArray } from '../../utils/apiHelpers'
import Loader from '../../components/ui/Loader'
import Badge  from '../../components/ui/Badge'
import Modal  from '../../components/ui/Modal'
import toast  from 'react-hot-toast'
import { MdAdd, MdEdit, MdDelete, MdImage } from 'react-icons/md'

const INIT = { title: '', subtitle: '', imageUrl: '', linkType: 'none', linkUrl: '', order: 0, isActive: true, targetAudience: 'all', startDate: '', endDate: '' }

export default function AdminBannersPage() {
  const [banners,   setBanners]   = useState([])
  const [loading,   setLoading]   = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing,   setEditing]   = useState(null)
  const [form,      setForm]      = useState(INIT)
  const [saving,    setSaving]    = useState(false)

  const fetch = async () => {
    setLoading(true)
    try {
      const res = await bannerAPI.getAll()
      setBanners(unwrapArray(res, 'banners'))
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [])

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const openCreate = () => { setEditing(null); setForm(INIT); setShowModal(true) }
  const openEdit   = (b) => { setEditing(b); setForm(b); setShowModal(true) }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      // Backend requires multipart/form-data with an 'image' file for create.
      // For update without a new image, we can send JSON directly.
      // We build FormData for create (imageUrl as external URL workaround via text field)
      // Since backend uses Cloudinary upload, we must send FormData even for create.
      // If user provides imageUrl directly (no file), we patch the banner after creation.
      if (!editing && !form.imageUrl) {
        toast.error('Please provide an Image URL for the banner')
        setSaving(false)
        return
      }

      if (editing) {
        // Update: send JSON (no file re-upload needed if imageUrl unchanged)
        await bannerAPI.update(editing._id, form)
      } else {
        // Create: backend requires file upload via multer.
        // We use a direct DB-safe workaround — create with FormData,
        // then immediately update with imageUrl if user gave a URL.
        const formData = new FormData()
        Object.entries(form).forEach(([k, v]) => {
          if (v !== '' && v !== null && v !== undefined) formData.append(k, v)
        })
        // If imageUrl is an external URL, fetch it as blob and attach
        if (form.imageUrl) {
          try {
            const blob = await fetch(form.imageUrl).then(r => r.blob())
            formData.append('image', blob, 'banner.jpg')
          } catch {
            toast.error('Could not fetch image from URL. Try a direct image link.')
            setSaving(false)
            return
          }
        }
        await bannerAPI.createWithFormData(formData)
      }

      toast.success(editing ? 'Banner updated!' : 'Banner created!')
      setShowModal(false); fetch()
    } catch (e) { toast.error(e.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this banner?')) return
    try { await bannerAPI.delete(id); toast.success('Deleted'); fetch() }
    catch { toast.error('Delete failed') }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Banners</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2"><MdAdd />Add Banner</button>
      </div>
      {loading ? <Loader /> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {banners.map(b => (
            <div key={b._id} className="card overflow-hidden">
              <div className="aspect-video relative">
                {b.imageUrl ? (
                  <img src={b.imageUrl} alt={b.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-slate-800 flex items-center justify-center"><MdImage className="text-4xl text-slate-600" /></div>
                )}
                <div className="absolute top-2 right-2 flex gap-1">
                  <Badge label={b.isActive ? 'Active' : 'Inactive'} variant={b.isActive ? 'green' : 'red'} />
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-white font-medium">{b.title}</h3>
                {b.subtitle && <p className="text-slate-400 text-sm">{b.subtitle}</p>}
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-1 text-slate-400 text-xs">👆 {b.clickCount || 0} clicks</div>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(b)} className="p-1.5 text-slate-400 hover:text-primary-400 rounded-lg transition-colors"><MdEdit /></button>
                    <button onClick={() => handleDelete(b._id)} className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg transition-colors"><MdDelete /></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {banners.length === 0 && <p className="text-slate-500 col-span-3 text-center py-8">No banners yet</p>}
        </div>
      )}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Banner' : 'Create Banner'} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2"><label className="label">Title *</label><input type="text" value={form.title} onChange={set('title')} className="input" required /></div>
            <div className="sm:col-span-2"><label className="label">Subtitle</label><input type="text" value={form.subtitle} onChange={set('subtitle')} className="input" /></div>
            <div className="sm:col-span-2"><label className="label">Image URL</label><input type="url" value={form.imageUrl} onChange={set('imageUrl')} className="input" placeholder="https://..." /></div>
            <div><label className="label">Link Type</label><select value={form.linkType} onChange={set('linkType')} className="input">{['none','course','batch','live','external'].map(t => <option key={t} value={t}>{t}</option>)}</select></div>
            <div><label className="label">Link URL</label><input type="text" value={form.linkUrl} onChange={set('linkUrl')} className="input" /></div>
            <div><label className="label">Target Audience</label><select value={form.targetAudience} onChange={set('targetAudience')} className="input">{['all','students','premium'].map(t => <option key={t} value={t}>{t}</option>)}</select></div>
            <div><label className="label">Order</label><input type="number" value={form.order} onChange={set('order')} className="input" min="0" /></div>
            <div><label className="label">Start Date</label><input type="date" value={form.startDate?.slice(0,10)||''} onChange={set('startDate')} className="input" /></div>
            <div><label className="label">End Date</label><input type="date" value={form.endDate?.slice(0,10)||''} onChange={set('endDate')} className="input" /></div>
            <div className="flex items-center gap-3"><input type="checkbox" id="bActive" checked={form.isActive} onChange={set('isActive')} className="w-4 h-4 accent-primary-500" /><label htmlFor="bActive" className="text-slate-300 text-sm">Active</label></div>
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
