import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { courseAPI, bannerAPI, categoryAPI, batchAPI } from '../../services/api'
import { unwrapArray } from '../../utils/apiHelpers'
import CourseCard from '../../components/cards/CourseCard'
import BatchCard  from '../../components/cards/BatchCard'
import Loader     from '../../components/ui/Loader'
import {
  MdPlayCircle, MdPeople, MdStar, MdArrowForward,
  MdSchool, MdLiveTv, MdAssignment, MdHeadset,
} from 'react-icons/md'

const FEATURES = [
  { icon: <MdPlayCircle />,  title: 'Recorded Lectures',  desc: 'High-quality video lectures from expert faculty available 24/7.',   color: 'blue' },
  { icon: <MdLiveTv />,      title: 'Live Classes',       desc: 'Interactive live sessions with real-time Q&A and polls.',            color: 'green' },
  { icon: <MdAssignment />,  title: 'Practice Tests',     desc: 'Mock tests with detailed analysis and all-India rank.',              color: 'purple' },
  { icon: <MdHeadset />,     title: 'Doubt Support',      desc: '24/7 doubt resolution by expert instructors.',                       color: 'orange' },
]

const colorMap = {
  blue:   'bg-blue-500/10 text-blue-400',
  green:  'bg-green-500/10 text-green-400',
  purple: 'bg-purple-500/10 text-purple-400',
  orange: 'bg-orange-500/10 text-orange-400',
}

export default function HomePage() {
  const [courses,    setCourses]    = useState([])
  const [batches,    setBatches]    = useState([])
  const [categories, setCategories] = useState([])
  const [banners,    setBanners]    = useState([])
  const [loading,    setLoading]    = useState(true)
  const [bannerIdx,  setBannerIdx]  = useState(0)

  useEffect(() => {
    Promise.all([
      courseAPI.getAll({ limit: 6 }),
      batchAPI.getAll({ limit: 6 }),
      categoryAPI.getAll(),
      bannerAPI.getActive(),
    ]).then(([c, b, cat, ban]) => {
      setCourses(unwrapArray(c, 'courses'))
      setBatches(unwrapArray(b, 'batches'))
      setCategories(unwrapArray(cat, 'categories'))
      setBanners(unwrapArray(ban, 'banners'))
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (banners.length < 2) return
    const t = setInterval(() => setBannerIdx(i => (i + 1) % banners.length), 5000)
    return () => clearInterval(t)
  }, [banners.length])

  if (loading) return <Loader fullscreen />

  const activeBanner = banners[bannerIdx]

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative min-h-[80vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-primary-950/20 to-slate-950" />
        {activeBanner?.imageUrl ? (
          <img src={activeBanner.imageUrl} alt={activeBanner.title} className="absolute inset-0 w-full h-full object-cover opacity-20" />
        ) : (
          <div className="absolute inset-0">
            {[...Array(20)].map((_, i) => (
              <div key={i} className="absolute rounded-full bg-primary-500/5 animate-pulse-slow"
                style={{ width: `${Math.random()*300+50}px`, height: `${Math.random()*300+50}px`, top: `${Math.random()*100}%`, left: `${Math.random()*100}%`, animationDelay: `${Math.random()*3}s` }} />
            ))}
          </div>
        )}

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-primary-500/10 border border-primary-500/20 rounded-full px-4 py-1.5 text-primary-400 text-sm font-medium mb-6">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            India's #1 Govt Exam Preparation Platform
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-white mb-6 leading-tight">
            {activeBanner?.title || 'Crack Your'}<br />
            <span className="bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
              {activeBanner?.subtitle || 'Dream Job'}
            </span>
          </h1>
          <p className="text-slate-300 text-lg md:text-xl max-w-2xl mx-auto mb-10">
            Expert faculty, structured curriculum, and proven results. Join lakhs of students achieving their dreams.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/courses" className="btn-primary text-base px-8 py-3.5 flex items-center gap-2 justify-center">
              Explore Courses <MdArrowForward />
            </Link>
            <Link to="/register" className="btn-secondary text-base px-8 py-3.5">Start Free Today</Link>
          </div>

          <div className="flex flex-wrap justify-center gap-8 mt-14">
            {[['1L+', 'Students'], ['500+', 'Videos'], ['50+', 'Courses'], ['4.8★', 'Rating']].map(([v, l]) => (
              <div key={l} className="text-center">
                <p className="text-3xl font-extrabold text-white">{v}</p>
                <p className="text-slate-400 text-sm">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="py-16 bg-slate-900/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="section-title text-center mb-10">Browse by Category</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {categories.map(cat => (
                <Link key={cat._id} to={`/courses?category=${cat._id}`}
                  className="card p-4 text-center hover:border-primary-500/50 transition-all hover:-translate-y-0.5 group">
                  {cat.imageUrl ? (
                    <img src={cat.imageUrl} alt={cat.name} className="w-12 h-12 rounded-xl object-cover mx-auto mb-3" />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-primary-500/10 flex items-center justify-center text-2xl mx-auto mb-3 group-hover:bg-primary-500/20 transition-colors">
                      {cat.icon || '📚'}
                    </div>
                  )}
                  <p className="text-white text-sm font-medium group-hover:text-primary-400 transition-colors">{cat.name}</p>
                  {cat.courseCount > 0 && <p className="text-slate-500 text-xs mt-0.5">{cat.courseCount} courses</p>}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Features */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-title mb-3">Everything You Need to Succeed</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">A complete learning ecosystem designed for competitive exam aspirants.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map(f => (
              <div key={f.title} className="card p-6 hover:border-slate-700 transition-all">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4 ${colorMap[f.color]}`}>{f.icon}</div>
                <h3 className="text-white font-semibold mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Courses */}
      {courses.length > 0 && (
        <section className="py-16 bg-slate-900/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="section-title">Popular Courses</h2>
                <p className="text-slate-400 mt-1">Curated content by top educators</p>
              </div>
              <Link to="/courses" className="btn-outline py-2 px-4 text-sm hidden sm:flex items-center gap-1">
                View All <MdArrowForward />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map(c => <CourseCard key={c._id} course={c} />)}
            </div>
            <div className="text-center mt-8 sm:hidden">
              <Link to="/courses" className="btn-outline">View All Courses</Link>
            </div>
          </div>
        </section>
      )}

      {/* Batches */}
      {batches.length > 0 && (
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="section-title">Popular Batches</h2>
                <p className="text-slate-400 mt-1">Structured programs for serious aspirants</p>
              </div>
              <Link to="/courses?type=batch" className="btn-outline py-2 px-4 text-sm hidden sm:flex items-center gap-1">
                View All <MdArrowForward />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {batches.map(b => <BatchCard key={b._id} batch={b} />)}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-primary-900/30 to-primary-800/10 border-t border-b border-primary-500/10">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">Ready to Start Your Journey?</h2>
          <p className="text-slate-300 text-lg mb-8">Join over 1 lakh students who have transformed their careers with skillforge.</p>
          <Link to="/register" className="btn-primary text-base px-10 py-4 inline-flex items-center gap-2">
            Get Started Free <MdArrowForward />
          </Link>
        </div>
      </section>
    </div>
  )
}
