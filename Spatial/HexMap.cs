using System;
using System.Collections.Generic;

namespace SkyDeck;

/// <summary>Radius-five axial grid. Road edges are implicit between neighboring road cells.</summary>
public sealed class HexMap : IMap
{
    const int Radius = 5;
    const string Outside = "Outside the island. Choose a land parcel.";
    static readonly (int q, int r)[] Directions =
        { (1, 0), (1, -1), (0, -1), (-1, 0), (-1, 1), (0, 1) };

    readonly Dictionary<(int, int), int> index = new();
    readonly List<int>[] neighbors;
    readonly int gateway;
    int nextObjectId = 1;
    public IReadOnlyList<Tile> Tiles { get; private set; }

    public HexMap()
    {
        var cells = new List<Tile>();
        for (int r = -Radius; r <= Radius; r++)
        for (int q = -Radius; q <= Radius; q++)
        {
            if (Math.Abs(q + r) > Radius) continue;
            index.Add((q, r), cells.Count);
            cells.Add(new Tile(q, r, cells.Count + 1, Kind.Empty, 0, false));
        }

        neighbors = new List<int>[cells.Count];
        foreach (Tile cell in cells)
        {
            var adjacent = new List<int>(6);
            foreach (var (dq, dr) in Directions)
                if (index.TryGetValue((cell.Q + dq, cell.R + dr), out int n))
                    adjacent.Add(n);
            neighbors[cell.Id - 1] = adjacent;
        }
        gateway = index[(-Radius, 0)];
        Tiles = cells.AsReadOnly();
        Replace(gateway, Kind.Road);
    }

    public bool Connected(int q, int r) =>
        index.TryGetValue((q, r), out int i) && Tiles[i].Connected;

    public Result Place(int q, int r, Kind kind)
    {
        if (!index.TryGetValue((q, r), out int i)) return new(false, Outside);
        if (kind == Kind.Empty || !Enum.IsDefined(typeof(Kind), kind))
            return new(false, "Choose a building, road or zone.");

        switch (Tiles[i].Kind)
        {
            case Kind.Empty: break;
            case Kind.Residential:
                if (kind != Kind.Homes) return new(false, "Reserved for homes. Clear the zone first.");
                break;
            case Kind.Commercial:
                if (kind != Kind.Jobs) return new(false, "Reserved for jobs. Clear the zone first.");
                break;
            default: return new(false, "Parcel occupied. Clear it first.");
        }

        if (kind != Kind.Road && kind != Kind.Residential && kind != Kind.Commercial && !Tiles[i].Connected)
            return new(false, "Needs an adjacent road connected to the gateway.");
        return Replace(i, kind);
    }

    public Result Remove(int q, int r)
    {
        if (!index.TryGetValue((q, r), out int i)) return new(false, Outside);
        if (i == gateway) return new(false, "The gateway road is permanent.");
        if (Tiles[i].Kind == Kind.Empty) return new(false, "Parcel is already empty.");
        return Replace(i, Kind.Empty);
    }

    Result Replace(int i, Kind kind)
    {
        var next = new Tile[Tiles.Count];
        for (int n = 0; n < next.Length; n++) next[n] = Tiles[n];
        next[i] = next[i] with { Kind = kind, BuildingId = kind == Kind.Empty ? 0 : nextObjectId++ };

        // Reachability may change only on road edits. A non-road cell retains
        // its frontage flag when it changes from one non-road use to another.
        if (kind == Kind.Road || Tiles[i].Kind == Kind.Road)
        {
            var reached = new bool[next.Length];
            var roads = new Queue<int>();
            reached[gateway] = true;
            roads.Enqueue(gateway);
            while (roads.Count != 0)
            {
                int road = roads.Dequeue();
                foreach (int neighbor in neighbors[road])
                {
                    if (reached[neighbor]) continue;
                    reached[neighbor] = true;
                    if (next[neighbor].Kind == Kind.Road) roads.Enqueue(neighbor);
                }
            }
            for (int n = 0; n < next.Length; n++)
                if (next[n].Connected != reached[n])
                    next[n] = next[n] with { Connected = reached[n] };
        }
        Tiles = Array.AsReadOnly(next);
        return new(true, "");
    }
}
