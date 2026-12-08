using System.Globalization;
using System.Text.Json.Serialization;

namespace TaskTracker.Tests;

public sealed record TaskItemDto(
    [property: JsonPropertyName("id")] int Id,
    [property: JsonPropertyName("title")] string Title,
    [property: JsonPropertyName("description")] string? Description,
    [property: JsonPropertyName("dueDate")] string DueDate,
    [property: JsonPropertyName("priority")] string Priority,
    [property: JsonPropertyName("done")] bool Done
);

public static class SpecDates
{
    public const string Format = "dd-MM-yyyy";

    public static string TodayFormatted() =>
        DateOnly.FromDateTime(DateTime.Today).ToString(Format, CultureInfo.InvariantCulture);

    public static string DaysFromTodayFormatted(int days) =>
        DateOnly.FromDateTime(DateTime.Today.AddDays(days))
            .ToString(Format, CultureInfo.InvariantCulture);
}