import { useEffect, useState } from 'react'
import { notesAPI } from '../../services/api'
import { unwrapArray } from '../../utils/apiHelpers'
import Loader     from '../../components/ui/Loader'
import EmptyState from '../../components/ui/EmptyState'
import Badge      from '../../components/ui/Badge'
import toast      from 'react-hot-toast'
import { MdDownload, MdNote, MdSearch, MdPictureAsPdf, MdImage } from 'react-icons/md'

const typeIcon = { pdf: <MdPictureAsPdf className="text-red-400" />, image: <MdImage className="text-blue-400" />, default: <MdNote className="text-slate-400" /> }

export default function NotesPage() {
  const [notes,   setNotes]   = useState([])
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')
  const [subject, setSubject] = useState('')

  useEffect(() => {
    notesAPI.getAll({ ...(subject && { subject }) })
      .then(r => setNotes(unwrapArray(r, 'notes')))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [subject])

  const handleDownload = async (note) => {
    try {
      await notesAPI.download(note._id)
      window.open(note.fileUrl, '_blank')
      setNotes(prev => prev.map(n => n._id === note._id ? { ...n, downloads: (n.downloads || 0) + 1 } : n))
    } catch { toast.error('Download failed') }
  }

  const filtered = notes.filter(n =>
    !search || n.title.toLowerCase().includes(search.toLowerCase()) || n.subject?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Study Notes</h1>
        <p className="text-slate-400 text-sm mt-0.5">Download PDF notes and study materials</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl" />
          <input type="text" placeholder="Search notes..." value={search}
            onChange={e => setSearch(e.target.value)} className="input pl-10" />
        </div>
        <input type="text" placeholder="Filter by subject..." value={subject}
          onChange={e => setSubject(e.target.value)} className="input w-auto min-w-[150px]" />
      </div>

      {loading ? <Loader /> : filtered.length === 0 ? (
        <EmptyState icon={<MdNote />} title="No notes found" description="Notes will appear here once added to your courses." />
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {filtered.map(n => (
            <div key={n._id} className="card p-5 hover:border-slate-700 transition-all flex gap-4">
              <div className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">
                {typeIcon[n.fileType] || typeIcon.default}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-white font-medium mb-1 truncate">{n.title}</h3>
                {n.description && <p className="text-slate-400 text-xs mb-2 line-clamp-2">{n.description}</p>}
                <div className="flex flex-wrap gap-2 mb-3">
                  {n.subject && <Badge label={n.subject} variant="primary" />}
                  {n.fileType && <Badge label={n.fileType.toUpperCase()} variant="slate" />}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 text-xs">{n.downloads || 0} downloads</span>
                  <button onClick={() => handleDownload(n)}
                    className="flex items-center gap-1.5 text-primary-400 hover:text-primary-300 text-sm font-medium transition-colors">
                    <MdDownload />Download
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
