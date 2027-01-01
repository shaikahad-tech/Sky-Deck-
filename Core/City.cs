using System.Text.Json;
namespace SkyDeck;

public sealed record Order(string Action, int Q=0, int R=0, string Tool="", int Value=0);
public sealed record Archive(int Version, int Seed, List<Order> Commands);
public sealed class City {
    public readonly IMap Map;
    public readonly IEconomy Economy;
    readonly List<Order> journal = new();
    public static readonly Dictionary<string,int> Prices = new() {
        ["Road"]=45, ["Homes"]=240, ["Jobs"]=310, ["School"]=350, ["Clinic"]=400,
        ["Power"]=450, ["Water"]=340, ["Residential"]=10, ["Commercial"]=10
    };
    public City(IMap map, IEconomy economy) {
        Map=map; Economy=economy;
        foreach(var (q,r,kind) in Seed.Layout) {
            var result=map.Place(q,r,kind);
            if(!result.Ok) throw new InvalidOperationException(result.Reason);
        }
        economy.Refresh(map.Tiles);
        for(int day=0;day<12;day++) economy.Advance(map.Tiles);
    }

    public Result Apply(Order cmd) {
        Result result;
        switch(cmd.Action) {
            case "tick":
                if(cmd.Value<1 || cmd.Value>10000 || Economy.State.Tick>500000-cmd.Value)
                    return new(false,"Day limit reached. Start a new island.");
                for(int i=0;i<cmd.Value;i++) Economy.Advance(Map.Tiles);
                result=new(true,"");
                break;
            case "tax":
                result=Economy.Tax(cmd.Value);
                break;
            case "place":
                if(cmd.Tool==null || !Prices.TryGetValue(cmd.Tool,out int cost)) return new(false,"Choose a building.");
                if(Economy.State.Treasury<cost) return new(false,"Insufficient treasury.");
                result=Map.Place(cmd.Q,cmd.R,Enum.Parse<Kind>(cmd.Tool));
                if(result.Ok) {
                    if(!Economy.Spend(cost).Ok) throw new InvalidOperationException("Construction charge failed.");
                    Economy.Refresh(Map.Tiles);
                }
                break;
            case "remove":
                result=Map.Remove(cmd.Q,cmd.R);
                if(result.Ok) Economy.Refresh(Map.Tiles);
                break;
            default: return new(false,"Unknown action.");
        }
        if(result.Ok) {
            if(cmd.Action=="tick" && journal.LastOrDefault() is {Action:"tick"} last && last.Value+cmd.Value<=10000)
                journal[^1]=last with {Value=last.Value+cmd.Value};
            else journal.Add(cmd);
        }
        return result;
    }
    public string Save()=>JsonSerializer.Serialize(new Archive(Seed.Version,Seed.Number,journal));
    public static City Restore(string json,Func<City> fresh) {
        var file=JsonSerializer.Deserialize<Archive>(json);
        if(file?.Version!=Seed.Version || file.Seed!=Seed.Number || file.Commands==null)
            throw new InvalidDataException("Incompatible save.");
        var city=fresh();
        foreach(var cmd in file.Commands)
            if(cmd==null || !city.Apply(cmd).Ok) throw new InvalidDataException("Invalid replay.");
        return city;
    }
}
