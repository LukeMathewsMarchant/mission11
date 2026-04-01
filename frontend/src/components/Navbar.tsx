import { Link } from 'react-router-dom'
import { useCart } from '../cart/CartContext'

// Top navigation shown on all pages.
// Includes:
// - a route link back to the books page
// - a cart button that opens the Bootstrap offcanvas
// - a badge showing total quantity of items in cart
export function Navbar() {
  const { totalQuantity } = useCart()

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
      <div className="container">
        <Link className="navbar-brand fw-semibold" to="/">
          Bookstore Project
        </Link>

        <div className="d-flex align-items-center gap-2">
          <Link className="btn btn-outline-light btn-sm" to="/adminbooks">
            Admin
          </Link>
          <Link className="btn btn-outline-light btn-sm" to="/">
            Books
          </Link>

          <button
            className="btn btn-primary btn-sm position-relative"
            type="button"
            data-bs-toggle="offcanvas"
            data-bs-target="#cartOffcanvas"
            aria-controls="cartOffcanvas"
          >
            Cart
            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill text-bg-warning">
              {totalQuantity}
            </span>
          </button>
        </div>
      </div>
    </nav>
  )
}

