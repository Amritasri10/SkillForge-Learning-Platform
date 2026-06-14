import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { batchAPI, paymentAPI } from '../../services/api'
import { unwrap } from '../../utils/apiHelpers'
import { useAuth } from '../../context/AuthContext'
import Loader from '../../components/ui/Loader'
import Badge  from '../../components/ui/Badge'
import toast  from 'react-hot-toast'
import { format } from 'date-fns'
import { MdCalendarToday, MdPeople, MdPlayCircle, MdNote, MdAssignment, MdLiveTv, MdSchedule } from 'react-icons/md'

const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']

export default function BatchDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isLoggedIn, user, updateUser } = useAuth()
  const [batch,    setBatch]    = useState(null)
  const [content,  setContent]  = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [enrolling,setEnrolling]= useState(false)
  const [tab,      setTab]      = useState('overview')

  useEffect(() => {
    Promise.all([batchAPI.getById(id), isLoggedIn ? batchAPI.getContent(id) : Promise.resolve(null)])
      .then(([b, c]) => {
        setBatch(unwrap(b, 'batch') || unwrap(b))
        if (c) setContent(unwrap(c, 'content') || unwrap(c))
      })
      .catch(() => navigate('/courses'))
      .finally(() => setLoading(false))
  }, [id, isLoggedIn])

  const isEnrolled = user?.enrolledBatches?.includes(id)

  const handleEnroll = async () => {
    if (!isLoggedIn) { navigate('/login'); return }
    setEnrolling(true)
    try {
      if (batch.isFree) {
        await paymentAPI.enrollFree({ batchId: id })
        updateUser({ enrolledBatches: [...(user.enrolledBatches || []), id] })
        toast.success('Enrolled successfully!')
        setTab('content')
      } else {
        const orderRes = await paymentAPI.createOrder({ batchId: id, amount: batch.discountPrice || batch.price })
        const { orderId, amount, currency } = orderRes.data.data || orderRes.data
        const options = {
          key: import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount, currency, order_id: orderId,
          name: 'skillforge', description: batch.name,
          handler: async (response) => {
            await paymentAPI.verify({ razorpayOrderId: response.razorpay_order_id, razorpayPaymentId: response.razorpay_payment_id, razorpaySignature: response.razorpay_signature })
            updateUser({ enrolledBatches: [...(user.enrolledBatches || []), id] })
            toast.success('Payment successful!')
            setTab('content')
          },
          prefill: { name: user.name, email: user.email },
          theme: { color: '#2563eb' },
        }
        new window.Razorpay(options).open()
      }
    } catch (e) {
      toast.error(e.response?.data?.message || 'Enrollment failed')
    } finally {
      setEnrolling(false)
    }
  }

  if (loading) return <Loader fullscreen />
  if (!batch) return null
  const price = batch.discountPrice || batch.price

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h1 className="text-3xl font-extrabold text-white mb-3">{batch.name}</h1>
            <p className="text-slate-300 leading-relaxed mb-4">{batch.description}</p>
            <div className="flex flex-wrap gap-4 text-sm text-slate-400">
              {batch.startDate && <span className="flex items-center gap-1"><MdCalendarToday />Starts {format(new Date(batch.startDate), 'dd MMM yyyy')}</span>}
              {batch.enrolledStudents?.length > 0 && <span className="flex items-center gap-1"><MdPeople />{batch.enrolledStudents.length} enrolled</span>}
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 border-b border-slate-800 pb-0">
            {['overview', ...(isEnrolled ? ['content'] : [])].map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors capitalize ${tab === t ? 'border-primary-500 text-primary-400' : 'border-transparent text-slate-400 hover:text-white'}`}>
                {t}
              </button>
            ))}
          </div>

          {tab === 'overview' && (
            <div className="space-y-6">
              {batch.subjects?.length > 0 && (
                <div className="card p-6">
                  <h3 className="text-white font-semibold mb-3">Subjects Covered</h3>
                  <div className="flex flex-wrap gap-2">{batch.subjects.map(s => <Badge key={s} label={s} variant="primary" />)}</div>
                </div>
              )}
              {batch.schedule?.length > 0 && (
                <div className="card p-6">
                  <h3 className="text-white font-semibold mb-3 flex items-center gap-2"><MdSchedule className="text-primary-400" />Class Schedule</h3>
                  <div className="space-y-2">
                    {batch.schedule.map((s, i) => (
                      <div key={i} className="flex items-center justify-between py-2 px-3 bg-slate-800 rounded-xl">
                        <span className="text-slate-300 text-sm">{DAYS[s.day] || s.day}</span>
                        <span className="text-primary-400 text-sm font-medium">{s.time}</span>
                        {s.subject && <Badge label={s.subject} variant="slate" />}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'content' && content && (
            <div className="space-y-6">
              {content.videos?.length > 0 && (
                <div className="card p-6">
                  <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><MdPlayCircle className="text-primary-400" />Videos ({content.videos.length})</h3>
                  <div className="space-y-2">
                    {content.videos.map(v => (
                      <Link key={v._id} to={`/watch/${v._id}`}
                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-800 transition-colors group">
                        <img src={v.thumbnail || 'https://placehold.co/80x45/1e293b/64748b?text=V'} alt={v.title} className="w-20 h-11 object-cover rounded-lg flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-slate-200 text-sm font-medium group-hover:text-primary-400 truncate">{v.title}</p>
                          <p className="text-slate-400 text-xs">{v.subject} · {Math.floor((v.duration||0)/60)}m</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {content.notes?.length > 0 && (
                <div className="card p-6">
                  <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><MdNote className="text-green-400" />Notes ({content.notes.length})</h3>
                  <div className="space-y-2">
                    {content.notes.map(n => (
                      <a key={n._id} href={n.fileUrl} target="_blank" rel="noreferrer"
                        className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-800 transition-colors">
                        <span className="text-slate-200 text-sm">{n.title}</span>
                        <Badge label={n.fileType?.toUpperCase() || 'PDF'} variant="green" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
              {content.tests?.length > 0 && (
                <div className="card p-6">
                  <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><MdAssignment className="text-purple-400" />Tests ({content.tests.length})</h3>
                  <div className="space-y-2">
                    {content.tests.map(t => (
                      <Link key={t._id} to={`/tests/${t._id}`}
                        className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-800 transition-colors">
                        <div>
                          <p className="text-slate-200 text-sm font-medium">{t.title}</p>
                          <p className="text-slate-400 text-xs">{t.totalQuestions} questions · {t.duration} min</p>
                        </div>
                        <Badge label={t.type || 'test'} variant="purple" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Enroll Card */}
        <div>
          <div className="card p-6 sticky top-20">
            <img src={batch.thumbnail || 'https://placehold.co/640x360/1e293b/64748b?text=Batch'}
              alt={batch.name} className="w-full aspect-video object-cover rounded-xl mb-5" />
            <div className="mb-5">
              {batch.isFree ? <p className="text-3xl font-extrabold text-green-400">Free</p> : (
                <div className="flex items-baseline gap-3">
                  <p className="text-3xl font-extrabold text-white">₹{price.toLocaleString()}</p>
                  {batch.discountPrice && batch.discountPrice < batch.price && <p className="text-slate-500 line-through">₹{batch.price.toLocaleString()}</p>}
                </div>
              )}
            </div>
            {isEnrolled ? (
              <button onClick={() => setTab('content')} className="btn-primary w-full">View Content</button>
            ) : (
              <button onClick={handleEnroll} disabled={enrolling} className="btn-primary w-full">
                {enrolling ? 'Processing...' : batch.isFree ? 'Enroll Free' : 'Buy Now'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
