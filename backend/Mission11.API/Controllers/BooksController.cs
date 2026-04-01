using Microsoft.AspNetCore.Mvc;
using Mission11.API.Data;

namespace Mission11.API.Controllers;

// Web API controller that exposes endpoints for the React frontend.
// Route will be /api/books because of the [Route] template below.
[ApiController]
[Route("api/[controller]")]
public class BooksController(IBookRepository repository) : ControllerBase
{
    // Repository used to query the database for books.
    private readonly IBookRepository _repository = repository;

    // GET /api/books?page=1&pageSize=5&sort=titleAsc&category=Biography
    // Returns a paginated, optionally sorted list of books
    // plus some metadata the React client can use.
    [HttpGet]
    public ActionResult<object> GetBooks(
        int page = 1,
        int pageSize = 5,
        string sort = "titleAsc",
        string? category = null)
    {
        // Basic guard to avoid invalid inputs.
        if (page < 1 || pageSize < 1)
        {
            return BadRequest("Page and pageSize must be positive.");
        }

        // Start with the full set of books.
        IQueryable<Book> query = _repository.GetBooks();

        // Apply optional category filter when one is provided.
        if (!string.IsNullOrWhiteSpace(category))
        {
            query = query.Where(b => b.Category == category);
        }

        // Apply sorting by title based on the sort parameter.
        query = sort switch
        {
            "titleDesc" => query.OrderByDescending(b => b.Title),
            _ => query.OrderBy(b => b.Title) // default: ascending
        };

        // Calculate total items/pages BEFORE applying Skip/Take.
        int totalItems = query.Count();
        int totalPages = (int)Math.Ceiling(totalItems / (double)pageSize);

        // Apply pagination: skip books from previous pages and take the current page.
        var items = query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToList();

        // Return both the books and pagination info so the client
        // can render page numbers, next/previous buttons, etc.
        return Ok(new
        {
            items,
            pagination = new
            {
                page,
                pageSize,
                totalItems,
                totalPages,
                sort,
                category
            }
        });
    }

    // GET /api/books/categories
    // Returns all categories and how many books are in each.
    [HttpGet("categories")]
    public ActionResult<object> GetCategories()
    {
        // Group books by category and return count per category.
        // Frontend uses this for filter list + badge counts.
        var categories = _repository.GetBooks()
            .GroupBy(b => b.Category)
            .Select(g => new
            {
                category = g.Key,
                count = g.Count()
            })
            .OrderBy(c => c.category)
            .ToList();

        return Ok(categories);
    }

    // POST /api/books
    // Creates a new book
    [HttpPost]
    public ActionResult<Book> CreateBook(Book book)
    {
        _repository.AddBook(book);
        return Ok(book);
    }

    // PUT /api/books/{id}
    // Updates an existing book
    [HttpPut("{id}")]
    public IActionResult UpdateBook(int id, Book book)
    {
        if (id != book.BookId)
        {
            return BadRequest("Book ID mismatch");
        }

        _repository.UpdateBook(book);
        return NoContent();
    }

    // DELETE /api/books/{id}
    // Deletes an existing book
    [HttpDelete("{id}")]
    public IActionResult DeleteBook(int id)
    {
        var book = _repository.GetBooks().FirstOrDefault(b => b.BookId == id);
        if (book == null)
        {
            return NotFound();
        }

        _repository.DeleteBook(book);
        return NoContent();
    }
}


