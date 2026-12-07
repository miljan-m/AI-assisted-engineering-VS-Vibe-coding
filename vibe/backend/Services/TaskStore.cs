using System.Text.Json;
using TaskTrackerApi.Models;

namespace TaskTrackerApi.Services;

public class TaskStore
{
    private readonly string _filePath;
    private readonly Lock _lock = new();
    private readonly List<TaskItem> _tasks;

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        WriteIndented = true,
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    public TaskStore(IWebHostEnvironment env)
    {
        var dataDir = Path.Combine(env.ContentRootPath, "Data");
        Directory.CreateDirectory(dataDir);
        _filePath = Path.Combine(dataDir, "tasks.json");
        _tasks = LoadOrSeed();
    }

    public IReadOnlyList<TaskItem> GetAll(string? status = null, TaskPriority? priority = null, string? search = null)
    {
        lock (_lock)
        {
            IEnumerable<TaskItem> query = _tasks;

            if (string.Equals(status, "active", StringComparison.OrdinalIgnoreCase))
            {
                query = query.Where(t => !t.IsCompleted);
            }
            else if (string.Equals(status, "completed", StringComparison.OrdinalIgnoreCase))
            {
                query = query.Where(t => t.IsCompleted);
            }

            if (priority.HasValue)
            {
                query = query.Where(t => t.Priority == priority.Value);
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim();
                query = query.Where(t =>
                    t.Title.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                    (t.Description?.Contains(term, StringComparison.OrdinalIgnoreCase) ?? false));
            }

            return query
                .OrderBy(t => t.IsCompleted)
                .ThenByDescending(t => t.Priority)
                .ThenByDescending(t => t.CreatedAt)
                .Select(Clone)
                .ToList();
        }
    }

    public TaskItem? GetById(Guid id)
    {
        lock (_lock)
        {
            var item = _tasks.FirstOrDefault(t => t.Id == id);
            return item is null ? null : Clone(item);
        }
    }

    public TaskItem Create(CreateTaskRequest request)
    {
        var now = DateTime.UtcNow;
        var item = new TaskItem
        {
            Id = Guid.NewGuid(),
            Title = request.Title.Trim(),
            Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim(),
            IsCompleted = false,
            Priority = request.Priority,
            DueDate = request.DueDate,
            CreatedAt = now,
            UpdatedAt = now
        };

        lock (_lock)
        {
            _tasks.Add(item);
            Save();
            return Clone(item);
        }
    }

    public TaskItem? Update(Guid id, UpdateTaskRequest request)
    {
        lock (_lock)
        {
            var item = _tasks.FirstOrDefault(t => t.Id == id);
            if (item is null)
            {
                return null;
            }

            item.Title = request.Title.Trim();
            item.Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim();
            item.IsCompleted = request.IsCompleted;
            item.Priority = request.Priority;
            item.DueDate = request.DueDate;
            item.UpdatedAt = DateTime.UtcNow;

            Save();
            return Clone(item);
        }
    }

    public TaskItem? ToggleComplete(Guid id)
    {
        lock (_lock)
        {
            var item = _tasks.FirstOrDefault(t => t.Id == id);
            if (item is null)
            {
                return null;
            }

            item.IsCompleted = !item.IsCompleted;
            item.UpdatedAt = DateTime.UtcNow;

            Save();
            return Clone(item);
        }
    }

    public bool Delete(Guid id)
    {
        lock (_lock)
        {
            var removed = _tasks.RemoveAll(t => t.Id == id) > 0;
            if (removed)
            {
                Save();
            }

            return removed;
        }
    }

    private List<TaskItem> LoadOrSeed()
    {
        if (File.Exists(_filePath))
        {
            try
            {
                var json = File.ReadAllText(_filePath);
                var loaded = JsonSerializer.Deserialize<List<TaskItem>>(json, JsonOptions);
                if (loaded is not null)
                {
                    return loaded;
                }
            }
            catch
            {
                // Fall back to empty/seeded list if file is corrupted
            }
        }

        var now = DateTime.UtcNow;
        var seed = new List<TaskItem>
        {
            new()
            {
                Id = Guid.NewGuid(),
                Title = "Podesi backend API u .NET 10",
                Description = "Minimal API sa CRUD operacijama i čuvanjem u JSON fajlu.",
                IsCompleted = true,
                Priority = TaskPriority.High,
                DueDate = DateOnly.FromDateTime(DateTime.Today),
                CreatedAt = now.AddHours(-2),
                UpdatedAt = now.AddHours(-1)
            },
            new()
            {
                Id = Guid.NewGuid(),
                Title = "Napravi React korisnički interfejs",
                Description = "Dodavanje, izmena, filtriranje i brisanje zadataka.",
                IsCompleted = false,
                Priority = TaskPriority.High,
                DueDate = DateOnly.FromDateTime(DateTime.Today.AddDays(1)),
                CreatedAt = now.AddHours(-1),
                UpdatedAt = now.AddHours(-1)
            },
            new()
            {
                Id = Guid.NewGuid(),
                Title = "Testiraj sve funkcionalnosti aplikacije",
                Description = "Proveri kreiranje, pretragu i promenu statusa zadataka.",
                IsCompleted = false,
                Priority = TaskPriority.Medium,
                DueDate = DateOnly.FromDateTime(DateTime.Today.AddDays(3)),
                CreatedAt = now,
                UpdatedAt = now
            }
        };

        File.WriteAllText(_filePath, JsonSerializer.Serialize(seed, JsonOptions));
        return seed;
    }

    private void Save()
    {
        var json = JsonSerializer.Serialize(_tasks, JsonOptions);
        File.WriteAllText(_filePath, json);
    }

    private static TaskItem Clone(TaskItem item) => new()
    {
        Id = item.Id,
        Title = item.Title,
        Description = item.Description,
        IsCompleted = item.IsCompleted,
        Priority = item.Priority,
        DueDate = item.DueDate,
        CreatedAt = item.CreatedAt,
        UpdatedAt = item.UpdatedAt
    };
}
