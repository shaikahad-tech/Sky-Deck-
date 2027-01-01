using SkyDeck;
City Fresh()=>new(new HexMap(),new Economy(Seed.Number));
if(args.Contains("--test")) {
    SpatialTests.Run();
    Console.WriteLine("PASS Spatial: bridge, alternate route, zoning, bounds, IDs and rejection");
    EconomyTests.Run();
    IntegrationTests.Run(Fresh);
} else Host.Serve(Fresh);
