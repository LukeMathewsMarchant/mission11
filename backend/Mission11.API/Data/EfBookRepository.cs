namespace Mission11.API.Data;

// Concrete implementation of IBookRepository that uses Entity Framework Core.
// This class knows about the database and how to query it.
public class EfBookRepository(BookstoreContext context) : IBookRepository
{
    // EF Core DbContext injected through the constructor.
    private readonly BookstoreContext _context = context;

    // Expose the Books DbSet as an IQueryable so callers can shape the query.
    public IQueryable<Book> GetBooks()
    {
        return _context.Books;
    }
}


