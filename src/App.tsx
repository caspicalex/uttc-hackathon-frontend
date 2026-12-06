import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import BottomNav from './components/BottomNav'
import AuthPage from './pages/AuthPage'
import BrowsePage from './pages/BrowsePage'
import MessagesPage from './pages/MessagesPage'
import ProductPage from './pages/ProductPage'
import ProfilePage from './pages/ProfilePage'
import SellPage from './pages/SellPage'

function AppRoutes() {
  const location = useLocation()
  const showNavigation = location.pathname !== '/login' && location.pathname !== '/register'

  return (
    <>
      <Routes>
        <Route path="/" element={<BrowsePage />} />
        <Route path="/browse" element={<BrowsePage />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/sell" element={<SellPage />} />
        <Route path="/purchase/:id" element={<ProductPage />} />
        <Route path="/products/:id" element={<ProductPage />} />
        <Route path="/messages" element={<MessagesPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="*" element={<Navigate to="/browse" replace />} />
      </Routes>
      {showNavigation && <BottomNav />}
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
