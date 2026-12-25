# LX GAME — Real humanoid characters (Unity)

## Character asset pipeline

Use original, licensed, rigged characters. Do not use ripped GTA V models or Rockstar characters.

### Recommended creator: Ara 3D Gen
- Builder: https://ara3dgen.com/
- Ready-made characters: https://ara3dgen.com/characters/
- Rigging and export guide: https://ara3dgen.com/docs/rigging/
- Unity import guide: https://ara3dgen.com/docs/engines/
- Character animation tool: https://ara3dgen.com/tools/animate-your-character/

Create a range of original adult characters with varied skin tones, faces, body shapes, hairstyles and everyday clothing. For LX GAME's setting, include West African-inspired everyday outfits (shirts, trousers, dresses, headscarves and workwear) while keeping every character original. Use the Game rig (Mixamo bone names) and export FBX for Unity. Include at least Idle, Walk, Run and Jump; add conversational, phone-use, carrying and work animations as later passes. Ara's documentation describes its Game rig as compatible with Unity Humanoid and its FBX export as suitable for Unity.

### Optional high-detail reference asset
Grab3D's woman base character page advertises a CC0 rigged version with walk/run animations and PBR textures:
https://grab3d.com/models/characters/woman-base-character/
Check the selected download variant and its included LICENSE/manifest before shipping. A high-detail model is not automatically mobile-ready: create LODs, compress textures and profile it.

## Import into Unity 6

1. Download the FBX export and its texture files. Keep the source licence and asset credits in UnityProject/ASSET_REGISTER_TEMPLATE.csv.
2. Copy files into UnityProject/Assets/Characters/Source/.
3. Select each FBX. In Rig, set Animation Type = Humanoid, Avatar Definition = Create From This Model, then Apply. Confirm the Avatar is valid.
4. In Materials, extract or assign the PBR textures. Check Base Map, Normal Map and metallic/smoothness settings.
5. In Animations, verify clip names and loop settings. Idle and locomotion clips should loop; one-shot actions should not.
6. Create a prefab under Assets/Characters/Prefabs/. Add a NavMeshAgent and LXPedestrianAI to pedestrian prefabs. Assign a route of waypoint Transforms to the AI, and assign a valid Animator. Set the Animator float parameter to MoveSpeed (or change the field on LXPedestrianAI).
7. Bake a NavMesh for walkable pavements and crossings. Keep pedestrian routes on pavements, not vehicle lanes.
8. Add LXRealPedestrianSpawner to a scene manager. Assign the pedestrian prefabs, authored pavement spawn points and optional parent Transform. Start with 8–12 pedestrians, then profile before increasing the count.
9. For the player, use a separate character prefab with a valid Humanoid Animator and CharacterController; add LXThirdPersonController to its root and assign the camera Transform. Use an Animator Controller with MoveSpeed, Grounded and VerticalSpeed parameters.

## Quality gates

- No capsule/mannequin/primitive humans in the production character slot.
- Visible skin, hair and clothing textures; no missing-material pink surfaces.
- Humanoid Avatar validates and walk/run animations deform the mesh correctly.
- Character feet stay on the ground; no foot sliding severe enough to distract.
- Pedestrians stay on NavMesh pavements and obey crossing-signal logic.
- Add LODs and texture compression for Android; test frame time and memory on a real target device.
- Keep the character source file, textures and licence record together.

## Honest implementation status

LXRealPedestrianSpawner.cs is the Unity-side spawn system added with this guide. It expects imported character prefabs and a baked NavMesh. It intentionally refuses invalid or unrigged prefabs instead of drawing fake people. The actual FBX/GLB downloads, prefab creation, Animator Controller, NavMesh bake, scene wiring and Unity Play Mode/Android tests still have to be performed in the Unity Editor. The repository change alone does not mean the game has already been compiled or tested.
