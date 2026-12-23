# LX GAME — First City Playtest

This is the first generated city greybox. It is a development test, not a finished game or Android APK.

## What is included

- A five-by-five procedural city block layout.
- A road grid with centre dashes and crosswalk markings.
- Sidewalk strips, street lamps, trees and placeholder buildings.
- Named LXPHERE landmarks: LXPHERE Headquarters, LX Mall, LX Hotel, LX Hospital and LX Stadium.
- A capsule player, follow camera and one placeholder test vehicle.
- Prototype building-interior blockouts and enter/exit interactions.

All geometry is generated from Unity primitives. Expect simple shapes and temporary art.

## Test in Unity Editor

1. Install Unity Hub on a Windows PC.
2. In Unity Hub, install **Unity 2022.3.62f2**. Include the Windows Build Support module if offered.
3. In Unity Hub, choose **Add** / **Add project from disk**, then select the folder where you cloned this repository.
4. Open the project and wait for Unity to import the assets and compile scripts.
5. In the Unity top menu, select **LXPHERE → Create Prototype Scene**.
6. Open `Assets/LXGame/Scenes/Main.unity` if Unity does not open it automatically.
7. Press the **Play** button.

If Unity displays compile errors, do not press Play yet. Copy the first red Console error and its file/line number for debugging.

## Keyboard test controls

- **WASD / Arrow keys:** move
- **Mouse:** rotate the camera
- **Space:** jump
- **Left Shift:** sprint
- **E:** enter or exit a nearby landmark / vehicle
- **W/S:** accelerate or reverse while driving
- **A/D:** steer while driving
- **Space:** brake while driving

Walk toward the parked LX test vehicle and press E. Press E again to exit. Walk toward a landmark entrance and press E to test its interior blockout.

## Android test

To test on an Android phone, the project must first be built as an APK from Unity on a computer or a compatible remote build machine.

In Unity Hub, install **Android Build Support**, including **Android SDK & NDK Tools** and **OpenJDK**. In Unity, open **File → Build Settings**, select **Android**, choose **Switch Platform**, ensure `Main.unity` is listed, then build an APK. Install that APK on your phone.

The mobile joystick, look area and action buttons are prototype controls and still need real-device testing. This repository does not yet contain a built APK.

## Known limitations

- Placeholder capsule player and box vehicle.
- No final 3D art, animations, audio, traffic AI or mission system yet.
- Landmark interiors are simple blockouts.
- No save system or online multiplayer.
- The project has not yet been compiled or run in Unity in this development environment. A successful first test still needs confirmation in Unity Editor.
