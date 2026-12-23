# LX GAME — Prototype Setup

## Unity project
Create a Unity **3D (Core)** project named `LX-GAME`, then copy this repository's `Assets/LXGame` folder into the project's `Assets` folder.

## First test scene
1. Create a Plane named `Ground` at (0, 0, 0), scale (5, 1, 5).
2. Create a Capsule named `Player` at (0, 1, 0).
3. Add a CharacterController and LXPlayerController to Player.
4. Add a Camera, then attach LXThirdPersonCamera.
5. Assign Player to the camera Target field.
6. Add a Directional Light and save the scene as `Assets/LXGame/Scenes/Main.unity`.
7. In Player Settings, set Active Input Handling to Both or Input Manager (Old).
8. Press Play. Use WASD/arrow keys to move, Shift to sprint, Space to jump, and mouse to orbit the camera.

## Notes
The camera script uses mouse axes and is intended for the initial desktop prototype. Touch controls and mobile UI will be added before an Android release.
