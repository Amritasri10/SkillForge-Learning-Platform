import { useEffect, useState } from 'react'
import { dashboardAPI } from '../../services/api'
import Loader    from '../../components/ui/Loader'
import StatsCard from '../../components/ui/StatsCard'
import Badge     from '../../components/ui/Badge'
import { MdPeople, MdSchool, MdPlayCircle, MdPayment, MdLiveTv, MdTrendingUp } from 'react-icons/md'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { format } from 'date-fns'

export default function AdminDashboard() {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardAPI.getAdmin()
      .then(r => {
        // Admin dashboard returns { stats, recentUsers, recentPayments, liveNow }
        const d = r.data.data || {}
        setData({
          ...d.stats,
          recentUsers:    d.recentUsers    || [],
          recentPayments: d.recentPayments || [],
          liveNow:        d.liveNow?.length || 0,
        })
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loader />
  if (!data)   return null

  const stats = [
    { icon: <MdPeople />,     label: 'Total Users',    value: data.totalUsers?.toLocaleString()    || 0, color: 'blue',   trend: 12 },
    { icon: <MdSchool />,     label: 'Total Courses',  value: data.totalCourses                    || 0, color: 'green' },
    { icon: <MdPlayCircle />, label: 'Total Videos',   value: data.totalVideos                     || 0, color: 'purple' },
    { icon: <MdPayment />,    label: 'Total Revenue',  value: `₹${(data.totalRevenue || 0).toLocaleString()}`, color: 'orange', trend: 8 },
    { icon: <MdPeople />,     label: 'Students',       value: data.totalStudents                   || 0, color: 'blue' },
    { icon: <MdLiveTv />,     label: 'Live Now',       value: data.liveNow                         || 0, color: 'red' },
  ]

  const revenueData = data.recentPayments?.slice(-7).map((p, i) => ({
    date: format(new Date(p.paidAt || p.createdAt), 'dd MMM'),
    revenue: p.amount || 0,
  })) || []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 text-sm">Platform overview and analytics</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {stats.map(s => <StatsCard key={s.label} {...s} />)}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        {revenueData.length > 0 && (
          <div className="card p-6">
            <h2 className="text-white font-bold mb-4 flex items-center gap-2"><MdTrendingUp className="text-green-400" />Recent Revenue</h2>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fill="url(#colorRevenue)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Recent Users */}
        <div className="card p-6">
          <h2 className="text-white font-bold mb-4">Recent Users</h2>
          {data.recentUsers?.length > 0 ? (
            <div className="space-y-3">
              {data.recentUsers.slice(0, 5).map(u => (
                <div key={u._id} className="flex items-center gap-3">
                  <img src={u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=2563eb&color=fff&size=36`}
                    alt={u.name} className="w-9 h-9 rounded-full object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{u.name}</p>
                    <p className="text-slate-400 text-xs truncate">{u.email}</p>
                  </div>
                  <Badge label={u.role} variant={u.role === 'admin' ? 'red' : u.role === 'instructor' ? 'purple' : 'slate'} />
                </div>
              ))}
            </div>
          ) : <p className="text-slate-500 text-sm">No recent users</p>}
        </div>
      </div>

      {/* Recent Payments */}
      {data.recentPayments?.length > 0 && (
        <div className="card p-6">
          <h2 className="text-white font-bold mb-4">Recent Payments</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  {['Student', 'Course/Batch', 'Amount', 'Status', 'Date'].map(h => (
                    <th key={h} className="text-left text-slate-400 text-xs font-medium px-4 py-2">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {data.recentPayments.slice(0, 5).map(p => (
                  <tr key={p._id} className="hover:bg-slate-800/30">
                    <td className="px-4 py-3 text-slate-300 text-sm">{p.student?.name || 'N/A'}</td>
                    <td className="px-4 py-3 text-slate-300 text-sm">{p.course?.title || p.batch?.name || 'N/A'}</td>
                    <td className="px-4 py-3 text-white text-sm font-medium">
                      {p.amount === 0 ? <span className="text-green-400">Free</span> : `₹${p.amount}`}
                    </td>
                    <td className="px-4 py-3"><Badge label={p.status} variant={p.status === 'success' ? 'green' : p.status === 'failed' ? 'red' : 'yellow'} /></td>
                    <td className="px-4 py-3 text-slate-400 text-sm">{format(new Date(p.createdAt), 'dd MMM yyyy')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
