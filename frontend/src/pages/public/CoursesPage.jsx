import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { courseAPI, batchAPI, categoryAPI } from '../../services/api'
import { unwrapArray, unwrapPaged } from '../../utils/apiHelpers'
import CourseCard from '../../components/cards/CourseCard'
import BatchCard  from '../../components/cards/BatchCard'
import Loader     from '../../components/ui/Loader'
import EmptyState from '../../components/ui/EmptyState'
import { MdSearch, MdFilterList, MdSchool } from 'react-icons/md'
import { useDebouncedCallback } from '../../hooks/useDebouncedCallback'

export default function CoursesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [courses,    setCourses]    = useState([])
  const [batches,    setBatches]    = useState([])
  const [categories, setCategories] = useState([])
  const [loading,    setLoading]    = useState(true)
  const [tab,        setTab]        = useState('courses')
  const [search,     setSearch]     = useState(searchParams.get('search') || '')
  const [category,   setCategory]   = useState(searchParams.get('category') || '')
  const [isFree,     setIsFree]     = useState('')
  const [page,       setPage]       = useState(1)
  const [pagination, setPagination] = useState({ pages: 1 })

  useEffect(() => {
    categoryAPI.getAll().then(r => setCategories(unwrapArray(r, 'categories')))
  }, [])

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 9, ...(search && { search }), ...(category && { category }), ...(isFree && { isFree }) }
      if (tab === 'courses') {
        const res = await courseAPI.getAll(params)
        const { list, pagination: pg } = unwrapPaged(res, 'courses')
        setCourses(list)
        setPagination(pg)
      } else {
        const res = await batchAPI.getAll(params)
        const { list, pagination: pg } = unwrapPaged(res, 'batches')
        setBatches(list)
        setPagination(pg)
      }
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [tab, page, search, category, isFree])

  const debouncedFetch = useDebouncedCallback(fetchData, 400)

  useEffect(() => { debouncedFetch() }, [tab, page, search, category, isFree])

  const items = tab === 'courses' ? courses : batches

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Explore {tab === 'courses' ? 'Courses' : 'Batches'}</h1>
        <p className="text-slate-400">Find the perfect course to achieve your goals</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {['courses', 'batches'].map(t => (
          <button key={t} onClick={() => { setTab(t); setPage(1) }}
            className={`px-5 py-2 rounded-xl font-medium text-sm transition-all ${tab === t ? 'bg-primary-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-8">
        <div className="relative flex-1 min-w-[200px]">
          <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl" />
          <input
            type="text"
            placeholder="Search courses..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            className="input pl-10"
          />
        </div>
        <select value={category} onChange={e => { setCategory(e.target.value); setPage(1) }} className="input w-auto min-w-[150px]">
          <option value="">All Categories</option>
          {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <select value={isFree} onChange={e => { setIsFree(e.target.value); setPage(1) }} className="input w-auto min-w-[120px]">
          <option value="">All Prices</option>
          <option value="true">Free</option>
          <option value="false">Paid</option>
        </select>
      </div>

      {loading ? <Loader /> : items.length === 0 ? (
        <EmptyState icon={<MdSchool />} title="No results found" description="Try adjusting your filters or search term." />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map(item => tab === 'courses'
              ? <CourseCard key={item._id} course={item} />
              : <BatchCard  key={item._id} batch={item} />
            )}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              {[...Array(pagination.pages)].map((_, i) => (
                <button key={i} onClick={() => setPage(i + 1)}
                  className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${page === i + 1 ? 'bg-primary-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
