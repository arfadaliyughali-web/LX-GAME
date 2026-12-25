# LX GAME — Main Unity world streaming setup

Target project: Unity 2022.3.62f2 at repository root. This is the main game project, not the LXPHERE website.

## New system

`Assets/LXGame/Scripts/World/LXWorldChunkStreamer.cs` adds a deterministic chunk streamer:

- Loads nearby 128 m terrain chunks around the assigned player and unloads distant chunks.
- Uses world-coordinate seeded height sampling so adjacent chunk borders share the same elevation.
- Creates a connected local-street grid at chunk boundaries; adjacent segments meet at the same world coordinates.
- Adds wider regional arterial roads on a configurable world grid.
- Selects city, rural, forest, industrial and coast biome zones deterministically from chunk coordinates.
- Uses fixed residential/industrial lot positions with seeded variation rather than unrestricted random house placement.
- Keeps building lots away from the chunk-edge road reserves and creates a driveway to the nearest local street.
- Supports optional production prefab arrays and material assignments. Primitive fallback geometry is only greybox placeholder art.
- Builds a limited number of chunks per frame and discards stale queued chunk requests after the player moves.

## Unity scene integration

1. Open the root Unity project in Unity 2022.3.62f2.
2. Add an empty scene object named `LX World Streaming Manager`.
3. Add `LXWorldChunkStreamer` to it.
4. Assign the player/root Transform explicitly in the **Player and streaming** field. Do not rely on the main camera unless it is actually the player's world position.
5. Assign optimized terrain, road, forest, rural, industrial and coast materials.
6. Assign production tree, rural home, industrial building, city building and streetlight prefabs. Ensure building prefabs have appropriate colliders and correct ground pivots.
7. Start with load radius 2 or 3 on Android; profile memory and frame time before increasing it.
8. Disable or remove the old finite `LXCityGenerator` from the scene when this streamer owns the same area, otherwise two generators may overlap and recreate the road/building conflicts.
9. Test by driving across several chunk borders in all four directions. Check that road surfaces meet, terrain does not show gaps, old chunks unload, and revisiting an area recreates the same layout.

## Important limitations

This is a foundation for an effectively unbounded streamed landscape, not a completed seamless open world. The first pass generates deterministic biome regions, roads, placeholder buildings and forest props. It does not yet generate realistic rivers, coastlines, a complete airport/port, flyover ramps, railways, traffic AI, pedestrian systems, interiors, missions, or polished production assets. Those must be integrated and tested as separate systems. The current GitHub connector cannot run Unity Editor or Android builds, so Unity compilation, scene assembly, Play Mode testing and device profiling remain required before the system can be called playable.

## Authored river, coastline and flyover geometry

`LXCityEnvironmentBuilder` remains the authored geography tool for large features. For each flyover, assign at least two centreline points along the elevated deck. The builder now adds an entry ramp before the first point and an exit ramp after the last point. The ramp top edges meet the deck endpoints; set `rampRunLength` long enough for a safe slope and set `approachRoadHeight` to the actual approach-road height. Keep the first and last centreline points aligned with the approach roads in the scene. Ramp colliders can be controlled independently from the deck collider.

Rivers and coastlines still require authored centreline/shoreline transforms and assigned water/bank materials or prefabs. They are not automatically routed through the streamed chunks yet, so do not treat the current biome label "Coast" as a generated ocean or river.
