using Microsoft.AspNetCore.Mvc;
using Mission11.API.Data;

namespace Mission11.API.Controllers;

// Traditional MVC controller used only to demonstrate Tag Helper‑based pagination.
// The React frontend will call the API controller instead.
public class BooksMvcController(IBookRepository repository) : Controller
{
    private readonly IBookRepository _repository = repository;

    // Renders a Razor view with a page of books and uses the PaginationTagHelper
    // to generate the page links at the bottom.
    public IActionResult Index(int page = 1, int pageSize = 5, string sort = "titleAsc")
    {
        var query = _repository.GetBooks();

        // Reuse the same title‑sorting logic as the API.
        query = sort switch
        {
            "titleDesc" => query.OrderByDescending(b => b.Title),
            _ => query.OrderBy(b => b.Title)
        };

        int totalItems = query.Count();
        int totalPages = (int)Math.Ceiling(totalItems / (double)pageSize);

        // Grab the current page of books.
        var items = query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToList();

        // Pass pagination values to the view via ViewBag so the Tag Helper
        // can calculate and render the correct links.
        ViewBag.Page = page;
        ViewBag.PageSize = pageSize;
        ViewBag.TotalPages = totalPages;
        ViewBag.Sort = sort;

        return View(items);
    }
}


