import { useNavigate } from 'react-router-dom'
import { useCart } from '../cart/CartContext'

// Full cart page:
// - shows each line item (book, unit price, quantity, subtotal)
// - allows quantity updates/removal
// - shows final total and clear-cart option
// - supports "Continue Shopping" back to last list state
export function CartPage() {
  const navigate = useNavigate()
  const { items, totalPrice, setQuantity, removeItem, clear } = useCart()

  function continueShopping() {
    // BooksPage stores the last filter/sort/page URL in sessionStorage.
    // If present, use it so user returns exactly where they were.
    const lastUrl = sessionStorage.getItem('mission11-last-books-url') ?? '/'
    navigate(lastUrl)
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h2 mb-0">Your Cart</h1>
        <button className="btn btn-outline-secondary" onClick={continueShopping}>
          Continue Shopping
        </button>
      </div>

      {/* Empty-cart state */}
      {items.length === 0 ? (
        <div className="alert alert-info">Your cart is empty.</div>
      ) : (
        <>
          {/* Detailed cart lines table */}
          <div className="table-responsive shadow-sm rounded border">
            <table className="table align-middle mb-0">
              <thead className="table-dark">
                <tr>
                  <th>Book</th>
                  <th className="text-end">Price</th>
                  <th className="text-center">Quantity</th>
                  <th className="text-end">Subtotal</th>
                  <th className="text-center">Remove</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.book.bookId}>
                    <td>
                      <div className="fw-semibold">{item.book.title}</div>
                      <small className="text-muted">{item.book.author}</small>
                    </td>
                    <td className="text-end">${item.book.price.toFixed(2)}</td>
                    <td className="text-center">
                      {/* Quantity controls write back to global cart state */}
                      <div className="btn-group btn-group-sm" role="group">
                        <button
                          className="btn btn-outline-secondary"
                          onClick={() => setQuantity(item.book.bookId, item.quantity - 1)}
                        >
                          -
                        </button>
                        <button className="btn btn-outline-secondary" disabled>
                          {item.quantity}
                        </button>
                        <button
                          className="btn btn-outline-secondary"
                          onClick={() => setQuantity(item.book.bookId, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="text-end fw-semibold">
                      ${(item.book.price * item.quantity).toFixed(2)}
                    </td>
                    <td className="text-center">
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => removeItem(item.book.bookId)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals card */}
          <div className="row justify-content-end mt-3">
            <div className="col-md-4">
              <div className="card shadow-sm">
                <div className="card-body">
                  <h5 className="card-title">Order Total</h5>
                  <div className="d-flex justify-content-between mb-3">
                    <span>Total</span>
                    <span className="fw-semibold">${totalPrice.toFixed(2)}</span>
                  </div>
                  <button className="btn btn-outline-danger w-100 mb-2" onClick={clear}>
                    Clear Cart
                  </button>
                  <button className="btn btn-primary w-100" onClick={continueShopping}>
                    Continue Shopping
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

