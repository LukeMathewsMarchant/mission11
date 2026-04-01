import { Navigate, Route, Routes } from 'react-router-dom'
import { CartProvider } from './cart/CartContext'
import { CartOffcanvas } from './components/CartOffcanvas'
import { Navbar } from './components/Navbar'
import { BooksPage } from './pages/BooksPage'
import { CartPage } from './pages/CartPage'
import { AdminPage } from './pages/AdminPage'
import './App.css'

// Root app composition:
// - CartProvider keeps shared cart state available everywhere
// - Navbar is shown on every route
// - Routes switch between Books and Cart pages
// - CartOffcanvas is mounted globally so it can open from the navbar
function App() {
  return (
    <CartProvider>
      <div className="app-shell">
        <Navbar />
        <Routes>
          <Route path="/" element={<BooksPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/adminbooks" element={<AdminPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <CartOffcanvas />
      </div>
    </CartProvider>
  )
}

export default App
