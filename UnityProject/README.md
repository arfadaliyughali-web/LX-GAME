# LX GAME — Unity 6 production track

This is the start of the PC-quality 3D engine track for LX GAME. The existing browser build in `play/` is preserved and remains the currently playable preview.

## Real human characters and pedestrians

See [REAL_HUMAN_CHARACTERS.md](../Documentation/REAL_HUMAN_CHARACTERS.md) for the licensed character pipeline, Ara 3D Gen export settings, Unity Humanoid import, animation setup, NavMesh baking and quality gates.

- `LXRealPedestrianSpawner.cs` spawns only imported, valid Humanoid character prefabs.
- Pedestrian prefabs must include an Animator, NavMeshAgent and configured LXPedestrianAI.
- AI Navigation 2.0.9 is included in the Unity package manifest for Unity 6 NavMesh authoring.
- The actual character FBX files and scene prefab assignments are not bundled yet; they must be exported/imported and verified in Unity Editor.
## Target

- Engine: Unity 6 (6000.0.32f1)
- Render pipeline: URP
- First target: Windows PC
- Later target: Android, with a separate performance profile
- Camera: third-person follow/orbit
- Character: rigged humanoid model with Animator and real animation clips
- World: authored modular city assets, PBR materials, baked lighting, LODs and occlusion
- Input: keyboard/mouse and gamepad; mobile touch controls are a later platform pass

## Open the project

1. Install Unity Hub on a Windows PC.
2. Install Unity Editor 6000.0.32f1 with Windows Build Support (IL2CPP).
3. In Unity Hub choose **Add project from disk** and select this `UnityProject` folder.
4. Let Unity resolve the packages in `Packages/manifest.json`.
5. Create a scene named `LXCity` in `Assets/Scenes`.
6. Add a character model prefab with a humanoid Avatar, Animator and CharacterController. Add `LXThirdPersonController` to its root.
7. Add a camera with `LXOrbitFollowCamera`, then assign the character as its target and assign that camera transform to the character controller.
8. Add `LXWorldAssetSpawner` to an empty scene object and assign the imported landmark prefabs.

## Real-asset requirements

The scripts deliberately do not create fake human or vehicle models from primitives. Import licensed, optimized production assets:
- Humanoid character: rigged FBX, humanoid Avatar, PBR textures, idle/walk/run/jump clips.
- Vehicles: complete exterior and interior meshes, wheel meshes, colliders and WheelCollider setup.
- City: modular building prefabs, road kits, street furniture, vegetation and traffic props.
- Materials: PBR base color, normal, metallic and roughness/smoothness maps.
- Performance: LOD groups, texture compression, baked lighting and occlusion culling.

Use assets you own or are licensed to use. Do not use ripped GTA V files.

## Current status and honest limits

This commit adds the Unity project foundation and reusable gameplay scripts; it is **not yet a compiled Windows game**. A Unity Editor machine and real 3D assets are still required to create the scene, import models and produce a tested PC build. The current Android phone can view the GitHub/browser preview, but cannot run the Unity Editor.


## New world systems

Two reusable scene components have been added under `Assets/Scripts`:

- `LXWorldAtmosphere.cs`: configurable continuous day/night cycle, sun rotation/intensity, ambient light and fog. Add it to an empty GameObject and assign the scene's Directional Light to **Sun** in the Inspector.
- `LXPlatformQuality.cs`: applies separate conservative runtime defaults for desktop and mobile frame rate, shadow distance, LOD bias and anti-aliasing. Add it to a bootstrap GameObject in the first scene and tune the serialized values after profiling real devices.

An asset register template is available at `ASSET_REGISTER_TEMPLATE.csv`. Record the source and exact licence for every character, vehicle, building, sound and environment asset before including it in a release.

These systems are source-code additions only. They have not been compiled or profiled in Unity yet. The day/night component requires a configured scene light; it does not create the sky, terrain, buildings, weather or photorealistic assets automatically.
