# LX GAME WORLD — Realistic City, Streets, Vehicles & Living Simulation
**Product:** LXPHERE Technology  
**Status:** Production design specification — not a completed or tested game build  
**Design direction:** An original, believable modern world inspired by real urban and rural environments, with strong West African/Nigerian character. All locations, brands, people and road layouts are fictional.

This document turns the LX GAME world ambition into an implementable design. “Realistic” means coherent scale, believable behaviour, readable roads, convincing lighting, safe collision rules and a world that reacts consistently—not simply adding more objects.

## 1. World identity and geography

Build one connected fictional country-sized playable world in stages. The first release should not attempt to load the entire country at once.

### Regions
1. **LX City** — dense modern city centre, mixed residential streets, offices, shopping streets, transport hubs and civic buildings.
2. **Old Quarter** — narrow streets, traditional compounds, local markets, workshops, mosques/churches as appropriate to fictional neighbourhood lore, shaded courtyards and pedestrian-heavy zones. Keep religious sites respectful and non-destructible.
3. **Green Valley** — villages, farms, orchards, small schools, clinics, dirt roads and a river crossing.
4. **Industrial Park** — warehouses, workshops, logistics yards, factories, truck routes and worker housing.
5. **Coastal Port** — docks, ferry terminals, beaches, hotels, fishing areas and container yards.
6. **Highland Reserve** — hills, forest roads, lookout points, winding routes and small settlements.
7. **Desert Frontier** — dry scrubland, long-distance highways, roadside fuel stops and remote communities.
8. **Airport Corridor** — airport, hotels, cargo facilities, highway links and public transport interchange.

Regions connect through a road hierarchy and, later, rail, bus, air and sea transport. Use fictional names and a consistent map coordinate system. Put natural barriers, bridges and terrain between regions so the map feels geographically coherent.

## 2. Street design: build streets like real places

Every road segment must have a defined road class, width, lane count, speed limit, direction, surface, sidewalk arrangement, drainage, lighting plan and junction connections.

### Road classes
- **Expressway:** divided carriageways, controlled entry/exit ramps, median barrier, shoulders, overhead signs, limited pedestrian access.
- **Primary avenue:** multiple marked lanes, central median where appropriate, signalised intersections, bus stops and pedestrian crossings.
- **District road:** one or two lanes each way, shopfronts, parking bays, sidewalks, driveways and frequent crossings.
- **Residential street:** lower speed, narrow lanes, parked cars, homes, trees, speed humps and children/pedestrian activity.
- **Market street:** low speed, delivery bays, dense foot traffic, loading activity and clear emergency access.
- **Rural road:** variable pavement, shoulders, drainage channels, roadside vegetation, occasional villages and warning signs.
- **Service/access road:** access to buildings, parking lots, garages, loading areas and compounds.

### Street-level details
Use believable asphalt/concrete variation, patched repairs, potholes only where designed, manhole covers, gutters, storm drains, kerbs, tactile paving at selected crossings, sidewalks, ramps, bollards, road signs, lane arrows, stop lines, zebra crossings, reflectors, speed humps, guardrails, barriers, bus shelters, bins, benches, trees, shop signs and building entrances. Avoid random clutter that blocks navigation or causes unfair collisions.

### Road markings and signs
Use consistent, readable markings: lane dividers, edge lines, stop lines, turning arrows, no-parking zones, bus bays, pedestrian crossings and merge markings. Signs should communicate speed limits, one-way streets, no-entry, school zones, junction warnings, roundabouts, parking and directions. Keep sign language and iconography consistent across the fictional country.

## 3. Traffic rules and driver behaviour

The fictional setting should use **right-hand traffic** as the default, with vehicles travelling on the right and overtaking on the left. Make the rule explicit in the tutorial and settings. Do not mix left-hand and right-hand traffic within one region.

### Traffic signal logic
- Use a proper signal state machine: red, red+amber if selected for the setting, green, amber, and all-red clearance.
- Give each approach its own signal group and prevent conflicting green movements.
- Add pedestrian signals and crossing phases at busy intersections.
- Add a detector/queue system so minor roads do not wait forever.
- At night, signals remain active or use a clearly designed flashing mode only at selected low-volume junctions.
- Vehicles stop before the stop line, wait for green, then move only when the junction is clear.

### Vehicle right-of-way and rules
- Follow lane direction and road markings.
- Stop at red lights and stop signs; yield where signs or junction priority require it.
- Slow down near schools, markets, hospitals, residential streets and pedestrian crossings.
- Yield to pedestrians already crossing at marked crossings.
- Give emergency vehicles a safe path when their sirens/lights are active.
- Do not drive on sidewalks, through buildings, across medians or into oncoming lanes as normal AI behaviour.
- Use turn indicators before lane changes and turns; brake lights activate on braking.
- Do not block intersections, railway crossings, bus stops or emergency access.
- Park only in legal parking areas or designated roadside bays.
- Add safe following distances and realistic braking distances based on speed and vehicle class.

### AI traffic state machine
Each AI vehicle should move through states such as: Spawn → Choose route → Follow lane → Maintain gap → Signal → Change lane/turn → Stop at control → Yield → Recover from blockage → Despawn when safely outside the active simulation area.

Use lane splines or waypoint graphs with lane metadata. Avoid steering directly toward a destination point. Traffic must plan junction turns, obey one-way roads and recover from temporary blockages without driving through other cars.

## 4. Collision, spacing and physical rules

This is a core quality requirement: **cars must not drive through, overlap, or spawn inside other cars.**

- Use a vehicle footprint/collider and a forward safety envelope.
- Maintain a speed-dependent following gap and time headway.
- Apply braking before collision risk becomes critical; do not wait until the last frame.
- Check the target lane is clear before changing lanes or merging.
- Reserve a safe spawn zone before creating a traffic vehicle. If occupied, retry later or choose another spawn point.
- Use swept/continuous collision checks for fast-moving vehicles where needed.
- Separate visual wheel/body meshes from simplified physics colliders.
- At low speed, resolve minor contact gently; at higher speed, apply controlled impact response and damage states.
- Never allow a car to clip through buildings, road barriers, other vehicles or the player.
- If a vehicle becomes trapped, use a safe recovery/despawn rule only when it is outside the player's immediate view; never teleport it visibly through traffic.
- Use collision layers so pedestrians, vehicles, buildings, props and trigger volumes interact intentionally.

### Vehicle response
Vehicles need acceleration, braking, reverse, steering limits, grip, suspension response, weight transfer, rolling resistance and different handling profiles. Cars should not turn instantly at speed. Heavy buses and trucks need longer braking distances and wider turning circles than compact cars.

## 5. Vehicles and road users

### Vehicle classes
Compact cars, sedans, executive cars, SUVs, sports cars, taxis, ride-hailing cars, minibuses, city buses, coaches, delivery vans, pickup trucks, articulated trucks, motorcycles, bicycles, police cars, ambulances, fire engines, tow trucks and maintenance vehicles. Later phases can add boats, trains, helicopters and aircraft.

Each vehicle needs:
- Distinct dimensions, mass, handling, acceleration and braking.
- Working wheels, suspension, steering and visible wheel rotation.
- Headlights, tail lamps, brake lamps, indicators, reverse lamps and hazard lights.
- Functional doors, windows, mirrors, dashboard and seats where the camera can see them.
- Enter/exit points and sensible player placement.
- Damage states, repair, fuel/energy and ownership only when those systems are implemented.
- Audio layers: engine idle, acceleration, tyres, horn, indicators, doors and collision.

Use original designs or properly licensed assets. Never copy GTA vehicle models, logos, sounds or textures.

### Pedestrians and other road users
Pedestrians use sidewalks and crosswalks, wait for safe gaps, avoid moving cars, react to horns and emergency vehicles, and do not wander into traffic without a designed reason. Add cyclists and delivery riders only when their lane and safety behaviour can be supported.

## 6. Realistic lighting — day, night and every lamp

Lighting must be functional and coordinated, not just decorative.

### Vehicle lights
- Headlights switch on automatically at night, in tunnels, heavy rain and low visibility.
- Low beams illuminate the road ahead without blinding oncoming drivers.
- High beams are limited to suitable dark roads and dip for oncoming traffic.
- Tail lights remain visible at night; brake lights brighten while braking.
- Indicators blink on the correct side during turns and lane changes.
- Hazard lights blink both sides when stopped in a breakdown/emergency state.
- Reverse lights activate while reversing.
- Emergency vehicles use distinctive flashing light bars and sirens when responding.

### Street and building lights
Add streetlights along main roads, junctions, bridges, sidewalks, bus stops, parking areas and selected residential streets. Place lights at believable intervals and heights; avoid dark gaps at crossings. Buildings should have a mix of lit and unlit windows, illuminated entrances, shop signs, office floors, lobby lights, security lights and decorative lighting. Streetlights should cast light onto the road and nearby surfaces, not appear as glowing bulbs with no illumination.

### Lighting performance
Use baked lighting for static buildings and streets where possible, limited real-time lights near the player, light probes/reflection probes, LODs, occlusion culling and pooled light effects. Do not put a costly real-time spotlight on every distant car. Use distance-based light simplification and impostor/glow representations for faraway lamps. Provide Low, Medium and High graphics profiles.

## 7. Buildings, homes and interiors

Build believable architectural variety: detached homes, compounds, apartment blocks, towers, offices, malls, markets, schools, universities, clinics, hospitals, hotels, stadiums, police/fire stations, garages, fuel stations, restaurants, worship sites, warehouses and factories.

Each exterior should have a readable entrance, believable scale, windows, roofline, service access and surroundings. Important buildings can have enterable interiors with reception, corridors, rooms, stairs/lifts and usable service points. Do not promise every building is enterable at launch; prioritise meaningful interiors and use convincing closed façades for background buildings.

Homes should vary by district and income level. Include fences, gates, yards, balconies, water tanks, solar panels, generators/utility equipment where appropriate, and realistic street setbacks. Keep the visual language respectful and avoid caricatures.

## 8. Ambient city life

- Traffic volume changes by time of day, district and weather.
- Morning/evening commute patterns, school arrival/departure and market delivery windows.
- Buses follow routes and stop at bus bays; taxis can pick up/drop off at safe points.
- Shops open and close on schedules; some buildings remain active overnight.
- Construction zones have barriers, cones, workers and temporary signs.
- Weather affects visibility, road grip, puddles and traffic speed.
- Rain should use drainage and puddle systems without flooding every road.
- NPCs have simple schedules and purposeful destinations rather than random wandering.
- Ambient audio is zoned: traffic, conversations, markets, birds, rain, construction and building interiors.

## 9. Emergency services and incidents

Police, ambulance, fire and road-assistance vehicles must obey the same collision and navigation rules as other traffic, with controlled exceptions for urgent response. Dispatch should choose a route, activate lights/siren, slow at blocked junctions and avoid blindly ramming traffic. Ambulances need a hospital destination and safe stopping point. Fire engines need access lanes and fire-service staging areas. Incidents should be rare enough not to make the city chaotic.

## 10. World map and navigation

The map should show roads, district boundaries, player position, destinations, services, transport stops, garages, properties and discovered points of interest. GPS routes must follow legal roads and avoid impossible turns. Add clear route recalculation when the player misses a turn. Use district names, road names, direction signs and landmark silhouettes so players can navigate without staring at the minimap.

## 11. Technical architecture and Android performance

- Build the world in addressable/streamable cells; load nearby cells and unload distant ones safely.
- Keep the active physics simulation bubble around the player. Distant traffic can use cheaper lane movement or visual simulation.
- Use object pooling for traffic, pedestrians, lights, effects and ambient props.
- Use LOD groups, occlusion culling, baked lightmaps, texture atlases and compressed textures.
- Use simplified colliders and avoid hundreds of active rigidbodies.
- Separate simulation tick rates: full-rate near player, reduced-rate for distant agents.
- Provide Low/Medium/High presets with adjustable traffic and pedestrian density.
- Add performance counters for frame time, memory, active vehicles, active NPCs and loaded world cells.
- Test thermal throttling, memory pressure, battery use and touch controls on real low/mid-range Android devices before release.

## 12. Production order — do not build everything at once

### Vertical slice 1: one excellent city district
Deliver one compact district containing:
- A main avenue, residential street, market street and small expressway connection.
- At least one four-way signalised junction, one roundabout and one zebra crossing.
- Sidewalks, streetlights, road markings, drains, signs, bus stop and parking.
- A set of varied houses, shops, one service building and one enterable interior.
- A player vehicle plus several AI vehicle classes.
- Traffic signals, lane-following, indicators, brake lights, headlights and safe following.
- Pedestrian crossing behaviour and collision prevention.
- Day/night cycle and a rainy-weather test.
- Android Low/Medium/High quality profiles.

### Vertical slice acceptance tests
1. No AI car spawns overlapping another car or a pedestrian.
2. No AI car intentionally drives through another vehicle, building or barrier.
3. Cars stop at red lights and stop lines, and proceed on safe green phases.
4. Cars stay in their lanes and take legal turns.
5. Cars maintain a safe gap and brake before reaching a stopped vehicle.
6. Indicators, brake lights, reverse lights and headlights activate in the correct states.
7. Pedestrians use sidewalks and marked crossings and avoid moving vehicles.
8. Streetlights illuminate road surfaces at night; building windows and entrances have varied lighting.
9. No critical collision/traffic errors in a 20-minute continuous test.
10. The district runs within the chosen Android frame-time and memory budgets on target devices.

### Expansion after the slice
Add districts and regions one by one, then buses and public transport, jobs and services, deeper interiors, weather variation, emergency dispatch, regional travel, rail/air/sea transport and optional online features. Online multiplayer comes only after offline simulation is stable and privacy, security and moderation are designed.

## 13. Honest completion standard

This specification is the target—not proof that these systems already exist. The current repository contains early prototypes and procedural placeholder visuals. A document or code commit does not create photorealistic assets, guarantee collision-free AI, compile the Unity project, or produce a tested APK. Every system must be implemented, compiled, tested and profiled before it is described as complete.

**LX GAME principle:** every road user follows understandable rules, every light has a purpose, every vehicle respects space, and every district feels like a place where people live.
