using TaskTrackerApi.Models;
using TaskTrackerApi.Validation;

namespace TaskTrackerApi.Services;

public sealed class InMemoryTaskStore
{
    private readonly Lock _lock = new();
    private readonly List<TaskEntity> _tasks = [];
    private int _nextId = 1;

    public (TaskDto? Task, string? Error) Create(CreateTaskCommand command)
    {
        lock (_lock)
        {
            if (HasDuplicateTitle(command.Title, excludeId: null))
            {
                return (null, "Zadatak sa istim naslovom već postoji.");
            }

            var entity = new TaskEntity
            {
                Id = _nextId++,
                Title = command.Title,
                Description = command.Description,
                DueDate = command.DueDate,
                Priority = command.Priority,
                Done = command.Done
            };

            _tasks.Add(entity);
            return (entity.ToDto(TaskValidation.DateFormat), null);
        }
    }

    public IReadOnlyList<TaskDto> Query(bool? done, DateOnly? dueDate, bool sortDescending)
    {
        lock (_lock)
        {
            IEnumerable<TaskEntity> query = _tasks;

            if (done.HasValue)
            {
                query = query.Where(t => t.Done == done.Value);
            }

            if (dueDate.HasValue)
            {
                query = query.Where(t => t.DueDate == dueDate.Value);
            }

            var ordered = sortDescending
                ? query.OrderByDescending(t => t.DueDate).ThenBy(t => t.Id)
                : query.OrderBy(t => t.DueDate).ThenBy(t => t.Id);

            return ordered.Select(t => t.ToDto(TaskValidation.DateFormat)).ToList();
        }
    }

    public TaskDto? GetById(int id)
    {
        lock (_lock)
        {
            var entity = _tasks.FirstOrDefault(t => t.Id == id);
            return entity?.ToDto(TaskValidation.DateFormat);
        }
    }

    public (bool Found, TaskDto? Task, string? Error) Patch(int id, Func<(bool Found, PatchTaskCommand? Command, string? Error)> parseAndValidate)
    {
        lock (_lock)
        {
            var entity = _tasks.FirstOrDefault(t => t.Id == id);
            if (entity is null)
            {
                return (false, null, "Zadatak nije pronađen.");
            }

            var (_, command, parseError) = parseAndValidate();
            if (command is null || parseError is not null)
            {
                return (true, null, parseError ?? "Neispravni podaci za izmenu.");
            }

            if (command.HasTitle && HasDuplicateTitle(command.Title!, excludeId: id))
            {
                return (true, null, "Zadatak sa istim naslovom već postoji.");
            }

            if (command.HasTitle)
                entity.Title = command.Title!;

            if (command.HasDescription)
                entity.Description = command.Description;

            if (command.HasPriority)
                entity.Priority = command.Priority!;

            if (command.HasDone)
                entity.Done = command.Done;

            return (true, entity.ToDto(TaskValidation.DateFormat), null);
        }
    }

    public bool Delete(int id)
    {
        lock (_lock)
        {
            var index = _tasks.FindIndex(t => t.Id == id);
            if (index < 0)
            {
                return false;
            }

            _tasks.RemoveAt(index);
            return true;
        }
    }

    private bool HasDuplicateTitle(string trimmedTitle, int? excludeId)
    {
        return _tasks.Any(t =>
            (!excludeId.HasValue || t.Id != excludeId.Value) &&
            string.Equals(t.Title, trimmedTitle, StringComparison.OrdinalIgnoreCase));
    }
}
