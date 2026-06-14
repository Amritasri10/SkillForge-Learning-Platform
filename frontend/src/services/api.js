import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor — attach JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error),
)

// Response interceptor — handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)

export default api

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  register:       (data) => api.post('/auth/register', data),
  login:          (data) => api.post('/auth/login', data),
  sendOtp:        (data) => api.post('/auth/send-otp', data),
  verifyOtp:      (data) => api.post('/auth/verify-otp', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword:  (data) => api.post('/auth/reset-password', data),
  getMe:          ()     => api.get('/auth/me'),
  changePassword: (data) => api.put('/auth/change-password', data),
}

// ─── Users ───────────────────────────────────────────────────────────────────
export const userAPI = {
  getAll:          (params) => api.get('/users/all', { params }),
  getProfile:      ()       => api.get('/users/profile'),
  updateProfile:   (data)   => api.put('/users/profile', data),
  getWatchHistory: ()       => api.get('/users/watch-history'),
  getBookmarks:    ()       => api.get('/users/bookmarks'),
  toggleBookmark:  (videoId)=> api.post(`/users/bookmarks/${videoId}`),
}

// ─── Courses ─────────────────────────────────────────────────────────────────
export const courseAPI = {
  getAll:       (params) => api.get('/courses', { params }),
  search:       (params) => api.get('/courses/search', { params }),
  getEnrolled:  ()       => api.get('/courses/enrolled'),
  getById:      (id)     => api.get(`/courses/${id}`),
  create:       (data)   => api.post('/courses', data),
  update:       (id, data)=> api.put(`/courses/${id}`, data),
  delete:       (id)     => api.delete(`/courses/${id}`),
  rate:         (id, data)=> api.post(`/courses/${id}/rate`, data),
}

// ─── Batches ─────────────────────────────────────────────────────────────────
export const batchAPI = {
  getAll:      (params)  => api.get('/batches', { params }),
  getById:     (id)      => api.get(`/batches/${id}`),
  getContent:  (id)      => api.get(`/batches/${id}/content`),
  create:      (data)    => api.post('/batches', data),
  update:      (id, data)=> api.put(`/batches/${id}`, data),
  delete:      (id)      => api.delete(`/batches/${id}`),
}

// ─── Videos ──────────────────────────────────────────────────────────────────
export const videoAPI = {
  getFree:         ()        => api.get('/videos/free'),
  getAll:          (params)  => api.get('/videos', { params }),
  getById:         (id)      => api.get(`/videos/${id}`),
  uploadVideo:     (data)    => api.post('/videos/upload-video', data),
  uploadThumbnail: (data)    => api.post('/videos/upload-thumbnail', data),
  create:          (data)    => api.post('/videos', data),
  update:          (id, data)=> api.put(`/videos/${id}`, data),
  delete:          (id)      => api.delete(`/videos/${id}`),
  updateProgress:  (id, data)=> api.post(`/videos/${id}/progress`, data),
  toggleLike:      (id)      => api.post(`/videos/${id}/like`),
}

// ─── Notes ───────────────────────────────────────────────────────────────────
export const notesAPI = {
  getAll:    (params)  => api.get('/notes', { params }),
  getById:   (id)      => api.get(`/notes/${id}`),
  download:  (id)      => api.get(`/notes/${id}/download`),
  create:    (data)    => api.post('/notes', data),
  update:    (id, data)=> api.put(`/notes/${id}`, data),
  delete:    (id)      => api.delete(`/notes/${id}`),
}

// ─── Tests ───────────────────────────────────────────────────────────────────
export const testAPI = {
  getAll:        (params)           => api.get('/tests', { params }),
  getById:       (id)               => api.get(`/tests/${id}`),
  getLeaderboard:(id)               => api.get(`/tests/${id}/leaderboard`),
  create:        (data)             => api.post('/tests', data),
  submit:        (id, data)         => api.post(`/tests/${id}/submit`, data),
  getResult:     (id, attemptId)    => api.get(`/tests/${id}/result/${attemptId}`),
}

// ─── Doubts ──────────────────────────────────────────────────────────────────
export const doubtAPI = {
  getAll:    (params)  => api.get('/doubts', { params }),
  getById:   (id)      => api.get(`/doubts/${id}`),
  create:    (data)    => api.post('/doubts', data),
  reply:     (id, data)=> api.post(`/doubts/${id}/reply`, data),
  upvote:    (id)      => api.post(`/doubts/${id}/upvote`),
  resolve:   (id, data)=> api.put(`/doubts/${id}/resolve`, data),
}

// ─── Live Classes ─────────────────────────────────────────────────────────────
export const liveAPI = {
  getAll:    (params)  => api.get('/live', { params }),
  getById:   (id)      => api.get(`/live/${id}`),
  create:    (data)    => api.post('/live', data),
  start:     (id)      => api.put(`/live/${id}/start`),
  end:       (id)      => api.put(`/live/${id}/end`),
  join:      (id)      => api.post(`/live/${id}/join`),
}

// ─── Payments ────────────────────────────────────────────────────────────────
export const paymentAPI = {
  getAll:       (params) => api.get('/payments', { params }),
  enrollFree:   (data)   => api.post('/payments/enroll-free', data),
  createOrder:  (data)   => api.post('/payments/create-order', data),
  verify:       (data)   => api.post('/payments/verify', data),
  getHistory:   ()       => api.get('/payments/history'),
}

// ─── Notifications ───────────────────────────────────────────────────────────
export const notificationAPI = {
  broadcast: (data) => api.post('/notifications/broadcast', data),
  getAll:    ()     => api.get('/notifications'),
  markRead:  (id)   => api.put(`/notifications/${id}/read`),
  markAllRead: ()   => api.put('/notifications/read-all'),
  delete:    (id)   => api.delete(`/notifications/${id}`),
}

// ─── Dashboard ───────────────────────────────────────────────────────────────
export const dashboardAPI = {
  getAdmin:   () => api.get('/dashboard/admin'),
  getStudent: () => api.get('/dashboard/student'),
}

// ─── Banners ─────────────────────────────────────────────────────────────────
export const bannerAPI = {
  getActive:          ()        => api.get('/banners'),
  trackClick:         (id)      => api.post(`/banners/${id}/click`),
  getAll:             ()        => api.get('/banners/all'),
  createWithFormData: (data)    => api.post('/banners', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  create:             (data)    => api.post('/banners', data),
  update:             (id, data)=> api.put(`/banners/${id}`, data),
  delete:             (id)      => api.delete(`/banners/${id}`),
}

// ─── Categories ──────────────────────────────────────────────────────────────
export const categoryAPI = {
  getAll:     ()        => api.get('/categories'),
  getBySlug:  (slug)    => api.get(`/categories/${slug}`),
  create:     (data)    => api.post('/categories', data),
  update:     (id, data)=> api.put(`/categories/${id}`, data),
  delete:     (id)      => api.delete(`/categories/${id}`),
  syncCounts: ()        => api.post('/categories/admin/sync-counts'),
}
