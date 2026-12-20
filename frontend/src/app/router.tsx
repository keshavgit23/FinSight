import { Navigate, Route, Routes } from 'react-router-dom'
import { LoginPage } from '../features/auth/LoginPage'
import { ProtectedRoute } from '../features/auth/ProtectedRoute'
import { ReportsPage } from '../features/reports/ReportsPage'
import { SandboxPage } from '../features/sandbox/SandboxPage'
import { LandingPage } from '../pages/LandingPage'

export function AppRouter() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <LandingPage
            onLaunchSandbox={() => {
              window.location.assign('/sandbox')
            }}
          />
        }
      />
      <Route path="/sandbox" element={<SandboxPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <ReportsPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
