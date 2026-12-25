# LX GAME — City Geography, River, Ocean and Flyovers

The Unity component `LXCityEnvironmentBuilder.cs` creates configurable mesh surfaces for large water and elevated-road features. It is an environment-building tool, not a finished 3D city or a replacement for production art assets.

## 1. Add the builder
1. Open the Unity project and let scripts compile.
2. Create an empty scene object named **LX City Geography**.
3. Add the **LXCityEnvironmentBuilder** component.
4. Create an empty child named **Generated Geography** and assign it to **Generated Root**.
5. Keep **Build On Start** enabled while setting up, or use the component context menu **Build City Geography** to rebuild in the Editor.

## 2. Main river through town
1. Create an ordered chain of empty Transform objects along the river centreline. Put them at the correct water height and follow the river's bends.
2. Add those transforms to a River entry's **Centreline** array in upstream-to-downstream order.
3. Set a realistic width for the location (for example, 35–70 metres for a major urban river).
4. Assign a water material with a suitable URP shader. For convincing water, use a proper water material/asset with reflections, normal movement and depth effects.
5. Optionally assign a bank/shore prop prefab. The builder places it on both sides at the configured spacing. Use small rocks, reeds, barriers or bank modules; do not use a whole shoreline section as a single repeated prop.

## 3. Sea / ocean
1. Place two Transform markers at opposite corners of the sea area.
2. Assign them to **Ocean Corner A** and **Ocean Corner B**.
3. Set **Ocean Height** to the desired water level and assign a water material.
4. The ocean is a large rectangular surface. Extend the corners beyond the playable coastline so the horizon does not reveal its edge.

## 4. Flyover / elevated highway
1. Place ordered centreline points along the flyover's road deck, at the actual elevated road height.
2. Add a Flyover entry and assign the points.
3. Set the deck width (a typical multi-lane urban flyover may need roughly 12–18 metres).
4. Assign a road material. Enable **Add Mesh Collider** if vehicles must drive on the generated deck.
5. Assign an optimized support-pillar prefab and set **Support Spacing**. The support prefab's pivot and height must be authored to meet the underside of the deck; adjust the prefab or placement after previewing.
6. Optionally assign a guardrail segment prefab. Its pivot should be centred and its forward axis should point along the road. Tune **Rail Offset** and segment length so pieces meet without gaps.

## 5. Production quality and performance
- Use real, optimized building, bridge, pier, road, shoreline and water assets. The script deliberately does not generate placeholder buildings.
- Make the riverbanks, bridges, drainage, embankments, piers, underpasses and road connections fit together in the scene.
- For an ocean, add a designed coastline, beach/harbour/port assets and distant horizon treatment. A flat water plane alone is only the base surface.
- Keep mesh materials compatible with the project's render pipeline. Use LODs, baked lighting and occlusion culling for large districts.
- Use simple colliders for shoreline and bridge supports. Avoid dense MeshColliders on decorative props.
- Test on the target Android device. Large water shaders, reflection probes, real-time shadows and too many transparent effects can be expensive on mobile.
- The builder creates mesh surfaces and optional repeated props at runtime/Editor play. It does not automatically create roads to connect the flyover, city blocks, bridges across the river, realistic water simulation, traffic routes or a complete open-world map. Those require authored scene content and assets.

## Suggested LX GAME world layout
Build the town around a broad central river, with bridges connecting both banks. Put the main flyover above a busy road corridor and provide ramps that connect it to ground-level roads. Place the ocean at the edge of the map, with a waterfront district, port and beach. Keep residential, commercial, industrial and park districts connected to the road network. Use several smaller streams/canals only where they make geographic sense.
