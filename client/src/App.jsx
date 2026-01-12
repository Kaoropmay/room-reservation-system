import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'

// Layouts
import AuthLayout from './layouts/AuthLayout'
import DashboardLayout from './layouts/DashboardLayout'

// Auth Pages
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'

// Student Pages
import StudentDashboard from './pages/student/Dashboard'
import StudentBooking from './pages/student/Booking'
import StudentMyBookings from './pages/student/MyBookings'
import StudentCalendar from './pages/student/Calendar'
import StudentProfile from './pages/student/Profile'

// Teacher Pages
import TeacherDashboard from './pages/teacher/Dashboard'
import TeacherBooking from './pages/teacher/Booking'
import TeacherMyBookings from './pages/teacher/MyBookings'
import TeacherCalendar from './pages/teacher/Calendar'
import TeacherProfile from './pages/teacher/Profile'

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard'
import AdminBooking from './pages/admin/Booking'
import AdminBookings from './pages/admin/Bookings'
import AdminRooms from './pages/admin/Rooms'
import AdminUsers from './pages/admin/Users'
import AdminProfile from './pages/admin/Profile'


function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Auth Routes */}
        <Route path="/auth" element={<AuthLayout />}>
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
        </Route>

        {/* Student Routes */}
        <Route path="/student" element={<DashboardLayout role="student" />}>
          <Route index element={<StudentDashboard />} />
          <Route path="booking" element={<StudentBooking />} />
          <Route path="my-bookings" element={<StudentMyBookings />} />
          <Route path="calendar" element={<StudentCalendar />} />
          <Route path="profile" element={<StudentProfile />} />
        </Route>

        {/* Teacher Routes */}
        <Route path="/teacher" element={<DashboardLayout role="teacher" />}>
          <Route index element={<TeacherDashboard />} />
          <Route path="booking" element={<TeacherBooking />} />
          <Route path="my-bookings" element={<TeacherMyBookings />} />
          <Route path="calendar" element={<TeacherCalendar />} />
          <Route path="profile" element={<TeacherProfile />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin" element={<DashboardLayout role="admin" />}>
          <Route index element={<AdminDashboard />} />
          <Route path="booking" element={<AdminBooking />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="rooms" element={<AdminRooms />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="profile" element={<AdminProfile />} />
        </Route>

        {/* Default Redirect */}
        <Route path="/" element={<Navigate to="/auth/login" replace />} />
        <Route path="*" element={<Navigate to="/auth/login" replace />} />
      </Routes>
    </AuthProvider>
  )
}

export default App
