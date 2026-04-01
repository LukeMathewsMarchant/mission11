import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../cart/CartContext'
import type { Book, BooksResponse, CategoryCount } from '../types'

// Backend API base URL for local development.
const apiBaseUrl = 'https://is413-d7gee0dyhphnfye4.canadacentral-01.azurewebsites.net'

// Main catalog page:
// - category filtering
// - sorting by title
// - pagination
// - add-to-cart actions
// - cart summary widget
export function BooksPage() {
  const location = useLocation()
  const { addItem, totalPrice, totalQuantity } = useCart()

  // Parse current URL query string once per location change.
  const search = useMemo(() => new URLSearchParams(location.search), [location.search])

  // Local UI/data state for this page.
  const [books, setBooks] = useState<Book[]>([])
  const [categories, setCategories] = useState<CategoryCount[]>([])
  const [page, setPage] = useState(Number(search.get('page') ?? 1))
  const [pageSize, setPageSize] = useState(Number(search.get('pageSize') ?? 5))
  const [totalPages, setTotalPages] = useState(1)
  const [sort, setSort] = useState<'titleAsc' | 'titleDesc'>(
    (search.get('sort') as 'titleAsc' | 'titleDesc') ?? 'titleAsc',
  )
  const [category, setCategory] = useState(search.get('category') ?? '')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showAddedToast, setShowAddedToast] = useState(false)
  const [addedBookTitle, setAddedBookTitle] = useState('')

  // Persist current catalog state so Cart page can return users
  // to the exact same page/filter/sort they were on.
  useEffect(() => {
    sessionStorage.setItem(
      'mission11-last-books-url',
      `/?page=${page}&pageSize=${pageSize}&sort=${sort}&category=${encodeURIComponent(category)}`,
    )
  }, [page, pageSize, sort, category])

  useEffect(() => {
    async function loadCategories() {
      // Pull category names + counts for filter sidebar badges.
      const response = await fetch(`${apiBaseUrl}/api/books/categories`)
      if (!response.ok) return
      const data: CategoryCount[] = await response.json()
      setCategories(data)
    }

    loadCategories()
  }, [])

  useEffect(() => {
    async function fetchBooks() {
      try {
        setIsLoading(true)
        setError(null)

        // Build query string to keep API filtering/paging logic in sync
        // with current UI controls.
        const qs = new URLSearchParams({
          page: String(page),
          pageSize: String(pageSize),
          sort,
        })

        if (category) {
          qs.set('category', category)
        }

        const response = await fetch(`${apiBaseUrl}/api/books?${qs.toString()}`)
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`)
        }

        const data: BooksResponse = await response.json()
        setBooks(data.items)
        // totalPages comes from backend and already respects filters.
        setTotalPages(data.pagination.totalPages || 1)
      } catch (err) {
        setError((err as Error).message)
      } finally {
        setIsLoading(false)
      }
    }

    fetchBooks()
  }, [page, pageSize, sort, category])

  function toggleSortByTitle() {
    // Toggle sort and reset to first page so paging remains valid.
    setSort((prev) => (prev === 'titleAsc' ? 'titleDesc' : 'titleAsc'))
    setPage(1)
  }

  function handleCategorySelect(nextCategory: string) {
    // New category means we restart from page 1.
    setCategory(nextCategory)
    setPage(1)
  }

  function goToPage(newPage: number) {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage)
    }
  }

  function handleAddToCart(book: Book) {
    // Update cart state, then show a short success popup.
    addItem(book)
    setAddedBookTitle(book.title)
    setShowAddedToast(true)
  }

  useEffect(() => {
    // Auto-close add-to-cart toast after a short delay.
    if (!showAddedToast) return
    const timer = window.setTimeout(() => setShowAddedToast(false), 2200)
    return () => window.clearTimeout(timer)
  }, [showAddedToast])

  return (
    <div className="container py-4">
      <div className="row g-4">
        <aside className="col-md-3">
          {/* Category filter panel */}
          <div className="card shadow-sm">
            <div className="card-header fw-semibold">Categories</div>
            <div className="list-group list-group-flush">
              <button
                className={`list-group-item list-group-item-action category-button d-flex justify-content-between ${
                  category === '' ? 'active' : ''
                }`}
                onClick={() => handleCategorySelect('')}
              >
                <span>All</span>
                <span className="badge text-bg-secondary rounded-pill">
                  {categories.reduce((sum, c) => sum + c.count, 0)}
                </span>
              </button>

              {categories.map((c) => (
                <button
                  key={c.category}
                  className={`list-group-item list-group-item-action category-button d-flex justify-content-between ${
                    category === c.category ? 'active' : ''
                  }`}
                  onClick={() => handleCategorySelect(c.category)}
                >
                  <span>{c.category}</span>
                  <span className="badge text-bg-secondary rounded-pill">{c.count}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="card shadow-sm mt-3">
            <div className="card-header fw-semibold">Cart Summary</div>
            <div className="card-body">
              {/* Rubric requirement: show quantity + total on home page */}
              <p className="mb-1">Items: {totalQuantity}</p>
              <p className="mb-3">Total: ${totalPrice.toFixed(2)}</p>
              <Link className="btn btn-outline-primary btn-sm" to="/cart">
                View Cart
              </Link>
            </div>
          </div>
        </aside>

        <section className="col-md-9">
          {/* Sorting and page-size controls */}
          <div className="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
            <h1 className="h2 mb-0">Online Bookstore</h1>

            <div className="d-flex align-items-center gap-2">
              <button type="button" className="btn btn-primary btn-sm" onClick={toggleSortByTitle}>
                Sort by title ({sort === 'titleAsc' ? 'A → Z' : 'Z → A'})
              </button>
              <select
                className="form-select form-select-sm"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value))
                  setPage(1)
                }}
              >
                <option value={5}>5 per page</option>
                <option value={10}>10 per page</option>
                <option value={20}>20 per page</option>
              </select>
            </div>
          </div>

          {isLoading && <div className="alert alert-info py-2">Loading books...</div>}
          {error && <div className="alert alert-danger py-2">Error: {error}</div>}

          {/* Book results table */}
          <div className="table-responsive shadow-sm rounded border book-table-wrap">
            <table className="table table-striped table-hover align-middle mb-0">
              <thead className="table-dark">
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Category</th>
                  <th className="text-end">Price</th>
                  <th className="text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {books.map((book) => (
                  <tr key={book.bookId}>
                    <td>{book.title}</td>
                    <td>{book.author}</td>
                    <td>{book.category}</td>
                    <td className="text-end">${book.price.toFixed(2)}</td>
                    <td className="text-center">
                      <button className="btn btn-success btn-sm" onClick={() => handleAddToCart(book)}>
                        Add to Cart
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Client-side pagination controls (backed by server metadata) */}
          <div className="d-flex justify-content-end align-items-center gap-2 mt-3">
            <button className="btn btn-outline-secondary btn-sm" disabled={page <= 1} onClick={() => goToPage(page - 1)}>
              Previous
            </button>
            <span className="small text-muted">
              Page {page} of {totalPages}
            </span>
            <button
              className="btn btn-outline-secondary btn-sm"
              disabled={page >= totalPages}
              onClick={() => goToPage(page + 1)}
            >
              Next
            </button>
          </div>
        </section>
      </div>

      {showAddedToast && (
        // Bootstrap toast-like popup confirming add-to-cart action.
        <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 1080 }}>
          <div className="toast show text-bg-success border-0" role="status" aria-live="polite">
            <div className="d-flex">
              <div className="toast-body">
                <strong>Added to cart!</strong> {addedBookTitle}
              </div>
              <button
                type="button"
                className="btn-close btn-close-white me-2 m-auto"
                onClick={() => setShowAddedToast(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

