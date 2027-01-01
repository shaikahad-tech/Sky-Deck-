# Local preview handoff

## Scope and audit

The clean repository at 0321f4831bc04ab269fc126d0ca0005aa2a734b8 contained README.md alone. The original README is untouched. No separate master prompt or device prompt files were present. The supplied A/B/C briefs guided the implementation. All work ran on one 32 GB MacBook Pro, Apple M5, arm64. No mini or Air was accessed. No Unity process or Unity editor was found in the app directories or indexed locations. Exact editor version, render pipeline and active Unity target remain unknown. Requested future build target is macOS desktop ARM64. The user approved the local preview pending Unity availability.

The runnable target is .NET 10 on macOS with a Canvas 2D browser view. This is not a Unity project. No Unity version, packages, scene, .meta files, player build or Unity test results exist yet. The C# domain uses records and other compiler features that need compatibility checks when the editor becomes available. Browser drawing and input are preview adapters. No install, paid GPU, account changes, main merge, remote push or deployment.

## Checkpoint board

| Lane and branch | Base → commit | Paths and checkpoint | Tests and dependencies |
|---|---|---|---|
| A • slice/integration | 0321f48 → 24f3cf5 | Core contracts, seed, Docs, project and launcher bootstrap | Console stub built. No Unity available. |
| C • slice/spatial | 24f3cf5 → b84e27f | Spatial and Tests/Spatial | Local compile and spatial suite passed. Integrated first at be36240. |
| B • slice/economy | 24f3cf5 → a7ec436 | Simulation and Tests/Simulation | Local compile and economy suite passed. Integrated second at 0225e46. |
| A • slice/integration | 0225e46 → 83e6dfb → 5c0f4b1 | Core/City, Preview, Tests/Integration, Play.command | Combined tests and UI walkthrough passed. Last tested code is 5c0f4b1. |
| Unity follow-up | Blocked | Editor audit, assembly boundary, scene, renderer and native build | ETA unknown until the editor is available. |

B and C worked in separate local worktrees. A handled UI and regression checks. No independent D/E or other device verification. Checkpoints describe completed work, not a 12-hour endurance test. All branches remain local.

## Acceptance evidence

On a clean detached worktree at 5c0f4b1, run `bash run.sh --test`. The actual output included:

```text
Build succeeded.
    0 Warning(s)
    0 Error(s)
PASS Spatial: bridge, alternate route, zoning, bounds, IDs and rejection
PASS Economy: zero, validation, seed replay, ledger, tax, four outages and recovery
Power: 33/30 -> 33/60. Next receipts: 61 -> 81
Tax: 12% -> 18%, receipts: 115 -> 172, treasury: 2534 -> 2668
PASS Integration: invalid placement, outage, recovery, tax settlement, network cut, save replay, version and backup
10000 days: 5.24 ms, 0.52 us/day. Process RSS: 60.4 MiB
```

| Gate | Result and reproduction |
|---|---|
| Boot | Clean worktree started with bash run.sh. Play.command subsequently started the local server from integration. HTML and listener verified. |
| Stability and accounting | Same seed and commands yielded matching snapshots and ledger. Zero capacity and population, tax bounds, rejection without spend and ledger continuity passed. |
| Road graph | Cuts, reconnection, alternate route, bounds, overlap, reservation restrictions and immutable IDs passed in C#. Browser tests placed the road extension, jobs and every service, cut and restored access. |
| Player loop | [Walkthrough](Play.md) steps 1–4 reproduced on clean launch with browser clicks and visual inspection. Separate automated browser pass verified pause, speed, stepping, taxes, shortage, ledger, parcel inspection, keyboard navigation, save/load and invalid reasons. |
| Recovery | Full state, network, object IDs, treasury and history matched after replay, including subsequent repair. Unknown version rejected. Malformed save retained current state, or recovered previous valid backup when present. |
| Visual QA | Checked 1440×900 and 1280×720. Fixed unfilled hexes found during inspection. A keyboard assertion initially assumed Load retained parcel focus. Corrected the test to navigate from the default position. Full rerun passed. No separate screen reader or physical input device tests. |

Measurements are local samples, not targets. The 10,000-day result measures a batched in-memory simulation with ledger allocation, excluding the server and renderer. Server process RSS after browser testing was about 100 MiB, excluding Chrome. On Chrome 159.0.8154.113 headless at 1440×900, 61 forced selection redraws measured median/p95 frame interval 16.7/16.8 ms and draw submission 2.3/2.5 ms. Twenty alternating tax clicks took 18.0/18.6 ms median/p95 to the next animation callback after UI update. This excludes display scanout and physical input. No Unity profiler results.

## Remaining work

- Verify the installed Unity editor, pipeline and target before creating a Unity project. Port adapters and check language support. Run edit/play tests, a clean native build, input checks and profiling on the same fixture.
- One local city, one browser clock, one save slot. No simultaneous-player support. The simulation caps at 500,000 days. Replay cost and ledger memory grow with play time. Test longer sessions and save migration before expanding.
- Placeholder buildings and cars are static. Feedback uses highlights, status text and a short population color change. No traffic routing, street avatar, advanced terrain or architecture, transit economy, large maps, mod support, or full balance pass. Services are citywide. Debt can accumulate from operations.
- Improve small-screen layout and test keyboard-only play and screen readers with a wider range of users. No LiDAR implementation. Establish the subject, device, purpose, privacy needs and performance criteria before design.
