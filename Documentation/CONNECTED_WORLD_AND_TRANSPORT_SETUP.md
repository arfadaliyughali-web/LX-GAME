# LX GAME — Connected Open World, Buildings, Water, Airport and Traffic

**This guide targets the main Unity project at the repository root** (Unity 2022.3.62f2 LTS). It does not target the separate `UnityProject/` Unity 6 experiment, and it does not modify the LXPHERE official website.

## What is now in the main Unity project

- `Assets/LXGame/Scripts/World/LXCityGenerator.cs`
  - Existing city grid roads remain connected at every crossing.
  - Added a continuous perimeter distributor so the outer ends of the grid roads join one another.
  - Residential buildings now use separated fixed plots instead of random positions that could overlap.
  - Every generated residential plot gets a driveway to its nearest road edge. Trees are no longer randomly placed through house plots.
- `Assets/LXGame/Scripts/World/LXConnectedWorldBuilder.cs`
  - Builds road segments from shared junction nodes.
  - Checks whether all junctions belong to one connected road graph and reports disconnected components.
  - Builds bridge/flyover road links from the same graph. Elevated bend points and ramp points must be included in the route so both ends meet ground roads.
  - Builds optional sidewalks, road markings and junction surfaces.
  - Rejects buildings whose declared footprint enters the road reserve.
  - Rejects every building plot without a nearby road connection and entrance point; optional driveways are generated from the road edge to the entrance.
  - Can spawn assigned road-traffic, aircraft and boat prefabs along authored waypoint routes.
  - Supports airport terminal and control-tower prefabs, port passenger terminal and dock prefabs.
  - Runway and taxiway routes can use their own assigned surface materials.
- `Assets/LXGame/Scripts/World/LXWaypointMover.cs`
  - Simple route-following movement for ambient vehicles, boats and aircraft.
- `Assets/LXGame/Scripts/World/LXCityEnvironmentBuilder.cs`
  - Builds river surfaces and ocean/sea surface.
  - Places optional bank and coastline protection prefabs.
  - Can create flyover decks with support and guardrail prefabs. If the road graph builder is also building a flyover deck, do not generate a second deck over it; use the environment builder for river/ocean/banks and use the graph builder for the driveable bridge/flyover.

## Scene assembly — required

The code provides construction systems; it cannot guess the correct location of every district or invent production 3D art. Assemble the actual world in the Unity Editor:

### 1. Establish one map coordinate plan
Use metres as Unity units. Place the city centre at the origin. Mark the river channel, coastline, port, airport, residential districts, commercial centre, industrial area, parks and outer highway before placing buildings. Keep a map/layout document with named districts and junction IDs.

### 2. Build the connected road graph first
1. Create an empty object named `LX Connected Road Network` and add `LXConnectedWorldBuilder`.
2. Create child empty objects for every junction and assign them to the **Junctions** array.
3. Add a Road Link for every street segment. Its start and end indices must refer to the shared junction objects; do not create separate endpoint objects for roads that should meet.
4. For curved streets, add ordered bend transforms.
5. Connect local streets to district collectors, collectors to primary avenues, and primary avenues to the expressway/perimeter network.
6. Run **Validate Road Connectivity** from the component context menu. Do not accept a map with disconnected components.

### 3. Bridges and flyovers
A bridge or flyover is not a decorative mesh. It must be a Road Link in the same graph:
- Start at a ground junction.
- Add ramp control points that gradually rise to deck height.
- Add deck points across the river/road corridor.
- Add ramp points down to the far ground junction.
- End at a shared ground junction used by the road on the opposite bank.
- Mark the link as **Bridge Or Flyover**.
- Add guardrails, support pillars and collision-safe barriers with the environment builder or assigned prefabs.
- Check the gradient and clearance for the largest vehicle class.

Never leave an elevated deck ending in mid-air or a ramp that does not meet a road surface.

### 4. Houses and business properties
For every building plot, assign:
- A placement transform with the building's position and rotation.
- An entrance transform at the actual front gate/driveway connection.
- The building prefab.
- An approximate ground footprint size.

The builder checks the full declared footprint against road clearance and skips plots without a nearby road connection. Keep homes behind sidewalks and away from junction sight triangles. If a plot uses a manually authored private access road, include that access road in the road graph and set the entrance at its road connection. Do not spawn cars at house doors; vehicles should enter/leave through the driveway and connected road.

The current procedural greybox homes are exterior placeholders, not finished enterable homes. Add an interior only when the home has a real door/entrance, interior prefab, and a valid exit point. Do not teleport the player into a random home simply because they are nearby.

### 5. River, ocean and protected banks
1. Add `LXCityEnvironmentBuilder` to an empty object.
2. Set ordered river centreline transforms from upstream through the city to the river mouth.
3. End the river centreline at the ocean/coastal water boundary so the river visibly meets the sea.
4. Assign a water material that matches the project's URP version.
5. Assign modular bank prefabs (retaining wall, rock armour, grass/reeds or promenade) at a spacing that avoids visible gaps and repetition.
6. Set the two ocean corner transforms beyond the visible coast.
7. Add shoreline transforms following the land-water boundary and assign a seawall, breakwater, beach-edge or coastal barrier prefab.
8. Add navigation routes only in water deep and wide enough for the assigned vessel.

A flat plane is only a base. Realistic water appearance, waves, foam, reflections, depth colour, river current, beach sand, piers, docks and port scenery require proper materials and production assets.

### 6. Airport and aircraft
In `LXConnectedWorldBuilder`, author:
- Runway centreline points with runway width and a suitable asphalt material.
- Taxiway points connecting runway ends to the apron and terminal.
- Aircraft route points for taxiing and a separate airborne path at safe altitude.
- A licensed/owned aircraft prefab.

Connect the airport access road to the expressway graph and provide a vehicle drop-off, parking and cargo access. The current waypoint mover is a visual route prototype, not aircraft flight physics, take-off/landing simulation, air-traffic control or airport scheduling.

### 7. Port and boats
Assign boat prefabs and waypoint routes fully over navigable water. Assign a passenger terminal prefab and dock prefab placements. Connect the port to the city's road graph with truck access, passenger access and a perimeter road. Add docks, piers, breakwaters, container yards and safe passenger barriers as production prefabs. The waypoint mover is not realistic ship physics.

### 8. Traffic and vehicles
Assign ambient traffic prefabs to road routes with points placed on the correct lane centreline and direction. Use looped routes only when the last-to-first connection is physically continuous. Do not use the player-controlled vehicle prefab as ambient traffic unless it is configured for kinematic route movement. The existing player vehicle controller remains the manual driving system.

Traffic routes should use one consistent traffic side across the world. Bake and test navigation/collision surfaces before adding large traffic populations. Add real vehicle models, wheel colliders, lights, sounds and LODs through licensed assets.

## Quality and safety checks before release
- Run road graph validation; every junction must be reachable.
- Inspect every bridge/flyover end and ramp in Scene view and Play mode.
- Check every house footprint, driveway, garage and entrance.
- Confirm no vehicle route cuts through buildings, sidewalks, riverbanks or oncoming lanes.
- Confirm boats remain inside water and aircraft remain clear of terrain and buildings.
- Add pedestrian barriers, guardrails, crosswalks, signs, lighting, drainage and emergency access.
- Test collision, navigation, frame rate, memory and thermal behaviour on target Android hardware.
- Use original or commercially licensed assets and record them in the asset register.

## Honest implementation status
The source systems and placement rules have been added to the main Unity project. The Unity scene still needs authored junctions, bends, plots, river/coastline markers, routes, materials and real 3D prefabs. The repository has not been opened and compiled in Unity during this task; no gameplay, Android or performance test is claimed. Do not merge this milestone as production-ready until Unity 2022.3.62f2 compiles it and the connected world is playtested.
