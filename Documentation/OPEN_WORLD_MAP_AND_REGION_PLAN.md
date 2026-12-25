# LX GAME — Open-world geography and map design

## Purpose

LX GAME should feel like one continuous country-sized world, not a small arena with a visible wall. The map must work at two scales:

- **World overview:** zoom out to see the whole known region, its districts, roads, river, coast, airport, port, forests and rural settlements.
- **Local inspection:** zoom in, drag or pinch to inspect a neighbourhood and select a destination. Selecting a place should focus the map and set a waypoint.

The browser map update adds zoom buttons, wheel zoom, touch pinch, drag-to-pan, an overview reset and focus-on-destination. Its coloured outer regions and river line are planning guides; they are not proof that those 3D areas have been built.

## World layout — zoning before construction

1. **Central city:** civic centre and commercial core. Place LXPHERE headquarters, mall, hospital, police/fire stations, banks, offices, public transport interchange and a central park on separate blocks. Keep every building footprint outside road reserves and junction sightlines.
2. **Residential districts:** low- and medium-density neighbourhoods around the centre. Each plot has a frontage, a real driveway joining a local street, sidewalks, drainage and a safe pedestrian route. Do not spawn traffic inside a house or on a driveway that does not connect to a road.
3. **Education and community zone:** university, secondary schools, primary schools, library, sports grounds and clinics on quieter collector roads, with gates, drop-off loops and pedestrian crossings.
4. **Industrial and logistics zone:** factories, warehouses, power/water utilities and freight yards on the outer side of town. Connect it to a freight road/rail corridor; use green buffers and keep heavy vehicles away from school streets and residential lanes.
5. **Rural settlements and farmland:** villages, farms, small markets, clinics, workshops and winding local roads beyond the suburban edge. Rural roads should connect back to the main highway network, not end abruptly.
6. **Forest and wilderness:** large continuous forest blocks, hills, streams, trails, clearings, wildlife areas and occasional ranger facilities. Avoid a visible perimeter wall. The terrain should continue beyond the currently explored area.
7. **River and coast:** a continuous river with tributaries, believable banks and bridges; it must flow to an estuary/sea. Add beaches, wetlands, seawalls/breakwaters where appropriate, a working port, docks and boat routes.
8. **Airport district:** place the airport outside dense housing, with runway safety areas, taxiways, terminal, control tower, hangars, service roads and a direct highway/rail link. Keep approach and departure corridors free of tall buildings.
9. **Regional highway and flyovers:** connect districts through a continuous road graph. Every bridge/flyover ramp must meet a ground road at both ends. Junctions are shared intersections, not roads that merely cross visually.

## Seamless-world rule

A world with no visible edge cannot be achieved by stretching one enormous ground plane. The production implementation should stream terrain and content in seeded chunks around the player:

- Generate neighbouring terrain chunks before the player reaches them.
- Keep road, river and rail endpoints aligned across chunk boundaries.
- Use deterministic world seeds so revisiting a location recreates the same terrain and buildings.
- Unload distant detail and use lower-detail meshes/instancing to protect Android memory and frame rate.
- Continue distant terrain with hills, forest, fog and atmospheric perspective; never show a hard square ground-plane edge or abrupt empty void.
- Keep the map camera independent of the player camera. The overview should frame the known region; local zoom should reveal roads, blocks and named destinations.
- Use a world-coordinate system or floating-origin technique for long-distance travel so precision does not degrade.

## Construction and validation order

1. Define zoning, elevation, water flow and the road/rail graph.
2. Validate connectivity and reserve clear land for every building footprint.
3. Build terrain and regional chunk streaming.
4. Add roads, junctions, bridges, river, coast and transport corridors.
5. Place plots and buildings with entrances/driveways.
6. Add traffic routes, pedestrians, aircraft and boats only after their routes are connected.
7. Add map labels, search, waypoint routing and local zoom.
8. Test long-distance travel, map navigation, collisions, road connectivity and Android performance.

## Current status

The current change improves the **browser prototype's world-map navigation**. It does not yet create a truly endless 3D world, stream terrain chunks, or build the planned forest, rural, industrial, river/coastal regions. Those require the next world-generation milestone and then Unity scene assembly, compilation and device testing. Do not describe the game as an endless playable world until those checks pass.
