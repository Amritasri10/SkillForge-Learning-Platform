import { useEffect, useState } from 'react'
import { paymentAPI } from '../../services/api'
import { unwrapArray } from '../../utils/apiHelpers'
import Loader     from '../../components/ui/Loader'
import EmptyState from '../../components/ui/EmptyState'
import Badge      from '../../components/ui/Badge'
import { MdPayment, MdCheck, MdClose, MdPending } from 'react-icons/md'
import { format } from 'date-fns'

const statusConfig = {
  success:  { variant: 'green',  icon: <MdCheck /> },
  pending:  { variant: 'yellow', icon: <MdPending /> },
  failed:   { variant: 'red',    icon: <MdClose /> },
  refunded: { variant: 'blue',   icon: <MdPayment /> },
}

export default function PaymentHistoryPage() {
  const [payments, setPayments] = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    paymentAPI.getHistory()
      .then(r => setPayments(unwrapArray(r, 'payments')))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loader />

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Payment History</h1>
        <p className="text-slate-400 text-sm mt-0.5">All your transactions</p>
      </div>

      {payments.length === 0 ? (
        <EmptyState icon={<MdPayment />} title="No payments yet" description="Your payment history will appear here." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  {['Course/Batch', 'Amount', 'Status', 'Method', 'Date'].map(h => (
                    <th key={h} className="text-left text-slate-400 text-xs font-medium px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {payments.map(p => {
                  const cfg = statusConfig[p.status] || statusConfig.pending
                  return (
                    <tr key={p._id} className="hover:bg-slate-800/50 transition-colors">
                      <td className="px-5 py-4">
                        <p className="text-white text-sm font-medium">{p.course?.title || p.batch?.name || p.description || 'N/A'}</p>
                        {p.receipt && <p className="text-slate-500 text-xs">{p.receipt}</p>}
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-white font-semibold">
                          {p.amount === 0 ? <span className="text-green-400">Free</span> : `₹${p.amount.toLocaleString()}`}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <Badge label={p.status} variant={cfg.variant} />
                      </td>
                      <td className="px-5 py-4 text-slate-400 text-sm capitalize">{p.paymentMethod || 'N/A'}</td>
                      <td className="px-5 py-4 text-slate-400 text-sm">
                        {p.paidAt ? format(new Date(p.paidAt), 'dd MMM yyyy') : format(new Date(p.createdAt), 'dd MMM yyyy')}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
