using System;
using System.Linq;
using System.Text.Json;

namespace SkyDeck;

public static class EconomyTests
{
    static void Check(bool condition, string name)
    {
        if (!condition) throw new InvalidOperationException("Economy: " + name);
    }

    // Connected fixture isolates the economy from map validation.
    static Tile Connected(Kind kind, int q, int r, int id) => new(q, r, id, kind, id, true);

    public static void Run()
    {
        var empty = new Economy(0);
        empty.Advance(Array.Empty<Tile>());
        Check(empty.State is { Population: 0, Households: 0, Employed: 0, Demand: 0,
            ProjectedReceipts: 0, ProjectedUpkeep: 0, Treasury: 2500 } &&
            empty.State.Supplies.All(s => s.Used == 0 && s.Capacity == 0), "zero inputs");
        Check(!empty.Tax(-1).Ok && !empty.Tax(31).Ok && empty.State.Tax == 12, "invalid tax");
        Check(!empty.Spend(-1).Ok && !empty.Spend(2501).Ok && empty.History.Count == 1,
            "no spending on rejection");

        var starter = Seed.Layout.Select((t, i) => Connected(t.kind, t.q, t.r, i + 2))
            .Prepend(Connected(Kind.Road, -5, 0, 1)).ToArray();
        var expanded = starter.Append(Connected(Kind.Homes, 0, 1, 16)).ToArray();
        var restored = expanded.Append(Connected(Kind.Power, 1, -1, 17)).ToArray();

        Economy Play()
        {
            var city = new Economy(Seed.Number);
            for (int i = 0; i < 8; i++) city.Advance(starter);
            var before = city.State;
            Check(before is { Tick: 8, Population: 24, Employed: 12,
                ProjectedUpkeep: 32, ProjectedReceipts: 57 }, "starter");
            Check(city.Spend(200).Ok, "construction");
            city.Refresh(expanded);
            Check(city.State.Last == before.Last && city.State.Tick == 8 &&
                city.State.Treasury == before.Treasury - 200, "separate construction row");
            for (int i = 0; i < 5; i++) city.Advance(expanded);
            var shortage = city.State;
            Check(shortage.Population == 31 && shortage.Demand < 0 &&
                shortage.Supplies.Single(s => s.Name == "Power").Capacity == 30, "power shortage");
            city.Refresh(restored);
            Check(city.State.Demand > 0 && city.State.ProjectedReceipts > shortage.ProjectedReceipts,
                "service recovery");
            for (int i = 0; i < 8; i++) city.Advance(restored);
            Check(city.State.Population == 48 && shortage.Population == 31 &&
                before.Supplies.All(s => s.Used == 24), "growth and stable snapshots");
            var full = city.State;
            Check(city.Tax(18).Ok && city.State.ProjectedReceipts > full.ProjectedReceipts &&
                city.State.Last == full.Last, "tax preview");
            city.Advance(restored);
            Check(city.State.Last.Receipts == 172 && city.State.Treasury == full.Treasury + 172 - 38,
                "tax posted");
            city.Tax(30);
            city.Advance(restored);
            Check(city.State.Population < 48, "high tax departure");
            return city;
        }

        var a = Play();
        var b = Play();
        Check(JsonSerializer.Serialize(a.State) == JsonSerializer.Serialize(b.State) &&
            a.History.SequenceEqual(b.History), "determinism");
        long balance = 2500;
        foreach (var row in a.History)
        {
            Check(balance == row.Opening, "row continuity");
            balance += row.Receipts - row.Upkeep - row.Construction;
            Check(balance == row.Closing, "row reconciliation");
        }
        Check(balance == a.State.Treasury && a.History.Count == a.State.Tick + 1,
            "treasury reconciliation");

        foreach (Kind kind in new[] { Kind.School, Kind.Clinic, Kind.Power, Kind.Water })
        {
            var city = new Economy(73);
            city.Advance(starter);
            var outage = starter.Select(t => t.Kind == kind ? t with { Connected = false } : t).ToArray();
            city.Advance(outage);
            Check(city.State.Population == 4 && city.State.Demand < 0 &&
                city.State.Supplies.Single(s => s.Name == kind.ToString()).Capacity == 0,
                "isolated " + kind);
            city.Advance(starter);
            Check(city.State.Population > 4, "reconnected " + kind);
        }
        Console.WriteLine("PASS Economy: zero, validation, seed replay, ledger, tax, four outages and recovery");
    }
}
