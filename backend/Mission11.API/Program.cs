using Microsoft.EntityFrameworkCore;
using Mission11.API.Data;

// Entry point for the ASP.NET Core application.
var builder = WebApplication.CreateBuilder(args);

// Register framework services with the dependency injection (DI) container.
// AddControllersWithViews enables both Web API controllers and MVC views/Tag Helpers.
builder.Services.AddControllersWithViews();

// Allow the React dev server (http://localhost:5173) to call this API.
// You can tighten this up later, but this is fine for local development.
builder.Services.AddCors(options =>
{
    options.AddPolicy("ReactDevClient", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// Register the EF Core DbContext and tell it to use SQLite.
// The connection string "Bookstore" is defined in appsettings.json and
// points at the Bookstore.sqlite file in this project.
builder.Services.AddDbContext<BookstoreContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("Bookstore")));

// Register our repository abstraction so controllers can depend on IBookRepository
// instead of the concrete EF implementation.
builder.Services.AddScoped<IBookRepository, EfBookRepository>();

// Enable minimal OpenAPI/Swagger support for testing the API.
builder.Services.AddOpenApi();

var app = builder.Build();

// Configure the HTTP request pipeline (middleware sequence).
if (app.Environment.IsDevelopment())
{
    // Expose OpenAPI docs during development.
    app.MapOpenApi();
}

// Redirect HTTP requests to HTTPS.
app.UseHttpsRedirection();

// Enable CORS before routing/authorization so the browser can call the API.
app.UseCors("ReactDevClient");

// Hook in authorization middleware (not heavily used in this assignment).
app.UseAuthorization();

// Map attribute‑routed API controllers (e.g., /api/books).
app.MapControllers();

// Map a default conventional route for MVC views (used by BooksMvcController).
app.MapDefaultControllerRoute();

// Start listening for incoming HTTP requests.
app.Run();
