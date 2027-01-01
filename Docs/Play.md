# Sky Deck • Bracken Bay

A local desktop browser preview on macOS, with the simulation and road graph in C#. The 91-parcel coast, trees, harbor, buildings, toolbar icons and effects are original procedural placeholders. No downloaded art, fonts, music or network services.

## Launch

Double-click **Play.command** in the repository root. Keep the Terminal window open. The preview opens at http://127.0.0.1:5273/ and binds only to that address. If the preview is already running the launcher reopens it. Use one tab because all tabs share one city and each playing tab requests ticks. Press Control-C in the server Terminal to stop. Save first.

From the repository root in Terminal, use `bash run.sh` to serve without opening a browser, or `bash run.sh --test` to run the regression suite. These use an existing .NET 10 SDK. On the audited Mac the script uses UE 5.9's bundled arm64 SDK 10.0.203. Its launcher lacks execute permission, so the script makes a private executable copy under ignored .local/host and references the existing SDK directories. No original tool files are changed. The preview needs those directories to remain available. No package downloads are required.

## First city

1. The map starts paused at day 12 with 24 residents. The road leads from the flag at the western pier. Hover over a parcel to check buildability. See [3D navigation and stories](Blackpine.md). Select Inspect and click a hex to see its axial coordinates, access and permanent parcel ID.
2. Choose Homes and click the + between the office tower and water tank at (0,1). Advance five days with the step button. There are now 33 people and power for 30. Growth stops. The utility penalty cuts receipts by 25% before rounding.
3. Add Power between the clinic and turbine at (1,−1). The forecast rises from $61 to $81. Advance eight days to 48 residents.
4. Raise tax six times to 18%. Last receipts still show $115, next receipts show $172. Advance one day. Treasury rises from $2,534 to $2,668. Open Ledger to check the $38 daily upkeep and the latest 12 entries. Building costs post immediately in separate rows.
5. Save. Clear the road next to the gateway and inspect the affected parcels. Isolated buildings still incur costs. Load to recover the connected town, day and finances. The inspector and playback state reset on load.
6. Extend Road east by one hex, then add Jobs beside the extension. Use Zone R or Zone C to reserve vacant parcels for later housing or jobs. Reservations do not give road access. Clear removes an object without refund. The gateway is permanent.

Drag to pan, scroll to zoom, Home to recenter. Space toggles play, F cycles 1×, 2× and 4×, period steps. A simulated day is one fixed update, nominally one second at 1×. Hiding the tab pauses play. No offline progression. Arrow keys move focus across the grid. Enter acts on the selected parcel after moving focus to the map. Keys 1–9 and 0 select tools in order, X clears, Escape returns to Inspect. Tab and Enter operate buttons. Open ? for the guide and restart option.

The local slot is `.local/saves/island.sav`, with the previous valid save in `island.sav.bak`. Save before leaving the preview. Relaunch starts a fresh seed, then Load retrieves the slot. Save version 1 replays accepted commands against the pinned starter. Future rule changes require migration or a version bump. Saves are local to this checkout. UI state is transient.

See [Status](Status.md), [shared contract](Contract.md), [economy rules](../Simulation/README.md) and [spatial API](../Spatial/README.md).
