import { useState } from 'react'
import { Link } from 'react-router-dom'
import { authAPI } from '../../services/api'
import { MdEmail, MdLock } from 'react-icons/md'
import toast from 'react-hot-toast'

export default function ForgotPasswordPage() {
  const [step,     setStep]     = useState(1)
  const [email,    setEmail]    = useState('')
  const [otp,      setOtp]      = useState('')
  const [password, setPassword] = useState('')
  const [loading,  setLoading]  = useState(false)

  const sendOtp = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await authAPI.forgotPassword({ email })
      toast.success('OTP sent to your email')
      setStep(2)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP')
    } finally { setLoading(false) }
  }

  const resetPassword = async (e) => {
    e.preventDefault()
    if (password.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      await authAPI.resetPassword({ email, otp, newPassword: password })
      toast.success('Password reset successfully!')
      setStep(3)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-white mb-2">Reset Password</h1>
          <p className="text-slate-400">
            {step === 1 ? "Enter your email to receive an OTP" :
             step === 2 ? "Enter the OTP and your new password" :
             "Password reset successfully"}
          </p>
        </div>

        <div className="card p-8">
          {step === 1 && (
            <form onSubmit={sendOtp} className="space-y-5">
              <div>
                <label className="label">Email address</label>
                <div className="relative">
                  <MdEmail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl" />
                  <input type="email" placeholder="you@example.com" value={email}
                    onChange={e => setEmail(e.target.value)} className="input pl-10" required />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                {loading ? 'Sending...' : 'Send OTP'}
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={resetPassword} className="space-y-5">
              <div>
                <label className="label">OTP (6-digit code)</label>
                <input type="text" placeholder="123456" maxLength={6} value={otp}
                  onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="input text-center text-2xl tracking-widest" required />
              </div>
              <div>
                <label className="label">New Password</label>
                <div className="relative">
                  <MdLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl" />
                  <input type="password" placeholder="Min. 6 characters" value={password}
                    onChange={e => setPassword(e.target.value)} className="input pl-10" required />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>
          )}

          {step === 3 && (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">✓</span>
              </div>
              <p className="text-slate-300 mb-6">Your password has been reset successfully.</p>
              <Link to="/login" className="btn-primary inline-block px-8 py-3">Sign In Now</Link>
            </div>
          )}

          <p className="text-center text-slate-400 text-sm mt-6">
            <Link to="/login" className="text-primary-400 hover:text-primary-300">Back to Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
