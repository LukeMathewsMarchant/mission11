// Mirrors the backend Book entity shape returned by /api/books.
export interface Book {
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

// Metadata that accompanies paginated results.
export interface PaginationInfo {
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
  sort: string
  category: string | null
}

// Full response object returned by GET /api/books.
export interface BooksResponse {
  items: Book[]
  pagination: PaginationInfo
}

// Item returned by GET /api/books/categories.
export interface CategoryCount {
  category: string
  count: number
}

// One line in the shopping cart.
// quantity tracks how many copies of a given book are in cart.
export interface CartItem {
  book: Book
  quantity: number
}

