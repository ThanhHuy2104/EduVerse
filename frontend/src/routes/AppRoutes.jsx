import { Route, Routes } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute.jsx'
import CoursesPage from '../features/courses/pages/CoursesPage.jsx'
import HomePage from '../pages/HomePage.jsx'
import ErrorPage from '../pages/ErrorPage.jsx'
import CourseDetailPage from '../features/courses/pages/CourseDetailPage.jsx'
import CourseEditorPage from '../features/courses/pages/CourseEditorPage.jsx'
import CreateCoursePage from '../features/courses/pages/CreateCoursePage.jsx'
import LessonPage from '../features/courses/pages/LessonPage.jsx'
import SignInPage from '../features/auth/pages/SignInPage.jsx'
import SignUpPage from '../features/auth/pages/SignUpPage.jsx'
import CartPage from '../features/cart/pages/CartPage.jsx'
import MyCoursesPage from '../features/enrollments/pages/MyCoursesPage.jsx'
import ProfilePage from '../features/users/pages/ProfilePage.jsx'
import PublishedCoursesPage from '../features/courses/pages/PublishedCoursesPage.jsx'
import AdminPage from '../features/admin/pages/AdminPage.jsx'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/courses/:courseId" element={<CourseDetailPage />} />
      <Route path="/signin" element={<SignInPage />} />
      <Route path="/signup" element={<SignUpPage />} />
      <Route path="/courses" element={<CoursesPage />} />
      <Route element={<ProtectedRoute allowedRoles={['USER', 'ADMIN']} />}>
        <Route path="/cart" element={<CartPage />} />
        <Route path="/my-courses" element={<MyCoursesPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/published-courses" element={<PublishedCoursesPage />} />
        <Route path="/courses/new" element={<CreateCoursePage />} />
        <Route path="/courses/:courseId/edit" element={<CourseEditorPage />} />
        <Route path="/lessons/:lessonId" element={<LessonPage />} />
      </Route>
      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route path="/admin" element={<AdminPage />} />
      </Route>
      <Route path="/error" element={<ErrorPage />} />
      <Route path="*" element={<ErrorPage type="not-found" />} />
    </Routes>
  )
}

export default AppRoutes
