# LX GAME — Unity Project Setup

## Editor version
The project is pinned to Unity **2022.3.62f1 LTS**. Install that editor in Unity Hub. For Android builds, also install Android Build Support, Android SDK & NDK Tools, and OpenJDK through Unity Hub.

## First-time setup
1. Clone or download this repository to a computer.
2. Open the repository root in Unity Hub as a project.
3. Wait for Unity to import packages and compile scripts.
4. In the Unity Editor, select **LXPHERE → Create Prototype Scene** from the top menu.
5. Open Assets/LXGame/Scenes/Main.unity if it is not already open.
6. Press Play and check the Console for compilation errors and runtime exceptions.

## Controls
- PC: WASD / arrow keys to move, mouse to look, Left Shift to sprint, Space to jump, E to enter/exit a vehicle.
- Android: left-side movement pad, right-side drag to look, JUMP, BRAKE and ACTION touch zones.

## Android build
1. Switch platform using File → Build Settings → Android → Switch Platform.
2. Set a unique package identifier under Project Settings → Player, for example com.lxphere.lxgame.
3. Set orientation to Landscape.
4. Connect a test Android device with USB debugging enabled, or build an APK for manual installation.
5. Build a Development Build first and inspect logs before making a release build.

## Current limitations
The first city uses primitive placeholder geometry. The vehicle is a simple arcade prototype. Landmark interiors are basic blockouts. This is not a finished GTA-scale game. Unity must import, compile and run the project before any feature can be marked tested. Android Build Support is not included in the repository and must be installed through Unity Hub.
