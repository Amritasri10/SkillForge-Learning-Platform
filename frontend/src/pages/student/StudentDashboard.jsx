import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { dashboardAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import Loader     from '../../components/ui/Loader'
import StatsCard  from '../../components/ui/StatsCard'
import Badge      from '../../components/ui/Badge'
import { MdSchool, MdPlayCircle, MdAssignment, MdLocalFireDepartment, MdStar, MdLiveTv, MdArrowForward } from 'react-icons/md'
import { format } from 'date-fns'

export default function StudentDashboard() {
  const { user } = useAuth()
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardAPI.getStudent()
      .then(r => {
        // Student dashboard returns { user, stats, upcomingLiveClasses, recentTests }
        const d = r.data.data || {}
        setData({
          enrolledCourses:  d.user?.enrolledCourses  || [],
          enrolledBatches:  d.user?.enrolledBatches  || [],
          upcomingClasses:  d.upcomingLiveClasses     || [],
          recentAttempts:   d.recentTests             || [],
          stats:            d.stats                   || {},
        })
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loader />

  const stats = [
    { icon: <MdSchool />,     label: 'Enrolled Courses',  value: data?.enrolledCourses?.length || 0,      color: 'blue' },
    { icon: <MdPlayCircle />, label: 'Videos Completed',  value: user?.completedVideos?.length || 0,       color: 'green' },
    { icon: <MdAssignment />, label: 'Tests Attempted',   value: data?.recentAttempts?.length || 0,        color: 'purple' },
    { icon: <MdLocalFireDepartment />, label: 'Day Streak',        value: `${user?.streak || 0} days`,              color: 'orange' },
  ]

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Greeting */}
      <div className="bg-gradient-to-r from-primary-900/40 to-slate-900 rounded-2xl p-6 border border-primary-500/20">
        <div className="flex items-center gap-4">
          <img src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name||'S')}&background=2563eb&color=fff&size=64`}
            alt={user?.name} className="w-16 h-16 rounded-full object-cover" />
          <div>
            <h1 className="text-2xl font-bold text-white">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
            <p className="text-slate-400 mt-0.5">Keep up the great work. You're on a <span className="text-orange-400 font-medium">{user?.streak || 0}-day streak!</span></p>
          </div>
          <div className="ml-auto text-right hidden sm:block">
            <p className="text-3xl font-extrabold text-yellow-400">{user?.points || 0}</p>
            <p className="text-slate-400 text-xs">points earned</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => <StatsCard key={s.label} {...s} />)}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upcoming Live Classes */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-bold flex items-center gap-2"><MdLiveTv className="text-red-400" />Upcoming Classes</h2>
          </div>
          {data?.upcomingClasses?.length > 0 ? (
            <div className="space-y-3">
              {data.upcomingClasses.slice(0, 3).map(c => (
                <div key={c._id} className="flex items-center gap-3 p-3 bg-slate-800 rounded-xl">
                  <div className="w-10 h-10 bg-red-500/10 rounded-xl flex items-center justify-center text-red-400 flex-shrink-0">
                    <MdLiveTv />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{c.title}</p>
                    <p className="text-slate-400 text-xs">{format(new Date(c.scheduledAt), 'dd MMM, hh:mm a')}</p>
                  </div>
                  {c.status === 'live' && (
                    <Link to={`/live/${c._id}`} className="btn-primary py-1.5 px-3 text-xs flex-shrink-0">Join</Link>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500 text-sm py-4 text-center">No upcoming classes</p>
          )}
        </div>

        {/* Recent Test Attempts */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-bold flex items-center gap-2"><MdAssignment className="text-purple-400" />Recent Tests</h2>
          </div>
          {data?.recentAttempts?.length > 0 ? (
            <div className="space-y-3">
              {data.recentAttempts.slice(0, 3).map(a => (
                <div key={a._id} className="flex items-center gap-3 p-3 bg-slate-800 rounded-xl">
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{a.test?.title || 'Test'}</p>
                    <p className="text-slate-400 text-xs">{a.percentage?.toFixed(1)}% · {a.correct}/{a.totalQuestions} correct</p>
                  </div>
                  <Badge label={a.percentage >= 60 ? 'Pass' : 'Fail'} variant={a.percentage >= 60 ? 'green' : 'red'} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500 text-sm py-4 text-center">No tests attempted yet</p>
          )}
          <Link to="/my-courses" className="flex items-center gap-1 text-primary-400 hover:text-primary-300 text-sm mt-4">
            View all tests <MdArrowForward />
          </Link>
        </div>
      </div>

      {/* Enrolled Courses */}
      {data?.enrolledCourses?.length > 0 && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-bold">My Courses</h2>
            <Link to="/my-courses" className="text-primary-400 hover:text-primary-300 text-sm flex items-center gap-1">View all <MdArrowForward /></Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.enrolledCourses.slice(0, 3).map(c => (
              <Link key={c._id} to={`/courses/${c._id}`} className="flex gap-3 p-3 bg-slate-800 rounded-xl hover:bg-slate-700 transition-colors group">
                <img src={c.thumbnail || 'https://placehold.co/60x40/1e293b/64748b?text=C'}
                  alt={c.title} className="w-16 h-12 object-cover rounded-lg flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-white text-sm font-medium group-hover:text-primary-400 truncate">{c.title}</p>
                  <p className="text-slate-400 text-xs">{c.totalVideos} videos</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
