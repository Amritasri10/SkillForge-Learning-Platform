import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { userAPI, authAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { MdEdit, MdLock, MdSave } from 'react-icons/md'

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const [tab,     setTab]     = useState('profile')
  const [form,    setForm]    = useState({ name: user?.name || '', phone: user?.phone || '', bio: user?.bio || '' })
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [saving,  setSaving]  = useState(false)

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await userAPI.updateProfile(form)
      updateUser(res.data.data?.user || res.data.data)
      toast.success('Profile updated!')
    } catch (e) { toast.error(e.response?.data?.message || 'Update failed') }
    finally { setSaving(false) }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (pwdForm.newPassword !== pwdForm.confirm) { toast.error('Passwords do not match'); return }
    if (pwdForm.newPassword.length < 6) { toast.error('Min 6 characters'); return }
    setSaving(true)
    try {
      await authAPI.changePassword({ currentPassword: pwdForm.currentPassword, newPassword: pwdForm.newPassword })
      toast.success('Password changed!')
      setPwdForm({ currentPassword: '', newPassword: '', confirm: '' })
    } catch (e) { toast.error(e.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="card p-6 flex items-center gap-5">
        <div className="relative">
          <img src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name||'U')}&background=2563eb&color=fff&size=80`}
            alt={user?.name} className="w-20 h-20 rounded-2xl object-cover" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">{user?.name}</h1>
          <p className="text-slate-400 text-sm">{user?.email}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="badge bg-primary-500/10 text-primary-400 border border-primary-500/20 capitalize">{user?.role}</span>
            <span className="text-slate-400 text-xs">{user?.points || 0} points</span>
            <span className="text-slate-400 text-xs">🔥 {user?.streak || 0} day streak</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-800">
        {[
          { key: 'profile', icon: <MdEdit />, label: 'Edit Profile' },
          { key: 'password', icon: <MdLock />, label: 'Change Password' },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${tab === t.key ? 'border-primary-500 text-primary-400' : 'border-transparent text-slate-400 hover:text-white'}`}>
            {t.icon}{t.label}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="card p-6 space-y-5">
          <div>
            <label className="label">Full Name</label>
            <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input" />
          </div>
          <div>
            <label className="label">Phone Number</label>
            <input type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="input" />
          </div>
          <div>
            <label className="label">Bio</label>
            <textarea rows={4} value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
              placeholder="Tell us about yourself..." className="input resize-none" />
          </div>
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
            <MdSave />{saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      )}

      {tab === 'password' && (
        <form onSubmit={handleChangePassword} className="card p-6 space-y-5">
          {[
            { key: 'currentPassword', label: 'Current Password' },
            { key: 'newPassword',     label: 'New Password' },
            { key: 'confirm',         label: 'Confirm New Password' },
          ].map(f => (
            <div key={f.key}>
              <label className="label">{f.label}</label>
              <input type="password" value={pwdForm[f.key]}
                onChange={e => setPwdForm(p => ({ ...p, [f.key]: e.target.value }))}
                className="input" required placeholder="••••••••" />
            </div>
          ))}
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Changing...' : 'Change Password'}
          </button>
        </form>
      )}

      {/* Stats */}
      <div className="card p-6">
        <h2 className="text-white font-semibold mb-4">Learning Stats</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Points',    value: user?.points || 0 },
            { label: 'Streak',    value: `${user?.streak || 0}d` },
            { label: 'Completed', value: user?.completedVideos?.length || 0 },
            { label: 'Rank',      value: user?.rank || 'N/A' },
          ].map(s => (
            <div key={s.label} className="bg-slate-800 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-white">{s.value}</p>
              <p className="text-slate-400 text-xs mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
