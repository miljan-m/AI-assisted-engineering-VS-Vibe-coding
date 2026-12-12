using TaskTrackerApi.Models;
using TaskTrackerApi.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddSingleton<TaskStore>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
    {
        policy.WithOrigins("http://localhost:5173", "http://127.0.0.1:5173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

app.UseCors("Frontend");

app.MapGet("/api/health", () => Results.Ok(new { status = "ok", timestamp = DateTime.UtcNow }));

var tasks = app.MapGroup("/api/tasks");

tasks.MapGet("/", (TaskStore store, string? status, TaskPriority? priority, string? search) =>
{
    return Results.Ok(store.GetAll(status, priority, search));
});

tasks.MapGet("/{id:guid}", (TaskStore store, Guid id) =>
{
    var task = store.GetById(id);
    return task is null ? Results.NotFound(new { message = "Zadatak nije pronađen." }) : Results.Ok(task);
});

tasks.MapPost("/", (TaskStore store, CreateTaskRequest request) =>
{
    
    if (string.IsNullOrWhiteSpace(request.Title))
    {
        return Results.BadRequest(new { message = "Naziv zadatka je obavezan." });
    }

    if (request.Title.Trim().Length > 120)
    {
        return Results.BadRequest(new { message = "Naziv zadatka može imati najviše 120 karaktera." });
    }
    var created = store.Create(request);
    return Results.Created($"/api/tasks/{created.Id}", created);
});

tasks.MapPut("/{id:guid}", (TaskStore store, Guid id, UpdateTaskRequest request) =>
{
    if (string.IsNullOrWhiteSpace(request.Title))
    {
        return Results.BadRequest(new { message = "Naziv zadatka je obavezan." });
    }

    if (request.Title.Trim().Length > 120)
    {
        return Results.BadRequest(new { message = "Naziv zadatka može imati najviše 120 karaktera." });
    }

    var updated = store.Update(id, request);
    return updated is null ? Results.NotFound(new { message = "Zadatak nije pronađen." }) : Results.Ok(updated);
});

tasks.MapPatch("/{id:guid}/toggle", (TaskStore store, Guid id) =>
{
    var updated = store.ToggleComplete(id);
    return updated is null ? Results.NotFound(new { message = "Zadatak nije pronađen." }) : Results.Ok(updated);
});

tasks.MapDelete("/{id:guid}", (TaskStore store, Guid id) =>
{
    var deleted = store.Delete(id);
    return deleted ? Results.NoContent() : Results.NotFound(new { message = "Zadatak nije pronađen." });
});

app.Run();
