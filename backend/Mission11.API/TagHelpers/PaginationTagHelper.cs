using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.AspNetCore.Mvc.Routing;
using Microsoft.AspNetCore.Mvc.ViewFeatures;
using Microsoft.AspNetCore.Razor.TagHelpers;

namespace Mission11.API.TagHelpers;

// Custom Tag Helper used in Razor views to render pagination links.
// Usage in a view:
//   <page-links page=\"1\" total-pages=\"10\" page-size=\"5\" sort=\"titleAsc\" />
[HtmlTargetElement("page-links")]
public class PaginationTagHelper(IUrlHelperFactory urlHelperFactory) : TagHelper
{
    private readonly IUrlHelperFactory _urlHelperFactory = urlHelperFactory;

    // Gives us access to route values, HttpContext, etc.
    [ViewContext]
    [HtmlAttributeNotBound]
    public ViewContext ViewContext { get; set; } = null!;

    // Current page number (1‑based).
    public int Page { get; set; }

    // Total number of pages available.
    public int TotalPages { get; set; }

    // How many items are shown per page.
    public int PageSize { get; set; }

    // Current sort mode so links preserve the selected sort.
    public string Sort { get; set; } = "titleAsc";

    // MVC action and controller used to generate the URLs for each page link.
    public string Action { get; set; } = "Index";
    public string Controller { get; set; } = "Books";

    // Called by the Razor engine to build the HTML output for this tag.
    public override void Process(TagHelperContext context, TagHelperOutput output)
    {
        var urlHelper = _urlHelperFactory.GetUrlHelper(ViewContext);

        // Render a <div> that will contain the page links.
        output.TagName = "div";

        // Loop from page 1 to the last page and build a link for each one.
        for (int i = 1; i <= TotalPages; i++)
        {
            // Generate a URL that includes page, pageSize, and sort
            // as query string parameters (e.g., ?page=2&pageSize=5&sort=titleAsc).
            var url = urlHelper.Action(Action, Controller, new
            {
                page = i,
                pageSize = PageSize,
                sort = Sort
            });

            // Build an <a> element with the URL and page number as the text.
            var anchor = new TagBuilder("a");
            anchor.Attributes["href"] = url;
            anchor.InnerHtml.Append(i.ToString());

            // Visually highlight the current page.
            if (i == Page)
            {
                anchor.AddCssClass("fw-bold");
            }

            // Append the link and a small space between links.
            output.Content.AppendHtml(anchor);
            output.Content.AppendHtml(" ");
        }
    }
}


