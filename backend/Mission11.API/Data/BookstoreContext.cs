using Microsoft.EntityFrameworkCore;

namespace Mission11.API.Data;

// EF Core DbContext that represents the Bookstore.sqlite database.
// This is where we tell EF how to map C# classes to database tables.
public class BookstoreContext(DbContextOptions<BookstoreContext> options) : DbContext(options)
{
    // Represents the Books table; lets us query/update books via LINQ.
    public DbSet<Book> Books => Set<Book>();

    // Configure additional mapping details that can't be expressed with attributes alone.
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Book>(entity =>
        {
            // Ensure EF uses the exact table name from SQLite.
            entity.ToTable("Books");

            // Explicitly map the Price property to a REAL column in SQLite.
            entity.Property(b => b.Price)
                .HasColumnType("REAL");
        });
    }
}


