import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { ProtectedRoute, PublicOnlyRoute } from './components/ProtectedRoute'
import { AuthProvider } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import { AboutPage } from './pages/AboutPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { LandingPage } from './pages/LandingPage'
import { LoginPage } from './pages/LoginPage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { SignupPage } from './pages/SignupPage'

/*
  The public landing/about/auth pages load eagerly so the first impression is
  instant. Everything heavier — Recharts dashboards, the Leaflet map, the CSV
  uploader — is split into its own chunk and fetched on navigation.
*/
const DemoPage = lazy(() =>
  import('./pages/DemoPage').then((m) => ({ default: m.DemoPage }))
)
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
)
const UploadPage = lazy(() =>
  import('./pages/UploadPage').then((m) => ({ default: m.UploadPage }))
)
const UploadsHistoryPage = lazy(() =>
  import('./pages/UploadsHistoryPage').then((m) => ({
    default: m.UploadsHistoryPage,
  }))
)
const MapPage = lazy(() =>
  import('./pages/MapPage').then((m) => ({ default: m.MapPage }))
)
const DecidePage = lazy(() =>
  import('./pages/DecidePage').then((m) => ({ default: m.DecidePage }))
)
const ReportPage = lazy(() =>
  import('./pages/ReportPage').then((m) => ({ default: m.ReportPage }))
)
const DictionaryPage = lazy(() =>
  import('./pages/DictionaryPage').then((m) => ({ default: m.DictionaryPage }))
)

function RouteFallback() {
  return (
    <div
      className="grid min-h-[60vh] place-items-center bg-canvas"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">Loading page…</span>
      <span
        aria-hidden="true"
        className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-accent"
      />
    </div>
  )
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/demo" element={<DemoPage />} />

              <Route element={<PublicOnlyRoute />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
              </Route>

              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              <Route element={<ProtectedRoute />}>
                <Route element={<AppShell />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/upload" element={<UploadPage />} />
                  <Route path="/uploads" element={<UploadsHistoryPage />} />
                  <Route path="/map" element={<MapPage />} />
                  <Route path="/decide" element={<DecidePage />} />
                  <Route path="/report" element={<ReportPage />} />
                  <Route path="/dictionary" element={<DictionaryPage />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
