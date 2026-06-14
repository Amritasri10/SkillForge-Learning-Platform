import { Link } from 'react-router-dom'
import { MdEmail, MdPhone, MdLocationOn } from 'react-icons/md'
import { FaYoutube, FaInstagram, FaTelegram, FaTwitter } from 'react-icons/fa'

export default function Footer() {
  return (
    <footer className="bg-slate-900 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center text-white font-bold">S</div>
              <div>
                <p className="text-white font-bold leading-tight">SkillForge</p>
                <p className="text-primary-400 text-xs">Learning Platform</p>
              </div>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed mb-4">
              India's leading ed-tech platform for competitive exam preparation. Learn from the best, crack the rest.
            </p>
            <div className="flex gap-3">
              {[
                { icon: <FaYoutube />,   href: '#', color: 'hover:text-red-500' },
                { icon: <FaInstagram />, href: '#', color: 'hover:text-pink-500' },
                { icon: <FaTelegram />,  href: '#', color: 'hover:text-blue-400' },
                { icon: <FaTwitter />,   href: '#', color: 'hover:text-sky-400' },
              ].map((s, i) => (
                <a key={i} href={s.href} className={`text-slate-400 ${s.color} text-xl transition-colors`}>{s.icon}</a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              {[
                { to: '/',         label: 'Home' },
                { to: '/courses',  label: 'Courses' },
                { to: '/dashboard',label: 'Dashboard' },
                { to: '/doubts',   label: 'Doubt Forum' },
                { to: '/notes',    label: 'Study Notes' },
              ].map(l => (
                <li key={l.to}>
                  <Link to={l.to} className="text-slate-400 hover:text-primary-400 text-sm transition-colors">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Courses */}
          <div>
            <h3 className="text-white font-semibold mb-4">Popular Courses</h3>
            <ul className="space-y-2">
              {['SSC CGL', 'Banking PO', 'Railway NTPC', 'UPSC CSE', 'State PSC', 'Defence'].map(c => (
                <li key={c}>
                  <Link to={`/courses?search=${c}`} className="text-slate-400 hover:text-primary-400 text-sm transition-colors">{c}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3">
              {[
                { icon: <MdEmail />,      text: 'support@skillforge.in' },
                { icon: <MdPhone />,      text: '+91 98765 43210' },
                { icon: <MdLocationOn />, text: 'New Delhi, India' },
              ].map((c, i) => (
                <li key={i} className="flex items-start gap-2.5 text-slate-400 text-sm">
                  <span className="text-primary-400 text-base mt-0.5 flex-shrink-0">{c.icon}</span>
                  {c.text}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-slate-500 text-sm">© 2024 skillforge. All rights reserved.</p>
          <div className="flex gap-6">
            {['Privacy Policy', 'Terms of Service', 'Refund Policy'].map(t => (
              <a key={t} href="#" className="text-slate-500 hover:text-slate-300 text-sm transition-colors">{t}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
