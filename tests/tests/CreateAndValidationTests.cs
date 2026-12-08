using System.Net;
using System.Net.Http.Json;
using Xunit;

namespace TaskTracker.Tests;

public sealed class CreateAndValidationTests(TaskApiTestFixture fixture) : IClassFixture<TaskApiTestFixture>
{
    private readonly HttpClient _client = fixture.Client;

    [Fact]
    public async Task Post_ValidTask_Returns201WithLocationAndDefaults()
    {
        var dueDate = SpecDates.DaysFromTodayFormatted(3);
        var payload = new
        {
            title = "  Pripremiti prezentaciju  ",
            description = "",
            dueDate
        };

        var response = await _client.PostAsJsonAsync("/api/tasks", payload);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.NotNull(response.Headers.Location);

        var task = await response.Content.ReadFromJsonAsync<TaskItemDto>();
        Assert.NotNull(task);
        Assert.True(task!.Id >= 1);
        Assert.Equal("Pripremiti prezentaciju", task.Title);
        Assert.Null(task.Description);
        Assert.Equal(dueDate, task.DueDate);
        Assert.Equal("medium", task.Priority);
        Assert.False(task.Done);
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData(null)]
    public async Task Post_MissingOrWhitespaceTitle_Returns400(string? title)
    {
        var payload = new
        {
            title,
            dueDate = SpecDates.TodayFormatted()
        };

        var response = await _client.PostAsJsonAsync("/api/tasks", payload);
        await response.AssertErrorResponseAsync(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Post_TitleLongerThan100AfterTrim_Returns400()
    {
        var longTitle = "  " + new string('a', 101) + "  ";
        var response = await _client.PostAsJsonAsync("/api/tasks", new
        {
            title = longTitle,
            dueDate = SpecDates.TodayFormatted()
        });

        await response.AssertErrorResponseAsync(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Post_DuplicateTitleCaseAndTrimInsensitive_Returns400()
    {
        var uniqueBase = $"SpecTest-{Guid.NewGuid():N}";
        var dueDate = SpecDates.DaysFromTodayFormatted(1);

        var first = await _client.PostAsJsonAsync("/api/tasks", new
        {
            title = $"  {uniqueBase}  ",
            dueDate
        });
        Assert.Equal(HttpStatusCode.Created, first.StatusCode);

        var duplicate = await _client.PostAsJsonAsync("/api/tasks", new
        {
            title = uniqueBase.ToUpperInvariant(),
            dueDate
        });
        await duplicate.AssertErrorResponseAsync(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Post_DescriptionLongerThan500_Returns400()
    {
        var response = await _client.PostAsJsonAsync("/api/tasks", new
        {
            title = $"Opis-{Guid.NewGuid():N}",
            description = new string('x', 501),
            dueDate = SpecDates.TodayFormatted()
        });

        await response.AssertErrorResponseAsync(HttpStatusCode.BadRequest);
    }

    [Theory]
    [InlineData("30-02-2026")]
    [InlineData("2026-12-10")]
    [InlineData("2026/12/10")]
    [InlineData("nije-datum")]
    public async Task Post_InvalidDueDateFormatOrCalendarDate_Returns400(string invalidDate)
    {
        var response = await _client.PostAsJsonAsync("/api/tasks", new
        {
            title = $"Datum-{Guid.NewGuid():N}",
            dueDate = invalidDate
        });

        await response.AssertErrorResponseAsync(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Post_DueDateBeforeToday_Returns400()
    {
        var yesterday = SpecDates.DaysFromTodayFormatted(-1);
        var response = await _client.PostAsJsonAsync("/api/tasks", new
        {
            title = $"Proslost-{Guid.NewGuid():N}",
            dueDate = yesterday
        });

        await response.AssertErrorResponseAsync(HttpStatusCode.BadRequest);
    }

    [Theory]
    [InlineData("Low", "low")]
    [InlineData("HIGH", "high")]
    [InlineData("Medium", "medium")]
    public async Task Post_PriorityNormalizedToLowercase(string inputPriority, string expectedPriority)
    {
        var response = await _client.PostAsJsonAsync("/api/tasks", new
        {
            title = $"Prioritet-{Guid.NewGuid():N}",
            dueDate = SpecDates.TodayFormatted(),
            priority = inputPriority
        });

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var created = await response.Content.ReadFromJsonAsync<TaskItemDto>();
        Assert.NotNull(created);
        Assert.Equal(expectedPriority, created!.Priority);
    }
}