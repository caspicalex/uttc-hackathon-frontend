import './App.css'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import BottomNav from './components/BottomNav'
import ErrorBoundary from './components/ErrorBoundary'
import GlobalToast from './components/GlobalToast'
import SiteChatbot from './features/chatbot/components/SiteChatbot'
import AuthPage from './features/auth/pages/AuthPage'
import BrowsePage from './features/products/pages/BrowsePage'
import ItemsCatalogPage from './features/products/pages/ItemsCatalogPage'
import MessagesPage from './features/messages/pages/MessagesPage'
import ProductPage from './features/products/pages/ProductPage'
import ProfilePage from './features/profile/pages/ProfilePage'
import PublicProfilePage from './features/profile/pages/PublicProfilePage'
import SellPage from './features/listing/pages/SellPage'
import ListingCompletePage from './features/listing/pages/ListingCompletePage'
import PurchaseCompletePage from './features/purchase/pages/PurchaseCompletePage'
import ErrorPage from './pages/ErrorPage'

const AppRoutes = () => {
  const location = useLocation()
  const showNavigation = location.pathname !== '/login' && location.pathname !== '/register'

  return (
    <>
      <Routes>
        <Route path="/" element={<BrowsePage />} />
        <Route path="/browse" element={<BrowsePage />} />
        <Route path="/items" element={<ItemsCatalogPage />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/sell" element={<SellPage />} />
        <Route path="/sell/complete/:id" element={<ListingCompletePage />} />
        <Route path="/purchase/:id" element={<ProductPage />} />
        <Route path="/purchase/complete/:id" element={<PurchaseCompletePage />} />
        <Route path="/products/:id" element={<ProductPage />} />
        <Route path="/messages" element={<MessagesPage />} />
        <Route path="/profile/:tab?" element={<ProfilePage />} />
        <Route path="/users/:id" element={<PublicProfilePage />} />
        <Route path="/403" element={<ErrorPage code={403} />} />
        <Route path="/404" element={<ErrorPage code={404} />} />
        <Route path="/500" element={<ErrorPage code={500} />} />
        <Route path="*" element={<ErrorPage code={404} />} />
      </Routes>
      {showNavigation && <BottomNav />}
      <SiteChatbot />
      <GlobalToast />
    </>
  )
}

const App = () => {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <AppRoutes />
      </ErrorBoundary>
    </BrowserRouter>
  )
}

export default App
