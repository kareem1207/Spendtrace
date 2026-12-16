import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AuthProvider from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Login from './pages/Login'
import Register from './pages/Register'
import Workspaces from './pages/Workspaces'
import WorkspaceSettings from './pages/WorkspaceSettings'
import Dashboard from './pages/Dashboard'
import Imports from './pages/Imports'
import Budgets from './pages/Budgets'
import Deployments from './pages/Deployments'
import './App.css'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/workspaces" element={<Layout />}>
              <Route index element={<Workspaces />} />
              <Route path=":workspaceId/dashboard" element={<Dashboard />} />
              <Route path=":workspaceId/imports" element={<Imports />} />
              <Route path=":workspaceId/budgets" element={<Budgets />} />
              <Route path=":workspaceId/deployments" element={<Deployments />} />
              <Route path=":workspaceId/settings" element={<WorkspaceSettings />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
