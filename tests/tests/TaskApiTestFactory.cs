using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace TaskTracker.Tests;

public sealed class TaskApiTestFixture : IAsyncLifetime
{
    // TODO: Kada kreiraš engineered backend projekat, dodaj <ProjectReference> u TaskTracker.Tests.csproj
    // i zameni ovaj placeholder HttpClient sa WebApplicationFactory<Program>().CreateClient()
    public HttpClient Client { get; private set; } = null!;

    public Task InitializeAsync()
    {
        Client = new HttpClient
        {
            BaseAddress = new Uri("http://localhost:5000")
        };
        return Task.CompletedTask;
    }

    public Task DisposeAsync()
    {
        Client.Dispose();
        return Task.CompletedTask;
    }
}

public static class TaskHttpExtensions
{
    public static async Task<TaskItemDto> CreateTaskAsync(
        this HttpClient client,
        object payload)
    {
        var response = await client.PostAsJsonAsync("/api/tasks", payload);
        response.EnsureSuccessStatusCode();
        var created = await response.Content.ReadFromJsonAsync<TaskItemDto>();
        Assert.NotNull(created);
        return created!;
    }

    public static async Task AssertErrorResponseAsync(this HttpResponseMessage response, System.Net.HttpStatusCode expectedStatus)
    {
        Assert.Equal(expectedStatus, response.StatusCode);
        var raw = await response.Content.ReadAsStringAsync();
        Assert.False(string.IsNullOrWhiteSpace(raw), "Odgovor o grešci ne sme biti prazan.");

        using var doc = JsonDocument.Parse(raw);
        Assert.Equal(JsonValueKind.Object, doc.RootElement.ValueKind);
    }
}