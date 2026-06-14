import { useEffect, useState } from 'react'
import { testAPI, batchAPI, courseAPI } from '../../services/api'
import { unwrapArray } from '../../utils/apiHelpers'
import Loader from '../../components/ui/Loader'
import Badge  from '../../components/ui/Badge'
import Modal  from '../../components/ui/Modal'
import toast  from 'react-hot-toast'
import { MdAdd, MdDelete, MdAssignment, MdSearch, MdLeaderboard } from 'react-icons/md'
import { Link } from 'react-router-dom'

export default function AdminTestsPage() {
  const [tests,    setTests]    = useState([])
  const [batches,  setBatches]  = useState([])
  const [courses,  setCourses]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')
  const [showModal,setShowModal]= useState(false)
  const [saving,   setSaving]   = useState(false)
  const [form,     setForm]     = useState({ title: '', description: '', type: 'practice', subject: '', duration: 60, passingMarks: 0, isFree: false, batch: '', course: '', questions: [] })

  const fetch = async () => {
    setLoading(true)
    try {
      const [t, b, c] = await Promise.all([testAPI.getAll({ limit: 50 }), batchAPI.getAll({ limit: 100 }), courseAPI.getAll({ limit: 100 })])
      setTests(unwrapArray(t, 'tests'))
      setBatches(unwrapArray(b, 'batches'))
      setCourses(unwrapArray(c, 'courses'))
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [])

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const handleDelete = async (id) => {
    if (!confirm('Delete this test?')) return
    try { await testAPI.delete?.(id) || null; toast.success('Deleted'); fetch() }
    catch { toast.error('Delete failed or not supported via API') }
  }

  const filtered = tests.filter(t => !search || t.title.toLowerCase().includes(search.toLowerCase()))

  const handleCreate = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await testAPI.create({ ...form, duration: Number(form.duration), passingMarks: Number(form.passingMarks), questions: [] })
      toast.success('Test created! Add questions via backend.')
      setShowModal(false); fetch()
    } catch (e) { toast.error(e.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  const typeVariant = { practice: 'blue', mock: 'purple', 'previous-year': 'orange', live: 'red' }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Tests</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2"><MdAdd />Add Test</button>
      </div>
      <div className="relative max-w-sm">
        <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl" />
        <input type="text" placeholder="Search tests..." value={search} onChange={e => setSearch(e.target.value)} className="input pl-10" />
      </div>
      {loading ? <Loader /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  {['Test', 'Type', 'Questions', 'Duration', 'Attempts', 'Actions'].map(h => (
                    <th key={h} className="text-left text-slate-400 text-xs font-medium px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filtered.map(t => (
                  <tr key={t._id} className="hover:bg-slate-800/30">
                    <td className="px-5 py-4">
                      <p className="text-white text-sm font-medium">{t.title}</p>
                      {t.subject && <p className="text-slate-400 text-xs">{t.subject}</p>}
                    </td>
                    <td className="px-5 py-4"><Badge label={t.type} variant={typeVariant[t.type] || 'slate'} /></td>
                    <td className="px-5 py-4 text-slate-300 text-sm">{t.totalQuestions}</td>
                    <td className="px-5 py-4 text-slate-300 text-sm">{t.duration} min</td>
                    <td className="px-5 py-4 text-slate-300 text-sm">{t.attempts || 0}</td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <Link to={`/tests/${t._id}/leaderboard`} className="p-1.5 text-slate-400 hover:text-yellow-400 rounded-lg transition-colors"><MdLeaderboard /></Link>
                        <button onClick={() => handleDelete(t._id)} className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg transition-colors"><MdDelete /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Create Test" size="lg">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2"><label className="label">Title *</label><input type="text" value={form.title} onChange={set('title')} className="input" required /></div>
            <div><label className="label">Type</label><select value={form.type} onChange={set('type')} className="input">
              {['practice','mock','sectional','previous-year','live'].map(t => <option key={t} value={t}>{t}</option>)}
            </select></div>
            <div><label className="label">Subject</label><input type="text" value={form.subject} onChange={set('subject')} className="input" /></div>
            <div><label className="label">Duration (min)</label><input type="number" value={form.duration} onChange={set('duration')} className="input" min="1" /></div>
            <div><label className="label">Passing Marks</label><input type="number" value={form.passingMarks} onChange={set('passingMarks')} className="input" min="0" /></div>
            <div><label className="label">Batch</label><select value={form.batch} onChange={set('batch')} className="input"><option value="">None</option>{batches.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}</select></div>
            <div><label className="label">Course</label><select value={form.course} onChange={set('course')} className="input"><option value="">None</option>{courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}</select></div>
            <div className="flex items-center gap-3"><input type="checkbox" id="tFree" checked={form.isFree} onChange={set('isFree')} className="w-4 h-4 accent-primary-500" /><label htmlFor="tFree" className="text-slate-300 text-sm">Free Test</label></div>
          </div>
          <p className="text-slate-500 text-xs">Note: Add questions through the backend API or database directly after creating the test.</p>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Creating...' : 'Create Test'}</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
