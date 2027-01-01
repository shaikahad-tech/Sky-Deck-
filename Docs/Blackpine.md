# Blackpine Trail

Run Play.command and click Forest walk, or visit http://127.0.0.1:5273/#forest while the preview is running. Refresh an older city tab to see the button. Use one tab. Entering pauses the simulation in that tab. Esc returns to the paused city.

W/S or up/down move along a 44-unit winding path. Drag to look up or behind. Space toggles walking. R returns to the start. H hides or restores the overlay. The camera follows the trail. The scene is an independent procedural location, not a reconstruction of the city parcels. Footprints and camera state are transient.

The renderer in Preview/map.js requires WebGL 2. It builds instanced tree meshes with alpha-tested boughs, rocks, grass and lanterns. Procedural texture channels feed a microfacet shader for bark, mud, wet stone, leather straps and brass, with packed soil and bark normals. A generated RGBM high dynamic range panorama supplies sky and environment reflections. Clouds are baked at scene initialization. Lighting uses a filtered directional shadow map, screen-space depth occlusion and emissive lanterns with local lights. Lanterns do not cast separate shadow maps.

The trail water pass samples a half-resolution mirrored camera on a flat plane. Rain rings, instanced rain streaks, splash points and temporary wet tracks are visual effects without fluid simulation. Fog uses 14 samples per ray. Motion blur uses camera reprojection and is disabled by reduced motion. Tone mapping, grain and color grading apply to this view. The city overview retains its original 2D rendering.

On Apple M5 in headless Chrome at 1440×900 the final 100 animation callbacks during walking measured a 16.6 ms median interval and 17.3 ms at the 95th percentile. This measures browser cadence, not GPU time. Checked direct entry, camera pitch, hidden controls, walking, exit, re-entry and resize to 1280×720. WebGL reported no error. City tile and economy snapshots matched before and after. JavaScript syntax and whitespace checks passed. No Unity build or other device tests.
