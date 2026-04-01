import { useEffect, useState } from 'react'
import type { Book, BooksResponse } from '../types'

const apiBaseUrl = 'https://is413-d7gee0dyhphnfye4.canadacentral-01.azurewebsites.net'

export function AdminPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [page, setPage] = useState(1)
  const pageSize = 10
  const [totalPages, setTotalPages] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [isEditing, setIsEditing] = useState(false)
  const [currentBook, setCurrentBook] = useState<Partial<Book>>({})

  // Fetch books
  async function fetchBooks() {
    try {
      setIsLoading(true)
      const qs = new URLSearchParams({
        page: String(page),
        pageSize: String(pageSize),
      })
      const response = await fetch(`${apiBaseUrl}/api/books?${qs.toString()}`)
      if (!response.ok) throw new Error(`Request failed with status ${response.status}`)

      const data: BooksResponse = await response.json()
      setBooks(data.items)
      setTotalPages(data.pagination.totalPages || 1)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchBooks()
  }, [page])

  async function handleDelete(id: number) {
    if (!window.confirm("Are you sure you want to delete this book?")) return

    try {
      const response = await fetch(`${apiBaseUrl}/api/books/${id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Failed to delete')
      
      // Refresh list
      fetchBooks()
    } catch (err) {
      alert((err as Error).message)
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()

    const method = currentBook.bookId ? 'PUT' : 'POST'
    const url = currentBook.bookId 
      ? `${apiBaseUrl}/api/books/${currentBook.bookId}` 
      : `${apiBaseUrl}/api/books`
      
    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currentBook)
      })

      if (!response.ok) throw new Error('Failed to save book')
      
      setIsEditing(false)
      setCurrentBook({})
      fetchBooks()
    } catch (err) {
      alert((err as Error).message)
    }
  }

  function handleAddClick() {
    setCurrentBook({
      title: '', author: '', publisher: '', isbn: '', 
      classification: '', category: '', pageCount: 0, price: 0
    })
    setIsEditing(true)
  }

  function handleEditClick(book: Book) {
    setCurrentBook(book)
    setIsEditing(true)
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value, type } = e.target
    setCurrentBook(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }))
  }

  if (isEditing) {
    return (
      <div className="container py-4">
        <h2>{currentBook.bookId ? 'Edit Book' : 'Add New Book'}</h2>
        <form onSubmit={handleSave} className="card p-4 shadow-sm mb-4">
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Title</label>
              <input required name="title" className="form-control" 
                value={currentBook.title || ''} onChange={handleChange} />
            </div>
            <div className="col-md-6">
              <label className="form-label">Author</label>
              <input required name="author" className="form-control" 
                value={currentBook.author || ''} onChange={handleChange} />
            </div>
            <div className="col-md-4">
              <label className="form-label">Publisher</label>
              <input required name="publisher" className="form-control" 
                value={currentBook.publisher || ''} onChange={handleChange} />
            </div>
            <div className="col-md-4">
              <label className="form-label">ISBN</label>
              <input required name="isbn" className="form-control" 
                value={currentBook.isbn || ''} onChange={handleChange} />
            </div>
            <div className="col-md-4">
              <label className="form-label">Classification</label>
              <input required name="classification" className="form-control" 
                value={currentBook.classification || ''} onChange={handleChange} />
            </div>
            <div className="col-md-4">
              <label className="form-label">Category</label>
              <input required name="category" className="form-control" 
                value={currentBook.category || ''} onChange={handleChange} />
            </div>
            <div className="col-md-4">
              <label className="form-label">Page Count</label>
              <input required type="number" name="pageCount" className="form-control" 
                value={currentBook.pageCount || 0} onChange={handleChange} />
            </div>
            <div className="col-md-4">
              <label className="form-label">Price</label>
              <input required type="number" step="0.01" name="price" className="form-control" 
                value={currentBook.price || 0} onChange={handleChange} />
            </div>
          </div>
          <div className="mt-4 gap-2 d-flex">
            <button type="submit" className="btn btn-primary">Save Book</button>
            <button type="button" className="btn btn-secondary" 
              onClick={() => setIsEditing(false)}>Cancel</button>
          </div>
        </form>
      </div>
    )
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between mb-3 align-items-center">
        <h2>Admin - Manage Books</h2>
        <button className="btn btn-primary" onClick={handleAddClick}>Add New Book</button>
      </div>

      {isLoading && <div className="alert alert-info">Loading...</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="table-responsive shadow-sm rounded border">
        <table className="table table-striped table-hover align-middle mb-0">
          <thead className="table-dark">
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Author</th>
              <th>Category</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {books.map(book => (
              <tr key={book.bookId}>
                <td>{book.bookId}</td>
                <td>{book.title}</td>
                <td>{book.author}</td>
                <td>{book.category}</td>
                <td className="text-end gap-2">
                  <button className="btn btn-sm btn-outline-primary me-2" 
                    onClick={() => handleEditClick(book)}>Edit</button>
                  <button className="btn btn-sm btn-outline-danger" 
                    onClick={() => handleDelete(book.bookId)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="d-flex justify-content-end align-items-center gap-2 mt-3">
        <button className="btn btn-outline-secondary btn-sm" 
          disabled={page <= 1} onClick={() => setPage(page - 1)}>
          Previous
        </button>
        <span className="small text-muted">
          Page {page} of {totalPages}
        </span>
        <button className="btn btn-outline-secondary btn-sm" 
          disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
          Next
        </button>
      </div>
    </div>
  )
}
