import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import DashboardLayout from './components/DashboardLayout'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import BookParcelPage from './pages/BookParcelPage'
import DashboardPage from './pages/DashboardPage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import OperationsDashboardPage from './pages/OperationsDashboardPage'
import RegisterPage from './pages/RegisterPage'
import ShipmentsPage from './pages/ShipmentsPage'
import TrackParcelPage from './pages/TrackParcelPage'
import './App.css'

function PublicLayout({ children }) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route
            path="/"
            element={
              <PublicLayout>
                <HomePage />
              </PublicLayout>
            }
          />
          <Route
            path="/login"
            element={
              <PublicLayout>
                <LoginPage audience="customer" />
              </PublicLayout>
            }
          />
          <Route
            path="/agent/login"
            element={
              <PublicLayout>
                <LoginPage audience="staff" />
              </PublicLayout>
            }
          />
          <Route
            path="/register"
            element={
              <PublicLayout>
                <RegisterPage />
              </PublicLayout>
            }
          />
          <Route
            path="/track"
            element={
              <PublicLayout>
                <main>
                  <TrackParcelPage />
                </main>
              </PublicLayout>
            }
          />
          <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/dashboard/book" element={<BookParcelPage />} />
              <Route path="/dashboard/shipments" element={<ShipmentsPage />} />
              <Route path="/dashboard/track" element={<TrackParcelPage />} />
            </Route>
          </Route>
          <Route element={<ProtectedRoute allowedRoles={['agent']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/agent" element={<OperationsDashboardPage />} />
            </Route>
          </Route>
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/admin" element={<OperationsDashboardPage />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
