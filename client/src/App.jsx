import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useState, useContext } from 'react';

// Pages
import AdminReports from './pages/AdminReports';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import Register from './pages/Register';
import LandingPage from './pages/LandingPage';
import Members from './pages/Members';
import Trainers from './pages/Trainers';
import Classes from './pages/Classes';
import Attendance from './pages/Attendance';
import Plans from './pages/Plans';
import Payments from './pages/Payments';
import Settings from './pages/Settings';
import Equipment from './pages/Equipment';
import Reports from './pages/Reports';
import Leads from './pages/Leads';

// Role-Based Dashboards (ONLY ONE IMPORT PER COMPONENT)
import AdminDashboard from './pages/AdminDashboard';
import TrainerDashboard from './pages/TrainerDashboard';
import MemberDashboard from './pages/MemberDashboard';

// Components
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';

// --- 1. PROTECTED ROUTE DEFINITION (Fixes the ReferenceError) ---
const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div className="h-screen bg-black flex items-center justify-center text-red-600 font-bold tracking-tighter uppercase italic text-2xl">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/dashboard" />;

  return children;
};

// --- 2. DYNAMIC DASHBOARD ROUTER ---
const DashboardRouter = () => {
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/login" />;

  // Restores specific views based on role
  if (user.role === 'admin') return <AdminDashboard />;
  if (user.role === 'trainer') return <TrainerDashboard />;
  return <MemberDashboard />;
};

// --- 3. APP LAYOUT ---
const AppLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-black text-gray-900 dark:text-white font-sans overflow-hidden relative transition-colors duration-300">
      <Sidebar isOpen={isSidebarOpen} closeSidebar={() => setIsSidebarOpen(false)} />
      <Navbar toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
      <main className="flex-1 overflow-x-hidden overflow-y-auto bg-black relative z-0 w-full custom-scrollbar">
        <Outlet />
      </main>
      {/* Dimmed backdrop */}
      {isSidebarOpen && (
        <div onClick={() => setIsSidebarOpen(false)} className="fixed inset-0 bg-black/40 z-40 backdrop-blur-[2px] transition-opacity duration-300"></div>
      )}
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Private App Routes */}
          <Route element={<PrivateRoute />}>
            <Route element={<AppLayout />}>
              {/* The main dashboard router */}
              <Route path="/dashboard" element={<DashboardRouter />} />

              {/* Common Access Routes */}
              <Route path="/members" element={<Members />} />
              <Route path="/trainers" element={<Trainers />} />
              <Route path="/classes" element={<Classes />} />
              <Route path="/attendance" element={<Attendance />} />
              <Route path="/plans" element={<Plans />} />
              <Route path="/payments" element={<Payments />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/equipment" element={<Equipment />} />
              <Route path="/leads" element={<Leads />} />

              {/* Admin Specific Analytics Route */}
              <Route path="/admin/reports" element={
                <ProtectedRoute role="admin">
                  <AdminReports />
                </ProtectedRoute>
              } />

              {/* Explicit Role Routes for Testing */}
              <Route path="/trainer" element={<TrainerDashboard />} />
              <Route path="/member" element={<MemberDashboard />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
        <ToastContainer theme="dark" position="bottom-right" />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;