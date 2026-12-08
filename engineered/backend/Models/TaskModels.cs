using System.Text.Json.Serialization;

namespace TaskTrackerApi.Models;

public sealed record TaskDto(
    [property: JsonPropertyName("id")] int Id,
    [property: JsonPropertyName("title")] string Title,
    [property: JsonPropertyName("description")] string? Description,
    [property: JsonPropertyName("dueDate")] string DueDate,
    [property: JsonPropertyName("priority")] string Priority,
    [property: JsonPropertyName("done")] bool Done
);

public sealed class TaskEntity
{
    public int Id { get; init; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateOnly DueDate { get; init; }
    public string Priority { get; set; } = "medium";
    public bool Done { get; set; }

    public TaskDto ToDto(string dateFormat) => new(
        Id,
        Title,
        Description,
        DueDate.ToString(dateFormat, System.Globalization.CultureInfo.InvariantCulture),
        Priority,
        Done
    );
}

public sealed record CreateTaskCommand(
    string Title,
    string? Description,
    DateOnly DueDate,
    string Priority,
    bool Done
);

public sealed class PatchTaskCommand
{
    public bool HasTitle { get; init; }
    public string? Title { get; init; }

    public bool HasDescription { get; init; }
    public string? Description { get; init; }

    public bool HasPriority { get; init; }
    public string? Priority { get; init; }

    public bool HasDone { get; init; }
    public bool Done { get; init; }
}
