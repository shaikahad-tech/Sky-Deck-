using SkyDeck;
using System.Text.Json;
using System.Text.Json.Serialization;
public sealed class Host {
    readonly object gate=new();
    readonly Func<City> fresh;
    City city;
    readonly string folder;
    string Slot=>Path.Combine(folder,"island.sav");
    string Backup=>Slot+".bak";
    public Host(Func<City> factory,string path) {
        fresh=factory; city=fresh(); folder=path;
    }
    public object Request(Order order) {
        lock(gate) {
            Result result=new(true,"");
            try {
                switch(order?.Action) {
                    case "state": break;
                    case "reset": city=fresh(); break;
                    case "save":
                        Directory.CreateDirectory(folder);
                        File.WriteAllText(Slot+".tmp",city.Save());
                        if(File.Exists(Slot)) {
                            try {
                                City.Restore(File.ReadAllText(Slot),fresh);
                                File.Copy(Slot,Backup,true);
                            } catch(Exception e) when (e is InvalidDataException or JsonException) {}
                        }
                        File.Move(Slot+".tmp",Slot,true);
                        result=new(true,"Island saved on this Mac.");
                        break;
                    case "load":
                        try { city=City.Restore(File.ReadAllText(Slot),fresh); result=new(true,"Island restored."); }
                        catch(Exception e) when (e is IOException or InvalidDataException or JsonException) {
                            if(!File.Exists(Backup)) throw;
                            city=City.Restore(File.ReadAllText(Backup),fresh);
                            result=new(true,"Main save unreadable. Restored previous save.");
                        }
                        break;
                    case null: result=new(false,"Missing command."); break;
                    default: result=city.Apply(order); break;
                }
            } catch(Exception e) when(e is IOException or InvalidDataException or JsonException or UnauthorizedAccessException) {
                result=new(false,"Save unavailable or incompatible. Current island retained.");
            }
            return new {result,state=city.Economy.State,tiles=city.Map.Tiles,
                entries=city.Economy.History.TakeLast(12).Reverse().ToArray(),prices=City.Prices,
                saved=File.Exists(Slot)||File.Exists(Backup)};
        }
    }
    public static void Serve(Func<City> factory) {
        var host=new Host(factory,".local/saves");
        var builder=WebApplication.CreateBuilder();
        builder.Logging.ClearProviders();
        builder.WebHost.UseUrls("http://127.0.0.1:5273");
        builder.Services.ConfigureHttpJsonOptions(o=>o.SerializerOptions.Converters.Add(new JsonStringEnumConverter()));
        var app=builder.Build();
        app.Use(async (ctx,next)=>{
            var req=ctx.Request;
            if(req.Host.Value!="127.0.0.1:5273" || (req.Method=="POST" &&
              (!req.HasJsonContentType() || (req.Headers.Origin.Count>0 && req.Headers.Origin!="http://127.0.0.1:5273")))){
                ctx.Response.StatusCode=403;return;
            }
            ctx.Response.Headers.CacheControl="no-store";
            ctx.Response.Headers["X-Frame-Options"]="DENY";
            await next();
        });
        foreach(var path in new[]{"index.html","map.js","app.js","style.css"}) {
            var type=path.EndsWith("js")?"text/javascript":path.EndsWith("css")?"text/css":"text/html";
            app.MapGet(path=="index.html"?"/":"/"+path,()=>Results.File(Path.GetFullPath("Preview/"+path),type+"; charset=utf-8"));
        }
        app.MapPost("/city",(Order cmd)=>host.Request(cmd));
        app.Lifetime.ApplicationStarted.Register(()=>Console.WriteLine("Sky Deck ready at http://127.0.0.1:5273/   •   Ctrl+C stops the preview"));
        app.Run();
    }
}
