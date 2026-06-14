import { useEffect, useState } from 'react'
import { userAPI } from '../../services/api'
import { unwrapArray } from '../../utils/apiHelpers'
import Loader from '../../components/ui/Loader'
import Badge  from '../../components/ui/Badge'
import { MdSearch, MdPeople } from 'react-icons/md'
import { format } from 'date-fns'

export default function AdminUsersPage() {
  const [users,   setUsers]   = useState([])
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')
  const [role,    setRole]    = useState('')
  const [page,    setPage]    = useState(1)
  const [total,   setTotal]   = useState(0)

  const fetch = async () => {
    setLoading(true)
    try {
      const res = await userAPI.getAll({ page, limit: 15, ...(role && { role }) })
      setUsers(unwrapArray(res, 'users'))
      setTotal(res.data.data?.pagination?.total || res.data.data?.users?.length || 0)
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [page, role])

  const filtered = users.filter(u => !search || u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))

  const roleVariant = { admin: 'red', instructor: 'purple', student: 'slate' }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Users</h1>
          <p className="text-slate-400 text-sm">{total} total users</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl" />
          <input type="text" placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} className="input pl-10" />
        </div>
        <select value={role} onChange={e => { setRole(e.target.value); setPage(1) }} className="input w-auto">
          <option value="">All Roles</option>
          <option value="student">Students</option>
          <option value="instructor">Instructors</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {loading ? <Loader /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  {['User', 'Role', 'Phone', 'Enrolled', 'Points', 'Joined'].map(h => (
                    <th key={h} className="text-left text-slate-400 text-xs font-medium px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filtered.map(u => (
                  <tr key={u._id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img src={u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=2563eb&color=fff&size=36`}
                          alt="" className="w-9 h-9 rounded-full object-cover" />
                        <div>
                          <p className="text-white text-sm font-medium">{u.name}</p>
                          <p className="text-slate-400 text-xs">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4"><Badge label={u.role} variant={roleVariant[u.role] || 'slate'} /></td>
                    <td className="px-5 py-4 text-slate-300 text-sm">{u.phone || '—'}</td>
                    <td className="px-5 py-4 text-slate-300 text-sm">{u.enrolledCourses?.length || 0} courses</td>
                    <td className="px-5 py-4 text-yellow-400 text-sm font-medium">{u.points || 0}</td>
                    <td className="px-5 py-4 text-slate-400 text-sm">{format(new Date(u.createdAt), 'dd MMM yyyy')}</td>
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
