# LX GAME — Real human character integration (next Unity Editor pass)

This workflow uses actual textured rigged human files, not generated capsules or the procedural placeholder avatar.

## Source assets (free CC0)

1. Male: https://grab3d.com/models/characters/man-base-character/
2. Female: https://grab3d.com/models/characters/woman-base-character/
3. Everyday male clothing: https://grab3d.com/models/characters/man-in-t-shirt/

Each page offers a separate **Rigged Walk · Run** variant. Choose **Light 1K** for Android crowds (male 131k triangles; female 153k; the everyday male is 186k) rather than 4K/300k+ variants. Download the **Rigged FBX** variant, not Static. Download each model's LICENSE.txt and manifest.json and retain them with the asset. Grab3D lists these models as CC0 1.0, including commercial use. Verify the downloaded files and licence manifest before release.

## Import into Unity

1. Download the rigged FBX from each model page using a desktop browser. The asset provider serves the file from its own download endpoint; do not rename or alter the source licence files.
2. Copy each FBX and its textures into `UnityProject/Assets/Characters/Source/<AssetName>/`.
3. In Unity, select the FBX > Rig tab > Animation Type = **Humanoid** > Avatar Definition = **Create From This Model** > Apply. Confirm the Avatar is valid.
4. In the Animation tab, confirm the imported Walk and Run clips are present and looping. Keep a separate Idle clip or use a compatible idle animation.
5. Create a prefab in `Assets/Characters/Prefabs/`. Keep the visual model under a root GameObject. Add a NavMeshAgent and `LXPedestrianAI` to the root. Assign a route array of pavement waypoint Transforms in the AI component. Assign the model's Animator and set its float parameter to `MoveSpeed`.
6. Bake a NavMesh over pavements and pedestrian crossings. Do not bake vehicle lanes as walkable pedestrian areas.
7. Add `LXRealPedestrianSpawner` to a scene manager. Assign male/female prefabs and pavement spawn points. Begin with 4 pedestrians on Android and 8–12 on PC. Increase only after profiling.
8. For the player, create a dedicated character prefab using the same imported Humanoid model. Add a CharacterController and `LXThirdPersonController` to the root; assign the child Animator and camera Transform. Configure Animator parameters `MoveSpeed`, `Grounded`, and `VerticalSpeed`. The existing controller reads keyboard/gamepad input; Android touch controls still need a separate input UI.

## Performance / visual acceptance

- Crowd models: prefer 1K textures, LODGroup (reduce to 2–3 LODs), GPU instancing where compatible, and a strict active crowd budget.
- Player close-up: use high-detail model only after profiling; do not use 4K textures on every pedestrian.
- Check skin/fabric PBR maps and normal-map import settings. Confirm model is correctly scaled to approximately 1.7–1.8 Unity metres.
- Test walk/run animation, foot contact, root motion vs in-place movement, NavMesh routing and crowd collision.
- No placeholder capsule humans should remain in the production scene once prefabs are assigned.

## Status boundary

The repository now contains the character prefab spawner and this exact import/integration procedure. The actual provider FBX downloads are not committed, because the provider's download endpoint could not be retrieved through this environment. Unity Editor is not available here to create the prefabs, bake NavMesh, wire scene references, compile or run Play Mode. Therefore these source assets are selected, but the real humans are not yet live in a tested game build.
