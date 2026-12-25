# LX GAME — Connected World, Safe Building Plots, Airport & Sea Transport

This addition belongs to the main Unity game repository. It does not change the LXPHERE official website.

## Core rule: one connected road network
Use `LXConnectedWorldBuilder` on an empty scene object. Create a list of Junction transforms, then create Road Links by selecting the start and end junction indices. Every road link must share its endpoint junction with the next road. A river bridge or flyover is also a Road Link: set its bend transforms at the correct height and mark Bridge Or Flyover. For a flyover, include ground-level ramp points at both ends so the elevated deck physically joins the ground road. Do not leave a bridge deck or ramp as an isolated mesh.

The builder runs a graph connectivity check before generation. A connected result means all configured junctions are reachable through road links. Any disconnected component is reported as an error in the Unity Console. It also creates junction pads, road mesh colliders, optional sidewalks and dashed centre markings.

## No houses inside roads
Never place a building directly by eye over a road. Add each home or building as a Building Plot with:
- Placement: the building's intended position and rotation.
- Entrance: the front gate/door/driveway end.
- Building Prefab: the actual building asset.
- Create Driveway: enabled for normal homes and properties.

The builder rejects a plot whose building position falls inside the road clearance reserve. It also rejects a plot without a nearby road connection or with an unreasonable driveway length. Only validated plots are instantiated. Use separate plot transforms set back behind the sidewalk; the driveway should meet the road edge, not end in the middle of a lane. Large estates should have a gate/entry apron and internal private drive.

## Airport and aircraft
Create runway route points along the runway centreline and taxiway route points connecting runway ends to the apron/terminal. Assign them under Airport Runways and Airport Taxiways. Assign an aircraft prefab and an ordered Aircraft Route for visible taxi/take-off/landing demonstration. The generated runway and taxiway receive mesh colliders. Aircraft route movement is a simple waypoint prototype; it is not flight physics, ATC, runway scheduling or a complete airport simulation.

## Ocean, rivers and boats
Keep the existing `LXCityEnvironmentBuilder` for river/ocean water surfaces and designed banks. Place boat route points fully over navigable water, then assign boat prefabs under Boat Routes. The boat waypoint mover follows the route and can loop. Make river mouths meet the sea visually; don't overlap land across the navigable channel. Add authored shoreline, retaining walls, beaches, piers, breakwaters, harbour facilities and safe pedestrian barriers as real assets/prefabs.

## Scene authoring checklist
1. Lay out the complete road graph before placing homes.
2. Connect every district road to a primary road; connect primary roads to expressways.
3. Connect both sides of the river with bridge road links.
4. Connect flyover ramps to ground junctions at both ends.
5. Connect airport access roads to the city/expressway graph.
6. Put residential and business plots outside road reserves and connect each entrance with a driveway.
7. Bake NavMesh only after road/sidewalk geometry is final; author traffic routes along lanes and across connected junctions.
8. Place airport routes on runway/taxiway surfaces and boat routes over water.
9. Run Validate Road Connectivity and inspect every rejected plot warning.
10. Test collisions, road junctions, bridge slopes, shoreline barriers, mobile performance and actual Unity compilation.

## Limits
These scripts create procedural road/runway/taxiway geometry and simple waypoint movement. They do not create a finished world map, production art, realistic flight/boat physics, a full traffic signal system, a NavMesh bake, or a tested Android build. Assign proper materials and licensed prefabs, author the route transforms, then open the Unity project and test in Editor.
