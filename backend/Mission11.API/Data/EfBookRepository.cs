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

    public void AddBook(Book book)
    {
        _context.Books.Add(book);
        _context.SaveChanges();
    }

    public void UpdateBook(Book book)
    {
        _context.Books.Update(book);
        _context.SaveChanges();
    }

    public void DeleteBook(Book book)
    {
        _context.Books.Remove(book);
        _context.SaveChanges();
    }
}


