using System;
using System.Collections.Generic;

namespace SkyDeck;

public sealed class Economy : IEconomy
{
    readonly List<Ledger> ledger = new();
    readonly int seed;
    long treasury = 2500;
    int tick, population, rate = 12;
    Ledger last = new(0, 2500, 0, 0, 0, 2500);
    int homes, jobs, power, water, school, clinic, upkeep;

    public Snapshot State { get; private set; }
    public IReadOnlyList<Ledger> History { get; }

    public Economy(int seed)
    {
        this.seed = seed;
        History = ledger.AsReadOnly();
        Publish();
    }

    public Result Tax(int percent)
    {
        if (percent < 0 || percent > 30)
            return new(false, "Tax must be between 0% and 30%.");
        rate = percent;
        Publish();
        return new(true, "");
    }

    public Result Spend(int amount)
    {
        if (amount < 0) return new(false, "Construction cost cannot be negative.");
        if (amount == 0) return new(true, "");
        if (amount > treasury) return new(false, "Insufficient treasury for construction.");
        ledger.Add(new(tick, treasury, 0, 0, amount, treasury - amount));
        treasury -= amount;
        State = State with { Treasury = treasury };
        return new(true, "");
    }

    public void Refresh(IReadOnlyList<Tile> tiles)
    {
        homes = jobs = power = water = school = clinic = upkeep = 0;
        foreach (var tile in tiles)
        {
            // Isolated structures still cost money, but supply no capacity.
            switch (tile.Kind)
            {
                case Kind.Road: upkeep++; break;
                case Kind.Homes: upkeep++; if (tile.Connected) homes += 24; break;
                case Kind.Jobs: upkeep += 2; if (tile.Connected) jobs += 24; break;
                case Kind.School: upkeep += 5; if (tile.Connected) school += 48; break;
                case Kind.Clinic: upkeep += 5; if (tile.Connected) clinic += 60; break;
                case Kind.Water: upkeep += 5; if (tile.Connected) water += 48; break;
                case Kind.Power: upkeep += 5; if (tile.Connected) power += 30; break;
            }
        }
        Publish();
    }

    public void Advance(IReadOnlyList<Tile> tiles)
    {
        Refresh(tiles);
        int receipts = State.ProjectedReceipts;
        long closing = treasury + receipts - upkeep;
        last = new(++tick, treasury, receipts, upkeep, 0, closing);
        ledger.Add(last);
        treasury = closing;

        // Settle the opening population first. Migration affects tomorrow's bill.
        if (population > homes) population = homes;
        else if (rate > 24 || State.Households > jobs) population = Math.Max(0, population - 2);
        else if (State.Demand > 0)
        {
            int arrivals = 2 + (int)(unchecked((uint)seed + (uint)tick) % 3);
            population = Math.Min(Math.Min(homes, jobs * 2), population + arrivals);
        }
        Publish();
    }

    void Publish()
    {
        var supplies = Array.AsReadOnly(new Supply[] {
            new("Power", population, power), new("Water", population, water),
            new("School", population, school), new("Clinic", population, clinic)
        });
        int households = (population + 1) / 2;
        int employed = Math.Min(jobs, households);
        int productivity = 100;
        if (population > power) productivity -= 25;
        if (population > water) productivity -= 25;
        int receipts = (int)((long)employed * 40 * rate * productivity / 10000);
        int capacity = Math.Min(Math.Min(school, clinic), Math.Min(power, water));
        int demand = 0;
        if (population > homes || households > jobs || rate > 24) demand = -25;
        else if (population > capacity) demand = -10;
        else if (capacity > 0 && population < homes && population < 2 * jobs)
            demand = 100 - rate * 4;
        State = new(seed, tick, treasury, rate, population, households, homes, jobs,
            employed, demand, supplies, last, receipts, upkeep);
    }
}
