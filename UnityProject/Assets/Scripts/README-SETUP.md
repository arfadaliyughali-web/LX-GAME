# LX GAME Unity component setup

## Player
- Import a licensed humanoid FBX.
- Set Rig > Animation Type to Humanoid and create its Avatar.
- Add CharacterController, Animator and LXThirdPersonController to the root.
- Assign the follow camera Transform to the character controller.
- Put LXOrbitFollowCamera on the third-person camera and assign the player target.
- For first-person, add a second camera near the character's eye level and use LXCameraModeSwitcher. Press V to switch.

## Vehicles
- Import a licensed vehicle FBX with separate wheel meshes and a complete interior.
- Add a Rigidbody to the vehicle root and set its mass around 1200–2000 kg.
- Create four WheelCollider objects aligned with the actual wheel positions; tune radius, suspension distance and friction curves to match the model.
- Add LXVehicleController to the vehicle root and assign all four colliders, wheel meshes, headlight Light components and brake Light components.
- Drive with WASD or arrow keys. Space applies brakes. L toggles headlights. Gamepad left stick steers and drives.
- Do not use the visible wheel meshes as a substitute for WheelColliders: the colliders provide the physics.

These scripts are a gameplay foundation. They require a Unity Editor scene, correctly configured imported assets and testing/tuning before they are a finished playable game.
