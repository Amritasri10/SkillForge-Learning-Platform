import { useEffect, useState } from 'react'
import { paymentAPI } from '../../services/api'
import { unwrapArray } from '../../utils/apiHelpers'
import Loader from '../../components/ui/Loader'
import Badge  from '../../components/ui/Badge'
import { format } from 'date-fns'

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [total,    setTotal]    = useState(0)

  useEffect(() => {
    paymentAPI.getAll({ limit: 50 })
      .then(r => {
        setPayments(unwrapArray(r, 'payments'))
        setTotal(r.data.data?.pagination?.total || 0)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const revenue = payments.filter(p => p.status === 'success').reduce((s, p) => s + (p.amount || 0), 0)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Payments</h1>
          <p className="text-slate-400 text-sm">{total || payments.length} transactions · ₹{revenue.toLocaleString()} revenue</p>
        </div>
      </div>

      {loading ? <Loader /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  {['Student', 'Course/Batch', 'Amount', 'Method', 'Status', 'Date'].map(h => (
                    <th key={h} className="text-left text-slate-400 text-xs font-medium px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {payments.map(p => (
                  <tr key={p._id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-5 py-4">
                      <p className="text-white text-sm font-medium">{p.student?.name || '—'}</p>
                      <p className="text-slate-400 text-xs">{p.student?.email || ''}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-300 text-sm">{p.course?.title || p.batch?.name || p.description || '—'}</td>
                    <td className="px-5 py-4">
                      {p.amount === 0 ? <span className="text-green-400 text-sm">Free</span> : <span className="text-white text-sm font-medium">₹{p.amount.toLocaleString()}</span>}
                    </td>
                    <td className="px-5 py-4 text-slate-400 text-sm capitalize">{p.paymentMethod || '—'}</td>
                    <td className="px-5 py-4"><Badge label={p.status} variant={p.status === 'success' ? 'green' : p.status === 'failed' ? 'red' : 'yellow'} /></td>
                    <td className="px-5 py-4 text-slate-400 text-sm">{format(new Date(p.createdAt), 'dd MMM yyyy')}</td>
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
