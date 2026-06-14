import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import { CourseProvider } from './context/CourseContext'

// Layouts
import MainLayout  from './layouts/MainLayout'
import AdminLayout from './layouts/AdminLayout'

// Public Pages
import HomePage         from './pages/public/HomePage'
import CoursesPage      from './pages/public/CoursesPage'
import CourseDetailPage from './pages/public/CourseDetailPage'
import BatchDetailPage  from './pages/public/BatchDetailPage'

// Auth Pages
import LoginPage          from './pages/auth/LoginPage'
import RegisterPage       from './pages/auth/RegisterPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'

// Student Pages
import StudentDashboard   from './pages/student/StudentDashboard'
import MyCoursesPage      from './pages/student/MyCoursesPage'
import VideoPlayerPage    from './pages/student/VideoPlayerPage'
import TestPage           from './pages/student/TestPage'
import TestResultPage     from './pages/student/TestResultPage'
import DoubtsPage         from './pages/student/DoubtsPage'
import DoubtDetailPage    from './pages/student/DoubtDetailPage'
import LiveClassPage      from './pages/student/LiveClassPage'
import NotesPage          from './pages/student/NotesPage'
import ProfilePage        from './pages/student/ProfilePage'
import PaymentHistoryPage from './pages/student/PaymentHistoryPage'
import NotificationsPage  from './pages/student/NotificationsPage'
import Loader from './components/ui/Loader'

// Admin Pages
import AdminDashboard      from './pages/admin/AdminDashboard'
import AdminCoursesPage    from './pages/admin/AdminCoursesPage'
import AdminBatchesPage    from './pages/admin/AdminBatchesPage'
import AdminUsersPage      from './pages/admin/AdminUsersPage'
import AdminVideosPage     from './pages/admin/AdminVideosPage'
import AdminTestsPage      from './pages/admin/AdminTestsPage'
import AdminPaymentsPage   from './pages/admin/AdminPaymentsPage'
import AdminBannersPage    from './pages/admin/AdminBannersPage'
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage'
import AdminLivePage       from './pages/admin/AdminLivePage'
import AdminNotesPage      from './pages/admin/AdminNotesPage'

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isLoggedIn, isAdmin, isAuthReady, loading } = useAuth()
  if (!isAuthReady || loading) return <Loader fullscreen />
  if (!isLoggedIn) return <Navigate to="/login" replace />
  if (adminOnly && !isAdmin) return <Navigate to="/dashboard" replace />
  return children
}

const GuestRoute = ({ children }) => {
  const { isLoggedIn, isAuthReady, loading } = useAuth()
  if (!isAuthReady || loading) return <Loader fullscreen />
  if (isLoggedIn) return <Navigate to="/dashboard" replace />
  return children
}

const AppRoutes = () => (
  <Routes>
    {/* Public Routes */}
    <Route element={<MainLayout />}>
      <Route path="/"             element={<HomePage />} />
      <Route path="/courses"      element={<CoursesPage />} />
      <Route path="/courses/:id"  element={<CourseDetailPage />} />
      <Route path="/batches/:id"  element={<BatchDetailPage />} />

      {/* Auth Routes */}
      <Route path="/login"           element={<GuestRoute><LoginPage /></GuestRoute>} />
      <Route path="/register"        element={<GuestRoute><RegisterPage /></GuestRoute>} />
      <Route path="/forgot-password" element={<GuestRoute><ForgotPasswordPage /></GuestRoute>} />

      {/* Student Routes */}
      <Route path="/dashboard"        element={<ProtectedRoute><StudentDashboard /></ProtectedRoute>} />
      <Route path="/my-courses"       element={<ProtectedRoute><MyCoursesPage /></ProtectedRoute>} />
      <Route path="/watch/:id"        element={<ProtectedRoute><VideoPlayerPage /></ProtectedRoute>} />
      <Route path="/tests/:id"        element={<ProtectedRoute><TestPage /></ProtectedRoute>} />
      <Route path="/tests/:id/result/:attemptId" element={<ProtectedRoute><TestResultPage /></ProtectedRoute>} />
      <Route path="/doubts"           element={<ProtectedRoute><DoubtsPage /></ProtectedRoute>} />
      <Route path="/doubts/:id"       element={<ProtectedRoute><DoubtDetailPage /></ProtectedRoute>} />
      <Route path="/live/:id"         element={<ProtectedRoute><LiveClassPage /></ProtectedRoute>} />
      <Route path="/notes"            element={<ProtectedRoute><NotesPage /></ProtectedRoute>} />
      <Route path="/profile"          element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      <Route path="/payments"         element={<ProtectedRoute><PaymentHistoryPage /></ProtectedRoute>} />
      <Route path="/notifications"    element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
    </Route>

    {/* Admin Routes */}
    <Route path="/admin" element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
      <Route index                element={<AdminDashboard />} />
      <Route path="courses"       element={<AdminCoursesPage />} />
      <Route path="batches"       element={<AdminBatchesPage />} />
      <Route path="users"         element={<AdminUsersPage />} />
      <Route path="videos"        element={<AdminVideosPage />} />
      <Route path="tests"         element={<AdminTestsPage />} />
      <Route path="payments"      element={<AdminPaymentsPage />} />
      <Route path="banners"       element={<AdminBannersPage />} />
      <Route path="categories"    element={<AdminCategoriesPage />} />
      <Route path="live"          element={<AdminLivePage />} />
      <Route path="notes"         element={<AdminNotesPage />} />
    </Route>

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
)

export default function App() {
  return (
    <AuthProvider>
      <CourseProvider>
        <NotificationProvider>
          <AppRoutes />
        </NotificationProvider>
      </CourseProvider>
    </AuthProvider>
  )
}
