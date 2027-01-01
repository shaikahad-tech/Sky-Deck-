namespace SkyDeck;
public static class Seed {
 public const int Number=73, Version=1;
 public static readonly (int q,int r,Kind kind)[] Layout = {
 (-4,0,Kind.Road),(-3,0,Kind.Road),(-2,0,Kind.Road),(-1,0,Kind.Road),(0,0,Kind.Road),(1,0,Kind.Road),(2,0,Kind.Road),(3,0,Kind.Road),
 (-2,-1,Kind.Homes),(-1,1,Kind.Jobs),(2,-1,Kind.Power),(1,1,Kind.Water),(-3,1,Kind.School),(0,-1,Kind.Clinic)};
}
