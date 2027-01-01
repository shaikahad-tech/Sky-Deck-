using System;
using System.Collections.Generic;
namespace SkyDeck {
 public enum Kind { Empty, Road, Homes, Jobs, School, Clinic, Power, Water, Residential, Commercial }
 public sealed record Tile(int Q,int R,int Id,Kind Kind,int BuildingId,bool Connected);
 public sealed record Result(bool Ok,string Reason);
 public interface IMap {
    IReadOnlyList<Tile> Tiles { get; }
    Result Place(int q,int r,Kind kind);
    Result Remove(int q,int r);
    bool Connected(int q,int r);
 }
 public sealed record Supply(string Name,int Used,int Capacity);
 public sealed record Ledger(int Tick,long Opening,int Receipts,int Upkeep,int Construction,long Closing);
 public sealed record Snapshot(int Seed,int Tick,long Treasury,int Tax,int Population,int Households,int Homes,int Jobs,int Employed,int Demand,IReadOnlyList<Supply> Supplies,Ledger Last,int ProjectedReceipts,int ProjectedUpkeep);
 public interface IEconomy {
    Snapshot State { get; }
    IReadOnlyList<Ledger> History { get; }
    Result Tax(int percent);
    Result Spend(int amount);
    void Refresh(IReadOnlyList<Tile> tiles);
    void Advance(IReadOnlyList<Tile> tiles);
 }
}
