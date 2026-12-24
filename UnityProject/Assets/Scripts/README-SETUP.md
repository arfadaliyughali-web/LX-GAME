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

