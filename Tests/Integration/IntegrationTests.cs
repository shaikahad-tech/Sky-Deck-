using System.Diagnostics;
using System.Text.Json;
using SkyDeck;
public static class IntegrationTests {
    public static void Run(Func<City> fresh) {
        void Assert(bool ok,string why) { if(!ok) throw new Exception(why); }
        City city=fresh();
        void Send(Order order) {var result=city.Apply(order);Assert(result.Ok,result.Reason);}
        string Digest(City c)=>JsonSerializer.Serialize(new {c.Map.Tiles,c.Economy.State,c.Economy.History});
        var start=Digest(city);
        Assert(!city.Apply(new("place",5,0,"Jobs")).Ok && !city.Apply(new("place",0,0,"Homes")).Ok &&
               start==Digest(city),"Rejected commands changed state");
        Send(new("place",0,1,"Homes"));
        Send(new("tick",Value:5));
        var outage=city.Economy.State;
        Assert(outage.Population>30 && outage.Demand<0,"Expected power deficit");
        Send(new("place",1,-1,"Power"));
        var recovery=city.Economy.State;
        Assert(recovery.Demand>0 && recovery.ProjectedReceipts>outage.ProjectedReceipts,"Recovery");
        Console.WriteLine($"Power: {outage.Population}/30 -> {recovery.Population}/60. Next receipts: {outage.ProjectedReceipts} -> {recovery.ProjectedReceipts}");
        Send(new("tick",Value:8));
        Send(new("tax",Value:18));
        var forecast=city.Economy.State;
        Send(new("tick",Value:1));
        var posted=city.Economy.State;
        Console.WriteLine($"Tax: 12% -> 18%, receipts: {forecast.Last.Receipts} -> {posted.Last.Receipts}, treasury: {forecast.Treasury} -> {posted.Treasury}");
        Assert(posted.Last.Receipts==172 && posted.Treasury==forecast.Treasury+134,"Posted income");
        Send(new("remove",-4,0));
        Assert(city.Economy.State.Homes==0,"Disconnected homes");
        var clone=City.Restore(city.Save(),fresh);
        Assert(Digest(city)==Digest(clone),"Save did not preserve full state");
        foreach(var c in new[]{city,clone}) {
            Assert(c.Apply(new("place",-4,0,"Road")).Ok,"Repair");
            Assert(c.Apply(new("tick",Value:1)).Ok,"Step");
        }
        Assert(city.Economy.State.Homes==48 && Digest(city)==Digest(clone),"Replay diverged");
        try {City.Restore(city.Save().Replace("\"Version\":1","\"Version\":99"),fresh);throw new Exception("Version");}
        catch(InvalidDataException){}
        var folder=Directory.CreateTempSubdirectory("skydeck-");
        try {
            var host=new Host(fresh,folder.FullName);
            string Request(string action)=>JsonSerializer.Serialize(host.Request(new Order(action)));
            Request("save");
            host.Request(new("tick",Value:2));
            var before=Request("state");
            var slot=Path.Combine(folder.FullName,"island.sav");
            File.WriteAllText(slot,"{");
            Assert(Request("load").Contains("retained") && Request("state")==before,"Bad save altered city");
            Request("save");var prev=Request("state");
            host.Request(new("tick",Value:3));
            Request("save");
            File.WriteAllText(slot,"{");
            Assert(Request("load").Contains("previous") && prev==Request("state"),"Backup recovery");
        } finally {folder.Delete(true);}
        Console.WriteLine("PASS Integration: invalid placement, outage, recovery, tax settlement, network cut, save replay, version and backup");
        var sw=Stopwatch.StartNew();
        Send(new("tick",Value:10000));sw.Stop();
        Console.WriteLine($"10000 days: {sw.Elapsed.TotalMilliseconds:F2} ms, {sw.Elapsed.TotalMilliseconds/10:F2} us/day. Process RSS: {Process.GetCurrentProcess().WorkingSet64/1048576.0:F1} MiB");
    }
}
