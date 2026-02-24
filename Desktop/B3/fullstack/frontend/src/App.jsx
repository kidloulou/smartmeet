import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import RouteProtegee from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import TransactionsPage from './pages/TransactionsPage';
import CategoriesPage from './pages/CategoriesPage';
import StatsPage from './pages/StatsPage';
import ProfilePage from './pages/ProfilePage';

const toastStyle = {
  style: {
    background: '#1a1a2e',
    color: '#e2e8f0',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '12px',
    fontSize: '14px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
  },
  success: { iconTheme: { primary: '#22c55e', secondary: '#1a1a2e' } },
  error: { iconTheme: { primary: '#ef4444', secondary: '#1a1a2e' } },
};

function AppLayout({ children }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ flex: 1, minWidth: 0 }}>
        {children}
      </main>
    </div>
  );
}

function MiseEnPageProtegee({ page: Page }) {
  return (
    <RouteProtegee>
      <AppLayout>
        <Page />
      </AppLayout>
    </RouteProtegee>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={toastStyle} />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/dashboard" element={<MiseEnPageProtegee page={DashboardPage} />} />
          <Route path="/transactions" element={<MiseEnPageProtegee page={TransactionsPage} />} />
          <Route path="/categories" element={<MiseEnPageProtegee page={CategoriesPage} />} />
          <Route path="/stats" element={<MiseEnPageProtegee page={StatsPage} />} />
          <Route path="/profile" element={<MiseEnPageProtegee page={ProfilePage} />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
