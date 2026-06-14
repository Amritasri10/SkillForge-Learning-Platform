import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  MdDashboard, MdVideoLibrary, MdPeople, MdPayment,
  MdLiveTv, MdCategory, MdImage, MdAssignment,
  MdMenuBook, MdNote, MdMenu, MdClose, MdLogout,
  MdSchool,
} from 'react-icons/md'

const navItems = [
  { to: '/admin',            icon: <MdDashboard />,    label: 'Dashboard',   end: true },
  { to: '/admin/courses',    icon: <MdSchool />,       label: 'Courses' },
  { to: '/admin/batches',    icon: <MdMenuBook />,     label: 'Batches' },
  { to: '/admin/videos',     icon: <MdVideoLibrary />, label: 'Videos' },
  { to: '/admin/notes',      icon: <MdNote />,         label: 'Notes' },
  { to: '/admin/tests',      icon: <MdAssignment />,   label: 'Tests' },
  { to: '/admin/live',       icon: <MdLiveTv />,       label: 'Live Classes' },
  { to: '/admin/users',      icon: <MdPeople />,       label: 'Users' },
  { to: '/admin/payments',   icon: <MdPayment />,      label: 'Payments' },
  { to: '/admin/categories', icon: <MdCategory />,     label: 'Categories' },
  { to: '/admin/banners',    icon: <MdImage />,        label: 'Banners' },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate         = useNavigate()
  const [open, setOpen]  = useState(false)

  const handleLogout = () => { logout(); navigate('/') }

  const Sidebar = ({ mobile = false }) => (
    <aside className={`${mobile ? 'w-full' : 'w-64'} bg-slate-900 border-r border-slate-800 flex flex-col h-full`}>
      <div className="p-5 border-b border-slate-800 flex items-center gap-3">
        <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center text-white font-bold text-sm">T</div>
        <div>
          <p className="text-white font-bold text-sm">skillforge</p>
          <p className="text-slate-400 text-xs">Admin Panel</p>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-primary-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center gap-3 mb-3">
          <img
            src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'A')}&background=2563eb&color=fff`}
            alt={user?.name}
            className="w-9 h-9 rounded-full object-cover"
          />
          <div className="min-w-0">
            <p className="text-white text-sm font-medium truncate">{user?.name}</p>
            <p className="text-slate-400 text-xs capitalize">{user?.role}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="flex items-center gap-2 text-slate-400 hover:text-red-400 text-sm transition-colors w-full px-3 py-2 rounded-xl hover:bg-slate-800">
          <MdLogout className="text-lg" /> Logout
        </button>
      </div>
    </aside>
  )

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex flex-shrink-0">
        <Sidebar />
      </div>

      {/* Mobile Sidebar */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="flex-shrink-0 w-64"><Sidebar mobile /></div>
          <div className="flex-1 bg-black/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="lg:hidden bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center gap-3">
          <button onClick={() => setOpen(true)} className="text-slate-300 hover:text-white">
            <MdMenu className="text-2xl" />
          </button>
          <span className="text-white font-bold">Admin Panel</span>
        </header>
        <main className="flex-1 overflow-y-auto bg-slate-950 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
