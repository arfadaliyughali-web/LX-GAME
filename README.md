# LX GAME — Unity Starter

A product of **LXPHERE Technology**.

This repository is being developed as an original open-world adventure, driving and life-simulation game. It is a Unity starter project, not yet a finished game or installable Android app.

## Project foundation
- Unity Editor version: **2022.3.62f2 LTS**
- Unity package manifest: present
- Unity project version file: present
- Unity .gitignore: present
- Editor menu command to generate the first prototype scene: present
- Android APK: not built yet

## First-time setup
1. Install Unity Hub and Unity Editor 2022.3.62f2.
2. For Android builds, install Android Build Support, Android SDK & NDK Tools, and OpenJDK through Unity Hub.
3. Clone or download this repository and open its root folder in Unity Hub.
4. Wait for Unity to import and compile.
5. In the Editor, select **LXPHERE → Create Prototype Scene**.
6. Press Play and inspect the Console for errors.
7. See Documentation/UNITY_PROJECT_SETUP.md for the full setup and Android build steps.

## Prototype source systems
- Procedural placeholder city and LXPHERE landmarks
- Third-person player movement and follow camera
- Basic Android touch controls
- Prototype vehicle entry, exit and arcade driving
- Placeholder enterable landmark interiors

## Not yet complete or verified
The project has not yet been compiled or tested in Unity in this development environment. Final 3D assets, polished animation, production vehicle physics, traffic, pedestrians, missions, story, economy, jobs, police/emergency AI, save system, multiplayer, online services, QA and Android release remain future work.

A GitHub commit is source-code progress; it does not mean an APK has been built or that gameplay has been tested.

## Documentation
- Documentation/A_TO_Z_ROADMAP.md — complete target feature scope and milestones
- Documentation/REALISTIC_WORLD_AND_TRAFFIC_SPEC.md — realistic world regions, street construction, traffic laws, collision prevention, vehicles, lighting, buildings, simulation and Android performance
- Documentation/UNITY_PROJECT_SETUP.md — Unity and Android setup
- Documentation/VEHICLE_ENTRY_AND_DRIVING.md — vehicle prototype setup
- Documentation/ANDROID_CONTROLS.md — touch-control notes


## Android browser prototype
Open the GitHub Pages browser build at `/play/` after GitHub Pages deployment is enabled.

The browser prototype now includes:
- A character creation entry screen with name, body-type selection, skin-tone, hairstyle and outfit-color options.
- A live 3D procedural character preview.
- Local-device character preference saving.
- Third-person city exploration and basic vehicle interaction from the existing prototype.

This is still an early prototype. The avatar is assembled from procedural 3D shapes; it is not a photorealistic scanned character. The city and vehicle visuals are also placeholder art. High-quality licensed character/vehicle/building assets, full animations, interiors, missions, traffic, audio, save/cloud accounts and Android packaging remain development work. No claim of GTA-level fidelity or completed testing is made.


## LX City gameplay systems (current browser build)
The browser prototype has been expanded with:
- Character creator and live procedural 3D avatar preview.
- Third-person walking, touch joystick, camera swipe, jump and a basic drivable test car.
- Named city landmarks: LXPHERE Headquarters, LX Mall, LX Hotel, LX Hospital and LX Stadium.
- Ambient moving traffic and simple walking pedestrians.
- Four introductory location objectives with visible destination markers and LX credit rewards.
- A live minimap, day/night lighting toggle, pause/resume menu and local-device progress saving.
- Responsive on-screen controls designed for Android browsers.

### Current limitations
This is a growing early-stage browser prototype, not a finished GTA-scale game. Traffic and pedestrians use simple procedural models and basic movement; vehicle handling, collision, character animation, building interiors, missions with dialogue/cutscenes, police AI, combat, multiplayer, cloud saves, audio, high-quality licensed assets and a signed Android APK are not complete. Browser performance and deployment still need device testing. The code changes have been committed, but gameplay has not been independently tested on the user's phone.


## Development milestone 02 — character movement animation
Added a procedural character rig overlay to the playable avatar:
- Separate shoulder and hip pivots for both sides.
- Arm and leg swing while walking.
- Faster movement cycle while sprinting with the existing Shift control.
- Subtle idle motion and footstep bounce.
- Animation pauses when the game is paused or the character creator is open.

This remains a procedural prototype animation, not motion-captured or production-grade skeletal animation. A proper skinned character model, retargeted animation clips, facial rig and animation blending are future production milestones.


## Development milestone 03 — vehicle prototype
- Replaced the single placeholder block with four distinct LX-branded vehicle variants: Sedan, Sport, SUV and Executive.
- Added body, cabin, roof, glass, wheel, rim, headlight and tail-light geometry.
- Added proximity-based vehicle entry and an exit position beside the car.
- Added throttle, steering, acceleration, coasting, reverse and braking behavior.
- Added rotating wheels and a mobile brake/reverse control panel with a speed display.
- Keyboard: W/S or up/down to accelerate/reverse, A/D or left/right to steer, Space or B to brake. Use ACTION near a parked car to enter and ACTION again to exit.

This is an early arcade-style vehicle prototype. It does not yet have production-grade suspension, tire grip, collision damage, traffic-aware driving, vehicle interiors, vehicle customization or realistic licensed vehicle assets. Test handling and performance on Android before treating this milestone as stable.


## Development milestone 04 — enterable landmark interiors
Added first-pass enterable interior spaces for LXPHERE Headquarters, LX Mall, LX Hotel, LX Hospital and LX Stadium. Each landmark has a distinct interior colour palette, entrance doors, reception/service counters, signage and highlighted service points. Approach a landmark and press ACTION to enter. Inside, approach a highlighted counter and press ACTION to discover its service; press ACTION away from a counter to exit.

These are prototype interior rooms positioned above the landmark rooftops so the existing solid exterior building meshes do not need to be destructively replaced. They are not yet full multi-floor architectural interiors, and the prototype does not yet include stairs, lifts, doors with opening animation, working shop inventories or functional hospital/office workflows.


## Development milestone 05 — police response and emergency services
Added a first-pass city response layer to the browser prototype:
- Two marked LX City police response vehicles with flashing light bars.
- A marked ambulance stationed near LX Hospital with a flashing emergency light bar.
- A simple wanted-alert display with up to five stars.
- Driving into a pedestrian can trigger a police alert; response units move toward the player and return to their patrol positions after reaching the player.

This is a basic gameplay demonstration only. It does not yet include full police behaviour, arrests, dispatch calls, traffic stops, emergency driving routes, firefighter units, hospital treatment, collision physics or a complete crime-and-law system. The feature has been committed but not verified on a physical Android device.


## Development milestone 06 — player economy prototype
- Added an in-game Jobs & Shop panel and fictional LX credits wallet.
- Added three starter jobs: Mall delivery (250), City driver (350), and City helper (150) credits. Start a job, travel to its destination and press ACTION to complete it.
- Added a local city shop with Streetwear (200), Apartment key (500), and Vehicle polish (300) unlocks.
- Wallet balance and owned unlock IDs are stored in browser localStorage on the current device.
- Economy values are fictional game credits only; there are no real-money payments or purchases.
- Open the Jobs & Shop panel after entering the city. The economy is a basic prototype; jobs currently use destination arrival rather than full NPC dialogue, parcel pickup, passenger transport or inventory systems.


## Development milestone 07 — property and business ownership
- Added a Property panel with four purchasable assets: LX Skyline Apartment, LX Corner Café, LX Mall Retail Unit and LXPHERE Office Suite.
- Property purchases use fictional LX credits earned through the prototype jobs.
- Owned properties generate collectible credits per hour. Accrual is calculated from elapsed real time while the browser is closed, capped at 24 hours.
- Property ownership and the last collection time are stored locally on the current browser/device.
- The panel shows ownership, purchase prices, income rates and available income.
- This is a lightweight single-device prototype: there are no real tenants, employees, business operations, property interiors or server-side accounts. Game credits have no cash value.


## Development milestone 08 — smarter traffic and pedestrian awareness
- City traffic vehicles ease to a stop when the player or a pedestrian is close, then resume when the area clears.
- Pedestrians detect the player and move away when approached closely, then return to wandering once there is space.
- Pedestrians continue wandering and turn at the outer city boundary.
- Added a small LX CITY LIVE status indicator.
- This is lightweight local behaviour logic, not full pathfinding or advanced NPC dialogue. Traffic does not yet obey signals, intersections or realistic lane-changing rules.


## Development milestone 09 — player life simulation
- Added hunger and energy meters to the in-game HUD.
- Hunger and energy decrease gradually while the player is active in the city.
- Added a food action that costs 35 fictional LX credits and restores hunger.
- Added a rest action that restores energy.
- Life stats are saved locally in the browser on the current device.
- The HUD appears after entering the city. This is a first gameplay layer; it does not yet include animated eating, sleep cycles, home beds, restaurants or effects on movement.


## Development milestone 10 — resident conversations
- Added a TALK button after entering LX City.
- Players can approach a pedestrian and open a resident conversation when within interaction range.
- Added a set of resident names and contextual city dialogue about jobs, landmarks and life in LX City.
- This is a first dialogue prototype. NPCs do not yet have persistent identities, branching quests, voice acting or relationship progression.


## World visual milestone 11 — LX City architectural upgrade
- Added 14 original district buildings with multi-floor façades, reflective windows, entrance doors, canopies, exterior columns, wall lights, rooftop HVAC and selected balconies/roof silhouettes.
- Added concrete pavement strips along the main roads.
- Added street lamps and benches to make the streets feel more lived-in.
- The visual direction is an original modern open-world city inspired by the scale and atmosphere of premium open-world games, without copying GTA maps, logos, characters or assets.
- This is a procedural 3D visual pass using the project's existing Three.js primitives. A later art pass should replace key landmark and residential meshes with authored, high-detail models and add textured roads, terrain, interiors, traffic lights and richer lighting.


## World visual milestone 12 — residential neighbourhoods and skyline
- Added original low-rise LX homes with pitched roofs, separate facade/window details, front porches, doors, optional attached garages, driveways, gardens, shrubs and boundary fencing.
- Added a ring of residential plots around the outer city.
- Added distant high-rise skyline towers with repeated illuminated window details.
- Added two neighbourhood parks with trees, paths and benches.
- Added LX Mall, LX Health and LX Stadium district wayfinding signs.
- These are original Three.js prototype assets made from procedural geometry, not copied GTA models or textures. The next visual pass should add higher-detail materials, road intersections, street traffic signals, interior views and more varied architecture. Test performance on Android after deployment.


## World visual milestone 13 — streets, signals and luxury estates
- Added extra lane dividers and kerb edges to make the main roads read more clearly.
- Added animated three-colour traffic signal props at major junctions.
- Added street trees, public bins and two bus shelters.
- Added four original gated luxury estates with landscaped gardens, balconies, garages/drive access styling and swimming pools.
- Added LX Fashion, LX Market, LX Electronics and LX Cafe high-street shopfronts.
- These are procedural prototype assets using Three.js geometry and materials. Traffic signals are visual props for now and are not yet connected to vehicle right-of-way logic. No external GTA assets are used.


## World visual milestone 14 — dynamic day and night
- Added an in-game clock and changing sky/fog colours for morning, daytime, sunset and night.
- Adjusts sunlight and ambient lighting as the in-game time advances.
- Added emissive window lighting at night for selected distant skyline windows.
- The clock advances in short game-time increments and appears after entering the city.
- This is an early atmosphere prototype. It does not yet include a real-time weather system, moving clouds, rain, wet-road reflections, or independently switched street lamps.


## World visual milestone 15 — rain and mobile startup recovery
- Added an optional rain effect that can be switched on or off from the in-game controls.
- Rain particles fall over the city and the fog becomes denser while rain is enabled.
- Reduced the renderer's maximum pixel ratio to improve performance on Android devices and set a defined shadow-map size.
- Added a startup timeout and error recovery message with a reload button so a stalled load does not remain silently on "BUILDING YOUR WORLD…".
- This is a prototype weather effect: it does not yet include physically based wet-road reflections, puddles, thunder, wind or a full weather simulation.


## Development milestone 13 — LX City phone and dynamic weather
- Added an in-game LX Phone panel designed for touch screens.
- Added a live local clock and date.
- Added a weather cycle with clear, cloudy and rain modes.
- Rain uses a lightweight Three.js particle system that follows the camera and is reduced on lower-powered devices.
- Added quick-access actions for the world map, time toggle, save request and jobs/shop discovery.
- The phone is an offline prototype interface. It does not yet provide real calls, messaging, cloud sync, online multiplayer or server-backed accounts.

## Important production status
The browser game is a substantial playable prototype, not a finished commercial open-world game. The repository contains procedural city systems, vehicles, public transport, airport/railway features, character systems, NPCs, interiors, missions, economy and other staged prototypes. Realistic licensed character/vehicle assets, complete story missions, robust collision and navigation, fully simulated traffic rules, production animation, cloud accounts, multiplayer, audio, performance QA and a signed Android APK still require dedicated development and testing. The current GitHub Pages build must be tested on the target Android phone; commits alone do not certify device compatibility.


## World expansion 14 — LX Megacity
A major procedural world expansion has been added to the browser prototype. The new fictional Gulf-inspired city includes:
- A much larger terrain and longer view distance.
- Outer ring expressway, arterial roads, raised multi-level highway and ramps.
- A marina canal, quays, waterfront promenades and bridges.
- Financial-district glass towers, marina skyline, villas and apartment suburbs.
- Industrial logistics yards, stacked shipping containers and port cranes.
- An international airport district with terminal, control tower, taxiways and runways.
- Elevated metro corridors, station platforms and a coastal tram corridor.
- Power distribution compounds, transformer-like electrical equipment, transmission pylons and utility structures.
- Streetlights, traffic signals, bus shelters, road signs, CCTV-style street fixtures and pedestrian/cycle bridges.
- Landscaped parks, fountains, sports courts, palms and desert outskirts.

The design takes broad inspiration from real Gulf-city infrastructure patterns: integrated metro, tram and bus systems; large arterial roads and interchanges; pedestrian bridges and cycling links; waterfront public spaces; and mixed residential, commercial and logistics districts. It is an original fictional LX city, not a geographic replica of Dubai and not an official Dubai map.

### World-expansion reference research
- Dubai RTA public transport overview: https://rta.ae/wps/portal/rta/ae/public-transport
- Dubai RTA ongoing road and mobility projects: https://www.nol.ae/wps/portal/rta/ae/home/promotion/ongoing-projects
- Dubai RTA pedestrian and cycling infrastructure updates: https://www.rta.ae/wps/portal/rta/ae/home/news-and-media/all-news/NewsDetails/the-construction-of-31-pedestrian-bridges-by-2030-to-enhance-the-safety-of-road-users

### Testing note
This is procedural 3D prototype geometry. It is not a complete real-world-scale replica, and the new districts, transport vehicles, traffic rules, pedestrian navigation, building interiors and airport operations still need integration and device testing. The world expansion commit does not by itself confirm that the GitHub Pages deployment has finished or that the scene runs smoothly on every phone.
