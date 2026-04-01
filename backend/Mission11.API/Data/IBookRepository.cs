namespace Mission11.API.Data;

// Simple abstraction over the data access for books.
// Using an interface makes it easy to swap implementations
// (for example, for unit tests or a different data source later).
public interface IBookRepository
{
    // Returns an IQueryable so callers can apply filtering, sorting,
    // and pagination using LINQ before the query is sent to the database.
    IQueryable<Book> GetBooks();

    void AddBook(Book book);
    void UpdateBook(Book book);
    void DeleteBook(Book book);
}


