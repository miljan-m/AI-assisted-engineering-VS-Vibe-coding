using System.Globalization;
using System.Text.Json;
using TaskTrackerApi.Models;

namespace TaskTrackerApi.Validation;

public static class TaskValidation
{
    public const string DateFormat = "dd-MM-yyyy";

    private static readonly HashSet<string> AllowedPriorities = new(StringComparer.OrdinalIgnoreCase)
    {
        "low",
        "medium",
        "high"
    };

    public static bool TryParsePositiveId(string? rawId, out int id, out string? error)
    {
        if (!int.TryParse(rawId, NumberStyles.Integer, CultureInfo.InvariantCulture, out id) || id < 1)
        {
            error = "Identifikator zadatka mora biti pozitivan ceo broj (>= 1).";
            return false;
        }

        error = null;
        return true;
    }

    public static bool TryValidateTitle(string? rawTitle, out string trimmedTitle, out string? error)
    {
        if (rawTitle is null)
        {
            trimmedTitle = string.Empty;
            error = "Naslov je obavezan.";
            return false;
        }

        trimmedTitle = rawTitle.Trim();
        if (trimmedTitle.Length is < 1 or > 100)
        {
            error = "Naslov nakon uklanjanja razmaka mora imati između 1 i 100 znakova.";
            return false;
        }

        error = null;
        return true;
    }

    public static bool TryValidateDescription(string? rawDescription, out string? normalizedDescription, out string? error)
    {
        if (string.IsNullOrEmpty(rawDescription))
        {
            normalizedDescription = null;
            error = null;
            return true;
        }

        if (rawDescription.Length > 500)
        {
            normalizedDescription = null;
            error = "Opis može imati najviše 500 znakova.";
            return false;
        }

        normalizedDescription = rawDescription;
        error = null;
        return true;
    }

    public static bool TryParseDueDate(string? rawDueDate, out DateOnly dueDate, out string? error)
    {
        if (string.IsNullOrWhiteSpace(rawDueDate) ||
            !DateOnly.TryParseExact(rawDueDate, DateFormat, CultureInfo.InvariantCulture, DateTimeStyles.None, out dueDate))
        {
            dueDate = default;
            error = $"Rok mora biti validan kalendarski datum u formatu {DateFormat}.";
            return false;
        }

        error = null;
        return true;
    }

    public static bool TryValidateDueDateNotInPast(DateOnly dueDate, out string? error)
    {
        var today = DateOnly.FromDateTime(DateTime.Today);
        if (dueDate < today)
        {
            error = "Rok pri kreiranju zadatka ne sme biti pre današnjeg datuma.";
            return false;
        }

        error = null;
        return true;
    }

    public static bool TryValidatePriority(string? rawPriority, bool allowMissingDefault, out string normalizedPriority, out string? error)
    {
        if (rawPriority is null)
        {
            if (allowMissingDefault)
            {
                normalizedPriority = "medium";
                error = null;
                return true;
            }

            normalizedPriority = string.Empty;
            error = "Prioritet mora biti \"low\", \"medium\" ili \"high\".";
            return false;
        }

        if (!AllowedPriorities.Contains(rawPriority))
        {
            normalizedPriority = string.Empty;
            error = "Prioritet mora biti \"low\", \"medium\" ili \"high\".";
            return false;
        }

        normalizedPriority = rawPriority.ToLowerInvariant();
        error = null;
        return true;
    }

    public static bool TryParseCreatePayload(JsonElement root, out CreateTaskCommand? command, out string? error)
    {
        command = null;
        if (root.ValueKind != JsonValueKind.Object)
        {
            error = "Telo zahteva mora biti JSON objekat.";
            return false;
        }

        string? rawTitle = null;
        if (root.TryGetProperty("title", out var titleProp))
        {
            if (titleProp.ValueKind == JsonValueKind.String)
                rawTitle = titleProp.GetString();
            else if (titleProp.ValueKind != JsonValueKind.Null)
            {
                error = "Naslov mora biti tekst.";
                return false;
            }
        }

        if (!TryValidateTitle(rawTitle, out var title, out error))
            return false;

        string? rawDescription = null;
        if (root.TryGetProperty("description", out var descProp))
        {
            if (descProp.ValueKind == JsonValueKind.String)
                rawDescription = descProp.GetString();
            else if (descProp.ValueKind != JsonValueKind.Null)
            {
                error = "Opis mora biti tekst ili null.";
                return false;
            }
        }

        if (!TryValidateDescription(rawDescription, out var description, out error))
            return false;

        string? rawDueDate = null;
        if (root.TryGetProperty("dueDate", out var dueDateProp))
        {
            if (dueDateProp.ValueKind == JsonValueKind.String)
                rawDueDate = dueDateProp.GetString();
            else if (dueDateProp.ValueKind != JsonValueKind.Null)
            {
                error = $"Rok mora biti tekst u formatu {DateFormat}.";
                return false;
            }
        }

        if (!TryParseDueDate(rawDueDate, out var dueDate, out error))
            return false;

        if (!TryValidateDueDateNotInPast(dueDate, out error))
            return false;

        string? rawPriority = null;
        if (root.TryGetProperty("priority", out var priorityProp))
        {
            if (priorityProp.ValueKind == JsonValueKind.String)
                rawPriority = priorityProp.GetString();
            else if (priorityProp.ValueKind != JsonValueKind.Null)
            {
                error = "Prioritet mora biti tekst.";
                return false;
            }
        }

        if (!TryValidatePriority(rawPriority, allowMissingDefault: true, out var priority, out error))
            return false;

        var done = false;
        if (root.TryGetProperty("done", out var doneProp))
        {
            if (doneProp.ValueKind is JsonValueKind.True or JsonValueKind.False)
                done = doneProp.GetBoolean();
            else if (doneProp.ValueKind != JsonValueKind.Null)
            {
                error = "Status \"done\" mora biti logička vrednost (true/false).";
                return false;
            }
        }

        command = new CreateTaskCommand(title, description, dueDate, priority, done);
        error = null;
        return true;
    }

    public static bool TryParsePatchPayload(JsonElement root, out PatchTaskCommand? command, out string? error)
    {
        command = null;
        if (root.ValueKind != JsonValueKind.Object)
        {
            error = "Telo zahteva mora biti JSON objekat.";
            return false;
        }

        var hasTitle = false;
        string? title = null;
        if (root.TryGetProperty("title", out var titleProp))
        {
            hasTitle = true;
            if (titleProp.ValueKind != JsonValueKind.String)
            {
                error = "Naslov mora biti tekst.";
                return false;
            }

            if (!TryValidateTitle(titleProp.GetString(), out title, out error))
                return false;
        }

        var hasDescription = false;
        string? description = null;
        if (root.TryGetProperty("description", out var descProp))
        {
            hasDescription = true;
            string? rawDesc;
            if (descProp.ValueKind == JsonValueKind.Null)
                rawDesc = null;
            else if (descProp.ValueKind == JsonValueKind.String)
                rawDesc = descProp.GetString();
            else
            {
                error = "Opis mora biti tekst ili null.";
                return false;
            }

            if (!TryValidateDescription(rawDesc, out description, out error))
                return false;
        }

        var hasPriority = false;
        string? priority = null;
        if (root.TryGetProperty("priority", out var priorityProp))
        {
            hasPriority = true;
            if (priorityProp.ValueKind != JsonValueKind.String)
            {
                error = "Prioritet mora biti tekst.";
                return false;
            }

            if (!TryValidatePriority(priorityProp.GetString(), allowMissingDefault: false, out priority, out error))
                return false;
        }

        var hasDone = false;
        var done = false;
        if (root.TryGetProperty("done", out var doneProp))
        {
            hasDone = true;
            if (doneProp.ValueKind is not (JsonValueKind.True or JsonValueKind.False))
            {
                error = "Status \"done\" mora biti logička vrednost (true/false).";
                return false;
            }

            done = doneProp.GetBoolean();
        }

        command = new PatchTaskCommand
        {
            HasTitle = hasTitle,
            Title = title,
            HasDescription = hasDescription,
            Description = description,
            HasPriority = hasPriority,
            Priority = priority,
            HasDone = hasDone,
            Done = done
        };
        error = null;
        return true;
    }
}
