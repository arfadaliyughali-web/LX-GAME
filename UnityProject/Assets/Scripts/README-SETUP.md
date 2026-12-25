# LX GAME Unity component setup

## Player and cameras
- Import a licensed humanoid FBX.
- Set Rig > Animation Type to Humanoid and create its Avatar.
- Add CharacterController, Animator, LXThirdPersonController and LXVehicleInteraction to the player root.
- Assign the follow camera Transform to LXThirdPersonController.
- Put LXOrbitFollowCamera on the third-person camera and assign the player as its initial target.
- Assign the same camera's LXOrbitFollowCamera component to LXVehicleInteraction.
- For first-person, add a second camera near the character's eye level and use LXCameraModeSwitcher. Press V to switch.

## Vehicles
- Import a licensed vehicle FBX with separate wheel meshes and a complete interior.
- Add a Rigidbody to the vehicle root and set its mass around 1200–2000 kg.
- Create four WheelCollider objects aligned with the actual wheel positions; tune radius, suspension distance and friction curves to match the model.
- Add LXVehicleController to the vehicle root and assign all four colliders, wheel meshes, headlight Light components and brake Light components.
- Keep LXVehicleController disabled in the Inspector initially. LXVehicleInteraction enables it only while the player is driving.
- Add three empty child transforms to the vehicle root with these exact names:
  - DriverSeat: position inside the driver's seat, facing forward.
  - ExitPoint: safe position beside the vehicle, clear of walls and other cars.
  - VehicleCameraTarget: position above/behind the vehicle for the chase camera.
- Drive with WASD or arrow keys. Space applies brakes. L toggles headlights. Gamepad left stick steers and drives.
- Walk close to a vehicle and press E to enter. Press E again to exit.

## Important setup notes
- Vehicle colliders must be on layers that the player can detect.
- Ensure ExitPoint is outside the vehicle colliders to avoid trapping the player.
- The player camera follows the VehicleCameraTarget while driving and returns to the player after exiting.
- Tune WheelCollider suspension and friction for each imported vehicle; one setup will not fit every model.

These scripts are a gameplay foundation. They require a Unity Editor scene, correctly configured licensed assets and testing/tuning before they are a finished playable game. The current browser demo in /play remains separate.


## Pedestrians and city traffic
- Bake a NavMesh for walkable sidewalks and a separate road NavMesh area for vehicle routes. Keep pedestrian and vehicle navigation areas separated where appropriate.
- Create empty waypoint transforms along each pedestrian walking loop. Add a NavMeshAgent, Animator and LXPedestrianAI to each licensed humanoid NPC prefab, then assign the waypoint array. Use an Animator float parameter named MoveSpeed, or change the parameter name in the component.
- For traffic, use licensed vehicle prefabs with a NavMeshAgent and LXTrafficVehicleAI. Place waypoint transforms along the road centre line and assign them in driving order. Tune each agent's speed, acceleration, angular speed, radius and height to suit its vehicle.
- Add LXTrafficSignal to a signal object and assign its red, amber and green Light components. This script cycles the visual lights; it does not yet make cars stop at junctions. Junction priority and collision avoidance need a dedicated traffic manager and scene testing.
- NavMesh baking and agent tuning must be done inside the Unity Editor. These scripts do not create a finished city or supply 3D character/car assets.

## Road traffic: junctions and safe spacing
1. Bake a NavMesh that covers the road lanes. Put route waypoint objects down the centre of each lane in the correct driving direction.
2. Each AI car needs a NavMeshAgent and LXTrafficVehicleAI. Assign its waypoint array in route order. Tune agent speed, acceleration, angular speed, radius and height for the car model.
3. Put a traffic signal at each junction. Add LXTrafficSignal and assign the three Light components. The signal cycles green, amber and red visually.
4. For each approach, assign the relevant LXTrafficSignal and a stopLine Transform to the car's LXTrafficVehicleAI. Place the stopLine just before the painted stop line. Cars stop when the signal is not green and they are within stopLineDistance.
5. Create a dedicated Vehicle physics layer. Put traffic vehicle colliders on it and set each AI's vehicleLayers mask to that layer. The forward sensor then slows/stops behind another LX traffic AI vehicle.
6. Test a single straight road and one junction first. Check that cars stop before the line, resume on green, and keep a safe gap. This is a first-pass prototype: it does not yet implement multi-lane lane changes, pedestrian crossings, emergency priority, full right-of-way rules or production-grade collision avoidance.

## Unity 2022 LTS compatibility
The vehicle controller uses Rigidbody.velocity, which is supported by the project's pinned Unity 2022.3 LTS editor. Do not replace it with Rigidbody.linearVelocity unless the project is upgraded to a Unity version that supports that API.


## Streetlights and vehicle exterior lights
- Add LXStreetLightController to a city lighting manager or district object. Assign LXWorldAtmosphere and the Light components used by street lamps. Optionally assign lamp-head Renderers that use an emissive material with an _EmissionColor property. Streetlights switch on automatically as daylight falls below the configured threshold and switch off after sunrise.
- For mobile performance, bake static building/street illumination where possible. Use a small number of realtime lights with short ranges, avoid overlapping many realtime shadows, and test on the target Android phone.
- On each player vehicle, assign front headlights, rear brake lights, left/right indicator lights, reverse lights and hazard lights to LXVehicleController. Keyboard: L headlights, Z left indicator, X right indicator, H hazards, Space brake. Indicator lamps blink automatically. Reverse lamps illuminate while reversing slowly.
- These scripts control assigned Light components; they do not create physical lamp meshes or add realistic beam optics. Import or model the lamp fixtures and position/aim each light in the Unity Editor.


## Pedestrian crossings (prototype)
- Create a crosswalk with visible road markings and safe sidewalk approach/exit points.
- Add LXPedestrianCrossingSignal to a crossing signal object. Assign its WALK and DON'T WALK Light components and set the phase durations.
- Add the crossing signal reference to each pedestrian's LXPedestrianAI. Place one waypoint at the waiting edge of the crossing and ensure the waypoint is within crossingWaitRadius. The pedestrian waits there until WALK is active.
- Add the same crossing signal reference to the LXTrafficVehicleAI pedestrianCrossings list for every vehicle route that approaches that crosswalk. Vehicles stop within the configured yielding area while WALK is active.
- This is an early single-crosswalk prototype, not a complete legally coordinated junction. Before production, coordinate all vehicle approaches and pedestrian phases through one junction controller, add tactile/audible signals and test for deadlocks and unsafe conflicting green phases.


## Road markings and zebra crossings
- Add LXRoadMarkingBuilder to an empty GameObject positioned a few millimetres above the road surface. Assign a road-paint material.
- Choose ZebraCrossing for white crossing stripes, StopBar for a solid stop line, or DashedLaneLine for dashed lane markings.
- For a zebra crossing, set roadWidth to the full road width and adjust stripeWidth, stripeGap and stripeCount. Rotate the GameObject so its local X/Z axes align with the road.
- The generated mesh is visual only and has no collider. Keep pedestrian navigation and traffic stop-line objects separate and correctly placed.


## Enterable buildings and interiors
- Use real, licensed house/shop/filling-station prefabs with modeled doors, walls, floors, roofs, furniture and interior lighting. This script does not generate architectural art assets.
- Add LXBuildingEntry to the building root. Create an ExteriorEntryPoint transform just outside the door and an InteriorExitPoint transform just inside the interior door. Assign both.
- Put all interior geometry, furniture and interior lights under an InteriorRoot object and assign it. The interior root is disabled outside, then enabled when the player enters.
- Ensure the Player object uses the Player tag and has a CharacterController. Walk within interactionDistance of the exterior door and press E to enter; press E near the interior exit point to leave.
- Keep the interior exit point clear of colliders and place it on a walkable floor. For large buildings with multiple rooms, keep the entire interior under InteriorRoot and add normal colliders/navigation as needed.
- For shops and filling stations, add separate gameplay scripts for buying items, fuel and services only after their inventory/economy systems are implemented.
