import { useState, useRef, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import {
  MdMenu, MdClose, MdNotifications, MdDashboard,
  MdLogout, MdPerson, MdPayment, MdSchool,
} from 'react-icons/md'

export default function Navbar() {
  const { isLoggedIn, user, logout, isAdmin } = useAuth()
  const { unreadCount } = useNotifications()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen]     = useState(false)
  const [dropOpen, setDropOpen]     = useState(false)
  const dropRef = useRef(null)

  useEffect(() => {
    const handler = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = () => { logout(); navigate('/'); setDropOpen(false) }

  const navLinks = [
    { to: '/',        label: 'Home',    end: true },
    { to: '/courses', label: 'Courses' },
  ]

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center text-white font-bold text-sm">S</div>
            <div className="hidden sm:block">
              <p className="text-white font-bold text-sm leading-tight">SkillForge</p>
              <p className="text-primary-400 text-xs leading-tight">Learning Platform</p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map(l => (
              <NavLink key={l.to} to={l.to} end={l.end}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-lg text-sm font-medium transition-all ${isActive ? 'text-white bg-slate-800' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'}`
                }
              >{l.label}</NavLink>
            ))}
          </nav>

          {/* Right */}
          <div className="flex items-center gap-2">
            {isLoggedIn ? (
              <>
                {/* Notifications */}
                <Link to="/notifications" className="relative p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors">
                  <MdNotifications className="text-xl" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-white text-[10px] flex items-center justify-center font-bold">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>

                {/* User Dropdown */}
                <div className="relative" ref={dropRef}>
                  <button onClick={() => setDropOpen(!dropOpen)} className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-800 transition-colors">
                    <img
                      src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=2563eb&color=fff&size=40`}
                      alt={user?.name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <span className="hidden sm:block text-sm text-slate-300 font-medium max-w-[100px] truncate">{user?.name}</span>
                  </button>

                  {dropOpen && (
                    <div className="absolute right-0 top-full mt-2 w-56 bg-slate-800 border border-slate-700 rounded-2xl shadow-xl py-2 animate-fade-in">
                      <div className="px-4 py-2 border-b border-slate-700 mb-1">
                        <p className="text-white font-medium text-sm truncate">{user?.name}</p>
                        <p className="text-slate-400 text-xs truncate">{user?.email}</p>
                      </div>
                      {[
                        { to: '/dashboard',    icon: <MdDashboard />,  label: 'Dashboard' },
                        { to: '/my-courses',   icon: <MdSchool />,     label: 'My Courses' },
                        { to: '/profile',      icon: <MdPerson />,     label: 'Profile' },
                        { to: '/payments',     icon: <MdPayment />,    label: 'Payments' },
                        ...(isAdmin ? [{ to: '/admin', icon: <MdDashboard />, label: 'Admin Panel' }] : []),
                      ].map(item => (
                        <Link key={item.to} to={item.to} onClick={() => setDropOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-slate-300 hover:text-white hover:bg-slate-700/50 text-sm transition-colors">
                          <span className="text-base">{item.icon}</span>{item.label}
                        </Link>
                      ))}
                      <div className="border-t border-slate-700 mt-1 pt-1">
                        <button onClick={handleLogout}
                          className="flex items-center gap-3 px-4 py-2.5 text-red-400 hover:text-red-300 hover:bg-slate-700/50 text-sm transition-colors w-full">
                          <MdLogout className="text-base" />Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link to="/login"    className="btn-secondary py-2 px-4 text-sm">Login</Link>
                <Link to="/register" className="btn-primary py-2 px-4 text-sm">Sign Up</Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button className="md:hidden p-2 text-slate-400 hover:text-white" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <MdClose className="text-xl" /> : <MdMenu className="text-xl" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden py-3 border-t border-slate-800 animate-slide-down">
            {navLinks.map(l => (
              <NavLink key={l.to} to={l.to} end={l.end} onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-2.5 text-sm font-medium rounded-lg mb-0.5 ${isActive ? 'text-white bg-slate-800' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'}`
                }
              >{l.label}</NavLink>
            ))}
            {!isLoggedIn && (
              <div className="flex gap-2 pt-2">
                <Link to="/login"    className="flex-1 btn-secondary py-2 text-sm text-center" onClick={() => setMenuOpen(false)}>Login</Link>
                <Link to="/register" className="flex-1 btn-primary py-2 text-sm text-center"   onClick={() => setMenuOpen(false)}>Sign Up</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
