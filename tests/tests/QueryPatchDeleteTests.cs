using System.Net;
using System.Net.Http.Json;
using Xunit;

namespace TaskTracker.Tests;

public sealed class QueryPatchDeleteTests(TaskApiTestFixture fixture) : IClassFixture<TaskApiTestFixture>
{
    private readonly HttpClient _client = fixture.Client;

    [Fact]
    public async Task GetTasks_InvalidQueryParams_Return400()
    {
        var r1 = await _client.GetAsync("/api/tasks?done=mozda");
        await r1.AssertErrorResponseAsync(HttpStatusCode.BadRequest);

        var r2 = await _client.GetAsync("/api/tasks?dueDate=2026-12-10");
        await r2.AssertErrorResponseAsync(HttpStatusCode.BadRequest);

        var r3 = await _client.GetAsync("/api/tasks?sort=random");
        await r3.AssertErrorResponseAsync(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task GetById_InvalidOrMissingId_Returns400Or404()
    {
        var badId = await _client.GetAsync("/api/tasks/0");
        await badId.AssertErrorResponseAsync(HttpStatusCode.BadRequest);

        var negativeId = await _client.GetAsync("/api/tasks/-5");
        await negativeId.AssertErrorResponseAsync(HttpStatusCode.BadRequest);

        var missing = await _client.GetAsync("/api/tasks/999999");
        await missing.AssertErrorResponseAsync(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Patch_AtomicValidationFailure_DoesNotMutateExistingFields()
    {
        var originalTitle = $"Atom-{Guid.NewGuid():N}";
        var dueDate = SpecDates.DaysFromTodayFormatted(2);
        var created = await _client.CreateTaskAsync(new
        {
            title = originalTitle,
            description = "Prvobitni opis",
            dueDate,
            priority = "low"
        });

        var invalidPatch = await _client.PatchAsJsonAsync($"/api/tasks/{created.Id}", new
        {
            description = new string('z', 501), // neispravno polje
            done = true
        });
        await invalidPatch.AssertErrorResponseAsync(HttpStatusCode.BadRequest);

        var current = await _client.GetFromJsonAsync<TaskItemDto>($"/api/tasks/{created.Id}");
        Assert.NotNull(current);
        Assert.Equal(originalTitle, current!.Title);
        Assert.Equal("Prvobitni opis", current.Description);
        Assert.False(current.Done);
        Assert.Equal("low", current.Priority);
    }

    [Fact]
    public async Task Patch_ClearDescriptionWithEmptyOrNull_SetsDescriptionToNull()
    {
        var created = await _client.CreateTaskAsync(new
        {
            title = $"OpisBrisanje-{Guid.NewGuid():N}",
            description = "Neki opis",
            dueDate = SpecDates.TodayFormatted()
        });

        var patchEmpty = await _client.PatchAsJsonAsync($"/api/tasks/{created.Id}", new
        {
            description = ""
        });
        Assert.Equal(HttpStatusCode.OK, patchEmpty.StatusCode);
        var updated = await patchEmpty.Content.ReadFromJsonAsync<TaskItemDto>();
        Assert.NotNull(updated);
        Assert.Null(updated!.Description);
    }

    [Fact]
    public async Task Delete_ExistingTask_Returns204AndThen404()
    {
        var created = await _client.CreateTaskAsync(new
        {
            title = $"Brisanje-{Guid.NewGuid():N}",
            dueDate = SpecDates.TodayFormatted()
        });

        var firstDelete = await _client.DeleteAsync($"/api/tasks/{created.Id}");
        Assert.Equal(HttpStatusCode.NoContent, firstDelete.StatusCode);

        var secondDelete = await _client.DeleteAsync($"/api/tasks/{created.Id}");
        await secondDelete.AssertErrorResponseAsync(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task ConcurrentPosts_AssignUniqueSequentialIds()
    {
        var dueDate = SpecDates.DaysFromTodayFormatted(5);
        var tasks = Enumerable.Range(0, 10)
            .Select(i => _client.PostAsJsonAsync("/api/tasks", new
            {
                title = $"Konkurent-{Guid.NewGuid():N}-{i}",
                dueDate
            }))
            .ToArray();

        var responses = await Task.WhenAll(tasks);
        Assert.All(responses, r => Assert.Equal(HttpStatusCode.Created, r.StatusCode));

        var createdItems = new List<TaskItemDto>();
        foreach (var r in responses)
        {
            var item = await r.Content.ReadFromJsonAsync<TaskItemDto>();
            Assert.NotNull(item);
            createdItems.Add(item!);
        }

        Assert.Equal(createdItems.Count, createdItems.Select(x => x.Id).Distinct().Count());
    }
}