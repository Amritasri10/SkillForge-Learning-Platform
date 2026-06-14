import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { courseAPI, batchAPI } from '../../services/api'
import { unwrapArray } from '../../utils/apiHelpers'
import Loader     from '../../components/ui/Loader'
import EmptyState from '../../components/ui/EmptyState'
import { MdSchool, MdArrowForward } from 'react-icons/md'

export default function MyCoursesPage() {
  const [courses, setCourses] = useState([])
  const [batches, setBatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab,     setTab]     = useState('courses')

  useEffect(() => {
    Promise.all([courseAPI.getEnrolled(), batchAPI.getAll({ enrolled: true })])
      .then(([c, b]) => {
        setCourses(unwrapArray(c, 'courses'))
        setBatches(unwrapArray(b, 'batches'))
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loader />

  const items = tab === 'courses' ? courses : batches

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">My Learning</h1>
        <Link to="/courses" className="btn-outline py-2 px-4 text-sm">Browse More</Link>
      </div>

      <div className="flex gap-2">
        {['courses', 'batches'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-xl font-medium text-sm transition-all ${tab === t ? 'bg-primary-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>
            {t.charAt(0).toUpperCase() + t.slice(1)} {tab === t ? `(${items.length})` : ''}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<MdSchool />}
          title={`No ${tab} enrolled`}
          description={`You haven't enrolled in any ${tab} yet. Explore our catalog to get started.`}
          action={<Link to="/courses" className="btn-primary">Browse {tab}</Link>}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map(item => (
            <Link key={item._id} to={tab === 'courses' ? `/courses/${item._id}` : `/batches/${item._id}`}
              className="card hover:border-primary-500/50 transition-all hover:-translate-y-0.5 group">
              <img
                src={item.thumbnail || 'https://placehold.co/640x360/1e293b/64748b?text=Course'}
                alt={item.title || item.name}
                className="w-full aspect-video object-cover group-hover:opacity-90 transition-opacity"
              />
              <div className="p-4">
                <h3 className="text-white font-semibold group-hover:text-primary-400 transition-colors line-clamp-2 mb-1">
                  {item.title || item.name}
                </h3>
                {item.instructor?.name && <p className="text-slate-400 text-sm">by {item.instructor.name}</p>}
                <div className="flex items-center gap-1 text-primary-400 text-sm mt-3">
                  Continue <MdArrowForward />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
