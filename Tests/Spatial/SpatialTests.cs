using System;
using System.Linq;

namespace SkyDeck;

public static class SpatialTests
{
    static void Check(bool ok, string message)
    {
        if (!ok) throw new InvalidOperationException("Spatial test failed: " + message);
    }
    static Tile At(IMap map, int q, int r) => map.Tiles.Single(t => t.Q == q && t.R == r);
    static void Accept(Result result) => Check(result.Ok, result.Reason);
    static void Reject(Result result, string part) =>
        Check(!result.Ok && result.Reason.Contains(part, StringComparison.OrdinalIgnoreCase),
            $"Expected rejection mentioning {part}, got '{result.Reason}'");

    public static void Run()
    {
        var map = new HexMap();
        var initial = map.Tiles;
        Check(initial.Count == 91 && initial.Select(t => t.Id).Distinct().Count() == 91, "parcel IDs");
        Check(initial.Count(t => t.Connected) == 4, "gateway and three neighboring cells");
        Reject(map.Remove(-5, 0), "gateway");
        Reject(map.Remove(4, 1), "empty");
        Reject(map.Place(5, 1, Kind.Road), "outside");
        Reject(map.Remove(int.MinValue, int.MaxValue), "outside");
        Reject(map.Place(0, 0, Kind.Empty), "choose");
        Reject(map.Place(0, 0, (Kind)99), "choose");
        Check(!map.Connected(5, 1) && ReferenceEquals(initial, map.Tiles), "invalid commands are atomic");

        Accept(map.Place(-3, 0, Kind.Road));
        Check(!map.Connected(-3, 0) && !map.Connected(-2, 0), "isolated road");
        Reject(map.Place(-2, 0, Kind.Homes), "road");
        Accept(map.Place(-4, 0, Kind.Road));
        Check(map.Connected(-3, 0) && map.Connected(-2, 0), "bridge");
        Accept(map.Place(-2, 0, Kind.Homes));
        Tile home = At(map, -2, 0);
        Check(home.BuildingId == 4 && !map.Connected(-1, 0), "buildings cannot propagate access");
        Reject(map.Place(-2, 0, Kind.Road), "occupied");
        var connected = map.Tiles;
        Accept(map.Remove(-4, 0));
        Check(!map.Connected(-3, 0) && At(map, -2, 0) == (home with { Connected = false }), "cut retains home");
        Check(connected[home.Id - 1] == home && initial[home.Id - 1].Kind == Kind.Empty, "immutable snapshots");
        Accept(map.Place(-5, 1, Kind.Road));
        Accept(map.Place(-4, 1, Kind.Road));
        Check(At(map, -2, 0) == home, "diagonal route restores access");
        Accept(map.Place(-4, 0, Kind.Road));
        Accept(map.Remove(-4, 1));
        Check(map.Connected(-2, 0), "alternate path");
        Accept(map.Remove(-2, 0));
        Check(At(map, -2, 0) == (home with { Kind = Kind.Empty, BuildingId = 0 }), "cleared parcel");
        Accept(map.Place(-2, 0, Kind.Homes));
        Check(At(map, -2, 0).BuildingId > home.BuildingId, "no object ID reuse");

        var city = new HexMap();
        foreach (var (q, r, kind) in Seed.Layout) Accept(city.Place(q, r, kind));
        Check(city.Tiles.Where(t => t.Kind != Kind.Empty).All(t => t.Connected), "starter city");
        Accept(city.Place(5, 0, Kind.Residential));
        Reject(city.Place(5, 0, Kind.Homes), "road");
        Reject(city.Place(5, 0, Kind.Jobs), "homes");
        Accept(city.Place(4, 0, Kind.Road));
        Accept(city.Place(5, 0, Kind.Homes));
        Accept(city.Place(3, 1, Kind.Commercial));
        Reject(city.Place(3, 1, Kind.Water), "jobs");
        Accept(city.Place(3, 1, Kind.Jobs));
        var replay = new HexMap();
        foreach (var (q, r, kind) in Seed.Layout) Accept(replay.Place(q, r, kind));
        Accept(replay.Place(5, 0, Kind.Residential));
        Accept(replay.Place(4, 0, Kind.Road));
        Accept(replay.Place(5, 0, Kind.Homes));
        Accept(replay.Place(3, 1, Kind.Commercial));
        Accept(replay.Place(3, 1, Kind.Jobs));
        Check(city.Tiles.SequenceEqual(replay.Tiles), "replaying accepted commands preserves IDs and network");
    }
}
