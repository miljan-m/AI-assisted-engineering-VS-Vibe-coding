using System.Text.Json;
using TaskTrackerApi.Services;
using TaskTrackerApi.Validation;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddSingleton<InMemoryTaskStore>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendDev", policy =>
    {
        policy.WithOrigins("http://localhost:5173", "http://127.0.0.1:5173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

app.UseCors("FrontendDev");

app.MapPost("/api/tasks", async (HttpRequest request, InMemoryTaskStore store) =>
{
    JsonDocument doc;
    try
    {
        doc = await JsonDocument.ParseAsync(request.Body);
    }
    catch (JsonException)
    {
        return Results.BadRequest(new { error = "Neispravan JSON format zahteva." });
    }

    using (doc)
    {
        if (!TaskValidation.TryParseCreatePayload(doc.RootElement, out var command, out var validationError) || command is null)
        {
            return Results.BadRequest(new { error = validationError ?? "Neispravni podaci zadatka." });
        }

        var (created, storeError) = store.Create(command);
        if (created is null)
        {
            return Results.BadRequest(new { error = storeError ?? "Greška pri kreiranju zadatka." });
        }

        return Results.Created($"/api/tasks/{created.Id}", created);
    }
});

app.MapGet("/api/tasks", (HttpRequest request, InMemoryTaskStore store) =>
{
    bool? doneFilter = null;
    if (request.Query.TryGetValue("done", out var doneValues))
    {
        if (doneValues.Count != 1)
        {
            return Results.BadRequest(new { error = "Parametar \"done\" mora imati tačno jednu vrednost (\"true\" ili \"false\")." });
        }

        var rawDone = doneValues[0];
        if (string.Equals(rawDone, "true", StringComparison.OrdinalIgnoreCase))
        {
            doneFilter = true;
        }
        else if (string.Equals(rawDone, "false", StringComparison.OrdinalIgnoreCase))
        {
            doneFilter = false;
        }
        else
        {
            return Results.BadRequest(new { error = "Parametar \"done\" mora biti \"true\" ili \"false\"." });
        }
    }

    DateOnly? dueDateFilter = null;
    if (request.Query.TryGetValue("dueDate", out var dueDateValues))
    {
        if (dueDateValues.Count != 1)
        {
            return Results.BadRequest(new { error = "Parametar \"dueDate\" mora imati tačno jednu vrednost." });
        }

        if (!TaskValidation.TryParseDueDate(dueDateValues[0], out var parsedDate, out var dateError))
        {
            return Results.BadRequest(new { error = dateError });
        }

        dueDateFilter = parsedDate;
    }

    var sortDescending = false;
    if (request.Query.TryGetValue("sort", out var sortValues))
    {
        if (sortValues.Count != 1)
        {
            return Results.BadRequest(new { error = "Parametar \"sort\" mora imati tačno jednu vrednost (\"asc\" ili \"desc\")." });
        }

        var rawSort = sortValues[0];
        if (string.Equals(rawSort, "asc", StringComparison.OrdinalIgnoreCase))
        {
            sortDescending = false;
        }
        else if (string.Equals(rawSort, "desc", StringComparison.OrdinalIgnoreCase))
        {
            sortDescending = true;
        }
        else
        {
            return Results.BadRequest(new { error = "Parametar \"sort\" mora biti \"asc\" ili \"desc\"." });
        }
    }

    var tasks = store.Query(doneFilter, dueDateFilter, sortDescending);
    return Results.Ok(tasks);
});

app.MapGet("/api/tasks/{id}", (string id, InMemoryTaskStore store) =>
{
    if (!TaskValidation.TryParsePositiveId(id, out var taskId, out var idError))
    {
        return Results.BadRequest(new { error = idError });
    }

    var task = store.GetById(taskId);
    if (task is null)
    {
        return Results.NotFound(new { error = $"Zadatak sa identifikatorom {taskId} nije pronađen." });
    }

    return Results.Ok(task);
});

app.MapPatch("/api/tasks/{id}", async (string id, HttpRequest request, InMemoryTaskStore store) =>
{
    if (!TaskValidation.TryParsePositiveId(id, out var taskId, out var idError))
    {
        return Results.BadRequest(new { error = idError });
    }

    using var reader = new StreamReader(request.Body);
    var rawBody = await reader.ReadToEndAsync();

    var (found, updated, error) = store.Patch(taskId, () =>
    {
        JsonDocument doc;
        try
        {
            doc = JsonDocument.Parse(rawBody);
        }
        catch (JsonException)
        {
            return (true, null, "Neispravan JSON format zahteva.");
        }

        using (doc)
        {
            if (!TaskValidation.TryParsePatchPayload(doc.RootElement, out var command, out var validationError) || command is null)
            {
                return (true, null, validationError ?? "Neispravni podaci za izmenu.");
            }

            return (true, command, null);
        }
    });

    if (!found)
    {
        return Results.NotFound(new { error = error ?? $"Zadatak sa identifikatorom {taskId} nije pronađen." });
    }

    if (updated is null)
    {
        return Results.BadRequest(new { error = error ?? "Neispravni podaci za izmenu." });
    }

    return Results.Ok(updated);
});

app.MapDelete("/api/tasks/{id}", (string id, InMemoryTaskStore store) =>
{
    if (!TaskValidation.TryParsePositiveId(id, out var taskId, out var idError))
    {
        return Results.BadRequest(new { error = idError });
    }

    if (!store.Delete(taskId))
    {
        return Results.NotFound(new { error = $"Zadatak sa identifikatorom {taskId} nije pronađen." });
    }

    return Results.NoContent();
});

app.Run();

public partial class Program { }
