import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { courseAPI, paymentAPI } from '../../services/api'
import { unwrap } from '../../utils/apiHelpers'
import { useAuth } from '../../context/AuthContext'
import Loader from '../../components/ui/Loader'
import Badge  from '../../components/ui/Badge'
import toast  from 'react-hot-toast'
import {
  MdStar, MdPeople, MdPlayCircle, MdNote, MdAssignment,
  MdLiveTv, MdCheck, MdSchool, MdTimer, MdLanguage,
} from 'react-icons/md'

export default function CourseDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isLoggedIn, user, updateUser } = useAuth()
  const [course,   setCourse]   = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [enrolling,setEnrolling]= useState(false)

  useEffect(() => {
    courseAPI.getById(id)
      .then(r => setCourse(unwrap(r, 'course') || unwrap(r)))
      .catch(() => navigate('/courses'))
      .finally(() => setLoading(false))
  }, [id])

  const isEnrolled = user?.enrolledCourses?.includes(id)

  const handleEnroll = async () => {
    if (!isLoggedIn) { navigate('/login'); return }
    setEnrolling(true)
    try {
      if (course.isFree) {
        await paymentAPI.enrollFree({ courseId: id })
        updateUser({ enrolledCourses: [...(user.enrolledCourses || []), id] })
        toast.success('Enrolled successfully!')
        navigate('/my-courses')
      } else {
        // Razorpay flow
        const orderRes = await paymentAPI.createOrder({ courseId: id, amount: course.discountPrice || course.price })
        const { orderId, amount, currency } = orderRes.data.data || orderRes.data
        const options = {
          key: import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount, currency, order_id: orderId,
          name: 'skillforge',
          description: course.title,
          image: course.thumbnail,
          handler: async (response) => {
            await paymentAPI.verify({ razorpayOrderId: response.razorpay_order_id, razorpayPaymentId: response.razorpay_payment_id, razorpaySignature: response.razorpay_signature })
            updateUser({ enrolledCourses: [...(user.enrolledCourses || []), id] })
            toast.success('Payment successful! Enrolled.')
            navigate('/my-courses')
          },
          prefill: { name: user.name, email: user.email },
          theme: { color: '#2563eb' },
        }
        const rzp = new window.Razorpay(options)
        rzp.open()
      }
    } catch (e) {
      toast.error(e.response?.data?.message || 'Enrollment failed')
    } finally {
      setEnrolling(false)
    }
  }

  if (loading) return <Loader fullscreen />
  if (!course) return null

  const price = course.discountPrice || course.price
  const hasDiscount = course.discountPrice && course.discountPrice < course.price

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          <div>
            <div className="flex flex-wrap gap-2 mb-3">
              {course.category && <Badge label={course.category.name || course.category} variant="primary" />}
              <Badge label={course.level || 'All Levels'} variant="slate" />
              {course.language && <Badge label={course.language} variant="blue" />}
            </div>
            <h1 className="text-3xl font-extrabold text-white mb-3">{course.title}</h1>
            <p className="text-slate-300 leading-relaxed">{course.description}</p>

            <div className="flex flex-wrap gap-6 mt-4 text-sm text-slate-400">
              {course.rating > 0 && <span className="flex items-center gap-1 text-yellow-400"><MdStar />{course.rating.toFixed(1)} ({course.totalRatings})</span>}
              {course.enrolledStudents > 0 && <span className="flex items-center gap-1"><MdPeople />{course.enrolledStudents.toLocaleString()} students</span>}
              {course.totalVideos > 0 && <span className="flex items-center gap-1"><MdPlayCircle />{course.totalVideos} videos</span>}
              {course.instructor?.name && <span>by <strong className="text-white">{course.instructor.name}</strong></span>}
            </div>
          </div>

          {/* Highlights */}
          {course.highlights?.length > 0 && (
            <div className="card p-6">
              <h2 className="text-white font-bold text-lg mb-4">What You'll Learn</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {course.highlights.map((h, i) => (
                  <div key={i} className="flex items-start gap-2 text-slate-300 text-sm">
                    <MdCheck className="text-green-400 mt-0.5 flex-shrink-0" />{h}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Syllabus */}
          {course.syllabus?.length > 0 && (
            <div className="card p-6">
              <h2 className="text-white font-bold text-lg mb-4">Course Syllabus</h2>
              <div className="space-y-3">
                {course.syllabus.map((s, i) => (
                  <details key={i} className="group">
                    <summary className="flex items-center gap-3 cursor-pointer py-3 px-4 bg-slate-800 rounded-xl hover:bg-slate-700 transition-colors list-none">
                      <span className="w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center text-xs text-white font-bold flex-shrink-0">{i+1}</span>
                      <span className="text-white font-medium flex-1">{s.title}</span>
                      <span className="text-slate-400 text-sm">{s.topics?.length || 0} topics</span>
                    </summary>
                    {s.topics?.length > 0 && (
                      <ul className="mt-2 ml-9 space-y-1.5">
                        {s.topics.map((t, j) => (
                          <li key={j} className="flex items-center gap-2 text-slate-400 text-sm py-1.5 px-3 rounded-lg hover:bg-slate-800/50">
                            <span className="w-1.5 h-1.5 bg-slate-500 rounded-full" />{t}
                          </li>
                        ))}
                      </ul>
                    )}
                  </details>
                ))}
              </div>
            </div>
          )}

          {/* Reviews */}
          {course.reviews?.length > 0 && (
            <div className="card p-6">
              <h2 className="text-white font-bold text-lg mb-4">Student Reviews</h2>
              <div className="space-y-4">
                {course.reviews.slice(0, 5).map((r, i) => (
                  <div key={i} className="flex gap-4">
                    <img src={r.user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(r.user?.name||'S')}&background=2563eb&color=fff&size=36`}
                      alt="" className="w-9 h-9 rounded-full flex-shrink-0 object-cover" />
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-white text-sm font-medium">{r.user?.name || 'Student'}</p>
                        <div className="flex text-yellow-400 text-xs">{[...Array(5)].map((_,j) => <MdStar key={j} className={j<r.rating?'':'opacity-30'} />)}</div>
                      </div>
                      <p className="text-slate-400 text-sm">{r.comment}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Enroll Card */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-20">
            <img src={course.thumbnail || 'https://placehold.co/640x360/1e293b/64748b?text=Course'}
              alt={course.title} className="w-full aspect-video object-cover rounded-xl mb-5" />

            <div className="mb-5">
              {course.isFree ? (
                <p className="text-3xl font-extrabold text-green-400">Free</p>
              ) : (
                <>
                  <div className="flex items-baseline gap-3">
                    <p className="text-3xl font-extrabold text-white">₹{price.toLocaleString()}</p>
                    {hasDiscount && <p className="text-slate-500 line-through text-lg">₹{course.price.toLocaleString()}</p>}
                  </div>
                  {hasDiscount && (
                    <p className="text-orange-400 text-sm font-medium mt-0.5">
                      {Math.round(((course.price - price) / course.price) * 100)}% off
                    </p>
                  )}
                </>
              )}
            </div>

            {isEnrolled ? (
              <button onClick={() => navigate('/my-courses')} className="btn-primary w-full">Go to Course</button>
            ) : (
              <button onClick={handleEnroll} disabled={enrolling} className="btn-primary w-full">
                {enrolling ? 'Processing...' : course.isFree ? 'Enroll Free' : 'Buy Now'}
              </button>
            )}

            <div className="mt-5 space-y-3 border-t border-slate-800 pt-5">
              {[
                { icon: <MdPlayCircle />, label: `${course.totalVideos || 0} video lectures` },
                { icon: <MdNote />,       label: `${course.totalNotes || 0} study notes` },
                { icon: <MdAssignment />, label: `${course.totalTests || 0} practice tests` },
                ...(course.hasLiveClasses ? [{ icon: <MdLiveTv />, label: 'Live classes included' }] : []),
                ...(course.validityDays ? [{ icon: <MdTimer />, label: `${course.validityDays} days validity` }] : []),
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-slate-300 text-sm">
                  <span className="text-primary-400">{item.icon}</span>{item.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
