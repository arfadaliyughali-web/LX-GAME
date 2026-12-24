# LX-GAME — Photorealistic World Rebuild

## Target
Build LX-GAME as an interactive, photorealistic open-world game. The target is real-time gameplay, not a prerecorded video. Use scanned/photogrammetry environments, physically based materials, realistic lighting, high-quality vehicle assets, and licensed motion-captured or filmed human performances.

A literal 100% real-world image is not technically achievable in an interactive game. The production target is convincing photorealism, with real filmed footage used for selected crowds, screens, cutscenes and background performances where it fits.

## Engine decision
- Main production target: Unity 2022.3.62f2 LTS, already pinned in ProjectSettings.
- Rendering direction: Universal Render Pipeline (URP), with scalable quality tiers for Android and higher-end PC.
- Do not treat the existing browser/Three.js prototype as the final photorealistic game. Keep it as a separate playable preview until the Unity build replaces it.
- Never claim a build is tested until Unity has imported, compiled and run it on a real target device.

## World production order
1. **Visual foundation:** URP pipeline, colour management, exposure, anti-aliasing, reflection probes, baked/mixed lighting, terrain materials and post-processing.
2. **Hero district:** one compact, complete city district with roads, sidewalks, houses, shops, hotel, street furniture, vegetation and believable scale. Finish quality before expanding map size.
3. **Human performance:** licensed photogrammetry/digital-human assets and motion capture for male/female adults in everyday global clothing; crowd LODs and Android-safe animation budgets. Real filmed actors can appear as video textures, cutscenes and selected background media, but cannot replace fully interactive 3D characters.
4. **Vehicles and traffic:** detailed licensed vehicles, suspension/handling, road rules, traffic AI, parking and pedestrian crossings.
5. **Landmarks:** hotel interiors, hospital, mall, airport, railway, stadium, flyover and underpass. Every advertised entrance must have a working door and interior.
6. **World simulation:** day/night, weather, ambient audio, pedestrians with schedules, shops and activity zones.
7. **Optimisation:** baked lighting where suitable, occlusion culling, LODs, texture streaming/compression, addressable asset bundles, memory and thermal profiling on Android.
8. **Release:** repeatable Android build, device QA, performance profiling, crash checks and installable APK.

## Asset and rights rules
- Use assets with clear commercial/game-use rights. Record source, creator, licence, attribution and modifications in an asset register.
- Obtain releases and permissions for identifiable filmed actors and real-world locations.
- Do not download random copyrighted GTA assets, celebrity likenesses, films or game rips.
- Prefer original LXPHERE branding and original city layout.

## Definition of done for the first milestone
- Unity opens the project without package or compile errors.
- URP is configured and a scene renders on the target Android device.
- One small street block has final-quality road, sidewalk, building facade, vegetation, lighting and collision.
- Player can walk around the block at a stable target frame rate.
- A documented asset register exists.
- No placeholder cube is described as a finished realistic building or human.

## Current honest status
This repository contains a Unity 2022.3.62f2 starter and a separate browser prototype. It does not yet contain a finished photorealistic open world, scanned asset library, licensed live-action cast, or verified Android build. Those are production tasks, not a one-line code change.
