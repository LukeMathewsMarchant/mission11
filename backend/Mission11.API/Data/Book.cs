using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Mission11.API.Data;

// Represents one row in the Books table in Bookstore.sqlite.
// Property names and types are chosen to match the database schema exactly.
public class Book
{
    // Primary key column BookID (INTEGER, AUTOINCREMENT)
    [Key]
    [Column("BookID")]
    public int BookId { get; set; }

    // Title of the book (TEXT, required)
    [Required]
    public string Title { get; set; } = null!;

    // Author name (TEXT, required)
    [Required]
    public string Author { get; set; } = null!;

    // Publisher name (TEXT, required)
    [Required]
    public string Publisher { get; set; } = null!;

    // ISBN identifier (TEXT, required)
    [Required]
    public string ISBN { get; set; } = null!;

    // High‑level classification (e.g., Fiction / Non‑Fiction)
    [Required]
    public string Classification { get; set; } = null!;

    // More specific category (e.g., Biography, Self‑Help)
    [Required]
    public string Category { get; set; } = null!;

    // Number of pages in the book (INTEGER, required)
    [Required]
    public int PageCount { get; set; }

    // Book price. Stored as REAL in SQLite, mapped to decimal here.
    [Required]
    [Column(TypeName = "REAL")]
    public decimal Price { get; set; }
}

