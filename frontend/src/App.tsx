import { useEffect, useState } from 'react'
import './App.css'

// TypeScript interface that mirrors the C# Book model / Books table.
// Keeping the names the same makes it easy to see how data flows
// from the database (via the API) into the React UI.
interface Book {
  bookId: number
  title: string
  author: string
  publisher: string
  isbn: string
  classification: string
  category: string
  pageCount: number
  price: number
}

// Small type for the pagination metadata that the API returns.
interface PaginationInfo {
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
  sort: string
}

// Combined shape of the /api/books response.
interface BooksResponse {
  items: Book[]
  pagination: PaginationInfo
}

function App() {
  // List of books for the current page.
  const [books, setBooks] = useState<Book[]>([])

  // Pagination + sorting state. These map directly to the query
  // string values we send to the .NET API.
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [totalPages, setTotalPages] = useState(1)
  const [sort, setSort] = useState<'titleAsc' | 'titleDesc'>('titleAsc')

  // Simple loading/error flags so we can display helpful messages.
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Base URL for the backend API. During development this will usually
  // be something like https://localhost:5001 or http://localhost:5000.
  // You can change this to match however you run the .NET project.
  const apiBaseUrl = 'http://localhost:5050'

  // Helper function that fetches one page of books from the API.
  async function fetchBooks(currentPage: number, currentPageSize: number, currentSort: string) {
    try {
      setIsLoading(true)
      setError(null)

      const url = `${apiBaseUrl}/api/books?page=${currentPage}&pageSize=${currentPageSize}&sort=${currentSort}`
      const response = await fetch(url)

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`)
      }

      const data: BooksResponse = await response.json()

      // Update the UI with the data from the server.
      setBooks(data.items)
      setPage(data.pagination.page)
      setPageSize(data.pagination.pageSize)
      setTotalPages(data.pagination.totalPages)
      setSort(data.pagination.sort as 'titleAsc' | 'titleDesc')
    } catch (err) {
      // In a real app you might want more robust error handling,
      // but this is enough to show something helpful on the screen.
      setError((err as Error).message)
    } finally {
      setIsLoading(false)
    }
  }

  // Whenever page, pageSize, or sort changes, refetch data from the API.
  useEffect(() => {
    fetchBooks(page, pageSize, sort)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, sort])

  // Toggle between ascending and descending title sort.
  function toggleSortByTitle() {
    setSort((prev) => (prev === 'titleAsc' ? 'titleDesc' : 'titleAsc'))
    // Reset back to the first page whenever the sort order changes.
    setPage(1)
  }

  // Helper for changing the number of books per page.
  function handlePageSizeChange(newSize: number) {
    setPageSize(newSize)
    setPage(1)
  }

  // Helper for changing pages within the allowed range.
  function goToPage(newPage: number) {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage)
    }
  }

  return (
    <>
      {/* Simple top navigation bar */}
      <header className="navbar">
        <div className="navbar__brand">Mission 11 Bookstore</div>
        <nav className="navbar__nav">
          {/* For now we only have a single nav item that points to this page. */}
          <a href="/" className="navbar__link navbar__link--active">
            Books
          </a>
        </nav>
      </header>

      <main className="container">
        <header className="page-header">
          <h1>Online Bookstore</h1>
          <p>Watch out Amazon, we're coming for you.</p>
        </header>

        {/* Controls for sorting and page size */}
        <section className="controls">
          <div className="controls__left">
            <button type="button" className="btn" onClick={toggleSortByTitle}>
              Sort by title ({sort === 'titleAsc' ? 'A → Z' : 'Z → A'})
            </button>
          </div>

          <div className="controls__right">
            <label className="controls__label">
              Books per page
              <select
                className="controls__select"
                value={pageSize}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
            </label>
          </div>
        </section>

        {/* Show loading or error messages above the table */}
        {isLoading && <p className="status status--info">Loading books…</p>}
        {error && <p className="status status--error">Error: {error}</p>}

        {/* Main books table */}
        <section className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>Publisher</th>
                <th>ISBN</th>
                <th>Classification</th>
                <th>Category</th>
                <th>Pages</th>
                <th className="table__cell--numeric">Price</th>
              </tr>
            </thead>
            <tbody>
              {books.map((book) => (
                <tr key={book.bookId}>
                  <td>{book.title}</td>
                  <td>{book.author}</td>
                  <td>{book.publisher}</td>
                  <td>{book.isbn}</td>
                  <td>{book.classification}</td>
                  <td>{book.category}</td>
                  <td className="table__cell--numeric">{book.pageCount}</td>
                  <td className="table__cell--numeric">${book.price.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {books.length === 0 && !isLoading && !error && (
            <p className="status">No books found.</p>
          )}
        </section>

        {/* Simple pagination controls in React.
            Note: your MVC Tag Helper separately renders server-side pagination links.
        */}
        <nav className="pagination">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => goToPage(page - 1)}
            disabled={page <= 1}
          >
            Previous
          </button>

          <span className="pagination__info">
            Page {page} of {totalPages}
          </span>

          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => goToPage(page + 1)}
            disabled={page >= totalPages}
          >
            Next
          </button>
        </nav>
      </main>
    </>
  )
}

export default App
