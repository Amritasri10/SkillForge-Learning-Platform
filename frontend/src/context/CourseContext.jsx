import { createContext, useContext, useState, useCallback } from 'react'
import { courseAPI, batchAPI } from '../services/api'

const CourseContext = createContext(null)

export const CourseProvider = ({ children }) => {
  const [courses, setCourses]         = useState([])
  const [batches, setBatches]         = useState([])
  const [categories, setCategories]   = useState([])
  const [loading, setLoading]         = useState(false)
  const [pagination, setPagination]   = useState({ page: 1, total: 0, pages: 1 })

  const fetchCourses = useCallback(async (params = {}) => {
    setLoading(true)
    try {
      const res = await courseAPI.getAll(params)
      const d = res.data.data || res.data
      setCourses(d.courses || d || [])
      if (d.pagination) setPagination(d.pagination)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchBatches = useCallback(async (params = {}) => {
    setLoading(true)
    try {
      const res = await batchAPI.getAll(params)
      const d = res.data.data || res.data
      setBatches(d.batches || d || [])
      if (d.pagination) setPagination(d.pagination)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [])

  return (
    <CourseContext.Provider value={{
      courses, batches, categories,
      loading, pagination,
      setCourses, setBatches, setCategories,
      fetchCourses, fetchBatches,
    }}>
      {children}
    </CourseContext.Provider>
  )
}

export const useCourses = () => {
  const ctx = useContext(CourseContext)
  if (!ctx) throw new Error('useCourses must be used within CourseProvider')
  return ctx
}
