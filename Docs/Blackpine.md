# Bracken Bay and Blackpine Trail

Open Play.command and refresh any tab that still shows the old flat map. Use one tab. The main view uses WebGL 2. The previous Canvas 2D map is a fallback.

Scroll up over the map or use Street level to descend. Selecting a building first targets its nearest road. Drag to pan overhead or look around on foot. WASD moves, Shift speeds up and Space follows the original central road east into Blackpine. Use R to start again on Lantern Row. Esc returns to the map. H hides the walking overlay. Walking pauses the simulation in this tab. New construction can block the route. Walk around it with WASD. Forest walk starts at the trail entrance.

Read Bay stories from the overview, Read story on a selected structure, or E near a building or in the woods. These are fictional scenes, each with a link to background reading. The current layout has 17 authored entries. Repeated building types beyond that use short procedural variants. The journal is local. Source pages open only when chosen.

Buildings are procedural exteriors on the live parcel graph. Trees and props are decorative. Walking checks building footprints and coastline, without interiors or detailed object collision. Central sidewalks and crossings are custom to Lantern Row. Other road edges are generated from connected neighbors. The rain and wet tracks have no budget effects. Current runtime is the local WebGL preview. No Unity verification.

## Rendering

The renderer in Preview/map.js requires WebGL 2. It builds instanced tree meshes with alpha-tested boughs, rocks, grass and lanterns. Procedural texture channels feed a microfacet shader for bark, mud, wet stone, leather straps and brass, with packed soil and bark normals. A generated RGBM high dynamic range panorama supplies sky and environment reflections. Clouds are baked at scene initialization. Lighting uses a filtered directional shadow map, screen-space depth occlusion and emissive lanterns with local lights. Lanterns do not cast separate shadow maps.

The trail water pass samples a half-resolution mirrored camera on a flat plane. Rain rings, instanced rain streaks, splash points and temporary wet tracks are visual effects without fluid simulation. Fog uses 14 samples per ray. Motion blur uses camera reprojection and is disabled by reduced motion. Tone mapping, grain and color grading apply to this view.

## City checks

Browser walkthrough at 1440×900 on Apple M5. Counted 17 distinct titles, zoomed from the overhead map, opened a local story, followed Lantern Row to Blackpine, then returned to the day 19 city. Economy snapshot matched and WebGL reported no error. Verified roof selection. A fixture intercepted place and remove requests on parcel 36 to exercise geometry rebuilds without editing the live city. The initial fixture incorrectly treated Remove as a building. A corrected fixture using the command action passed. These renderer checks did not exercise live construction charges or native Unity.

## Autumn sun shower

The local preview generates four sets of tree geometry and varies rotation, width, trunk lean, branching and color per instance. A visual autumn transition advances over roughly 140 seconds from opening the preview. This is independent of simulation days. The trail includes instanced ferns, moss materials, falling and settled leaves, old flagstones, raised steps, puddle reflections, drifting light shafts and occasional soft lightning illumination. Reduced motion suppresses the lightning pulse.

A seeded erosion pass releases 8,400 droplets on a 12.5 cm grid along the trail. Sediment transport modifies the surface at initialization. The shader reads the resulting flow map to animate wet channels. There is no continuous soil loss, flooding or persistent weather state.

Birds, butterflies and rabbits have procedural movement, without AI or collision. Nature sounds is opt-in and synthesizes rain and bird calls. It switches off on returning to the map or hiding the tab. H toggles the controls. Space starts and stops the walk.

In the 1440 by 900 headless Chrome sample the forest rendered with a median animation callback interval of 18.6 ms and p95 of 24.4 ms over 60 intervals. The first staircase walkthrough, sound button state, exit, and unchanged city and parcel snapshots were checked. No WebGL error was reported. Audio quality was not evaluated by listening.
