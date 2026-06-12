import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './routes/PrivateRoute';
import RoleRoute from './routes/RoleRoute';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminFaculty from './pages/AdminFaculty';
import AdminStudents from './pages/AdminStudents';
import AdminReports from './pages/AdminReports';
import StudentProfile from './pages/StudentProfile';
import FacultyDashboard from './pages/FacultyDashboard';
import FacultyAttendance from './pages/FacultyAttendance';
import FacultyProfile from './pages/FacultyProfile';
import AIInsights from './pages/AIInsights';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { fontFamily: 'Inter, sans-serif', borderRadius: '12px' },
            success: { iconTheme: { primary: '#006c49', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ba1a1a', secondary: '#fff' } },
          }}
        />
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/admin/login" element={<LoginPage role="super_admin" />} />
          <Route path="/faculty/login" element={<LoginPage role="faculty" />} />

          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={
            <RoleRoute allowedRoles={['super_admin']}>
              <AdminDashboard />
            </RoleRoute>
          } />
          <Route path="/admin/faculty" element={
            <RoleRoute allowedRoles={['super_admin']}>
              <AdminFaculty />
            </RoleRoute>
          } />
          <Route path="/admin/students" element={
            <RoleRoute allowedRoles={['super_admin']}>
              <AdminStudents />
            </RoleRoute>
          } />
          <Route path="/admin/reports" element={
            <RoleRoute allowedRoles={['super_admin']}>
              <AdminReports />
            </RoleRoute>
          } />
          <Route path="/admin/students/:id" element={
            <RoleRoute allowedRoles={['super_admin', 'faculty']}>
              <StudentProfile />
            </RoleRoute>
          } />

          {/* Faculty Routes */}
          <Route path="/faculty/dashboard" element={
            <RoleRoute allowedRoles={['faculty']}>
              <FacultyDashboard />
            </RoleRoute>
          } />
          <Route path="/faculty/attendance" element={
            <PrivateRoute>
              <FacultyAttendance />
            </PrivateRoute>
          } />
          <Route path="/faculty/profile" element={
            <PrivateRoute>
              <FacultyProfile />
            </PrivateRoute>
          } />

          {/* Shared Routes */}
          <Route path="/ai-insights" element={
            <PrivateRoute>
              <AIInsights />
            </PrivateRoute>
          } />

          {/* Redirects */}
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/faculty" element={<Navigate to="/faculty/dashboard" replace />} />

          {/* 404 */}
          <Route path="*" element={
            <div className="min-h-screen flex flex-col items-center justify-center bg-background text-center px-4">
              <span className="material-symbols-outlined text-8xl text-outline-variant mb-6">find_in_page</span>
              <h1 className="text-headline-lg font-headline-lg text-on-surface mb-2">404 – Page Not Found</h1>
              <p className="text-body-md text-on-surface-variant mb-6">The page you're looking for doesn't exist.</p>
              <a href="/" className="bg-primary text-on-primary px-6 py-3 rounded-xl text-label-md hover:shadow-lg transition-all">
                Return to Home
              </a>
            </div>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
