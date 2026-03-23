import { useNavigate } from 'react-router-dom'
import { useCart } from '../cart/CartContext'

// Bootstrap Offcanvas mini-cart:
// - quick view of cart items from any page
// - inline quantity controls and remove buttons
// - running total + button to navigate to full cart page
export function CartOffcanvas() {
  const navigate = useNavigate()
  const { items, totalPrice, setQuantity, removeItem } = useCart()

  return (
    <div className="offcanvas offcanvas-end" tabIndex={-1} id="cartOffcanvas">
      <div className="offcanvas-header">
        <h5 className="offcanvas-title">Cart Summary</h5>
        <button type="button" className="btn-close" data-bs-dismiss="offcanvas" />
      </div>

      <div className="offcanvas-body d-flex flex-column">
        {items.length === 0 ? (
          <p className="text-muted">Your cart is empty.</p>
        ) : (
          <div className="list-group mb-3">
            {items.map((item) => (
              <div key={item.book.bookId} className="list-group-item">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <div className="fw-semibold">{item.book.title}</div>
                    <small className="text-muted">${item.book.price.toFixed(2)} each</small>
                  </div>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => removeItem(item.book.bookId)}
                  >
                    Remove
                  </button>
                </div>

                {/* Quantity controls immediately update shared cart state */}
                <div className="d-flex align-items-center gap-2">
                  <button
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => setQuantity(item.book.bookId, item.quantity - 1)}
                  >
                    -
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => setQuantity(item.book.bookId, item.quantity + 1)}
                  >
                    +
                  </button>
                  <span className="ms-auto fw-semibold">
                    ${(item.book.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Sticky bottom summary area in the offcanvas */}
        <div className="mt-auto border-top pt-3">
          <div className="d-flex justify-content-between fw-semibold mb-3">
            <span>Total</span>
            <span>${totalPrice.toFixed(2)}</span>
          </div>

          <button
            className="btn btn-primary w-100"
            type="button"
            data-bs-dismiss="offcanvas"
            // After dismissing offcanvas, route to the full cart page.
            onClick={() => navigate('/cart')}
          >
            Go to Cart
          </button>
        </div>
      </div>
    </div>
  )
}

