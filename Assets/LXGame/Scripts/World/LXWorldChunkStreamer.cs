using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

/// <summary>
/// Streams deterministic terrain chunks around the player for the main LX GAME
/// Unity project. Chunk coordinates and road positions are world-seed stable,
/// so neighbouring chunks line up and revisiting an area recreates its layout.
/// </summary>
[DisallowMultipleComponent]
public sealed class LXWorldChunkStreamer : MonoBehaviour
{
    public enum RegionType { City, Rural, Forest, Industrial, Coast }

    [Header("Player and streaming")]
    [SerializeField] private Transform player;
    [SerializeField, Min(32f)] private float chunkSize = 128f;
    [SerializeField, Range(1, 8)] private int loadRadius = 3;
    [SerializeField, Range(1, 12)] private int unloadRadius = 5;
    [SerializeField, Min(1)] private int chunksBuiltPerFrame = 1;
    [SerializeField] private int worldSeed = 20261225;

    [Header("World layout")]
    [SerializeField, Min(128f)] private float roadGridSpacing = 512f;
    [SerializeField, Min(5f)] private float arterialRoadWidth = 14f;
    [SerializeField, Min(4f)] private float localStreetWidth = 8f;
    [SerializeField, Min(0f)] private float terrainRelief = 5f;
    [SerializeField] private Material terrainMaterial;
    [SerializeField] private Material roadMaterial;
    [SerializeField] private Material forestMaterial;
    [SerializeField] private Material ruralMaterial;
    [SerializeField] private Material industrialMaterial;
    [SerializeField] private Material coastMaterial;

    [Header("Optional production prefabs")]
    [SerializeField] private GameObject[] forestTreePrefabs;
    [SerializeField] private GameObject[] ruralBuildingPrefabs;
    [SerializeField] private GameObject[] industrialBuildingPrefabs;
    [SerializeField] private GameObject[] cityBuildingPrefabs;
    [SerializeField] private GameObject[] streetLightPrefabs;
    [SerializeField] private GameObject[] roadVehiclePrefabs;

    [Header("Population")]
    [SerializeField, Range(0, 80)] private int forestTreesPerChunk = 28;
    [SerializeField, Range(0, 20)] private int buildingsPerChunk = 5;
    [SerializeField, Range(0, 12)] private int lightsPerChunk = 3;
    [SerializeField, Range(0, 8)] private int trafficVehiclesPerChunk = 2;
    [SerializeField] private bool buildOnStart = true;

    private readonly Dictionary<Vector2Int, GameObject> loaded = new Dictionary<Vector2Int, GameObject>();
    private readonly Queue<Vector2Int> pending = new Queue<Vector2Int>();
    private readonly HashSet<Vector2Int> queued = new HashSet<Vector2Int>();
    private Coroutine buildRoutine;
    private Transform worldRoot;

    private void Start()
    {
        if (!player && Camera.main) player = Camera.main.transform;
        if (buildOnStart && player) RefreshStreaming();
    }

    private void Update()
    {
        if (!player) return;
        Vector2Int current = WorldToChunk(player.position);
        if (!loaded.ContainsKey(current) || Time.frameCount % 20 == 0) RefreshStreaming();
    }

    [ContextMenu("Refresh World Chunks")]
    public void RefreshStreaming()
    {
        if (!player) return;
        if (!worldRoot)
        {
            GameObject root = new GameObject("LX Streamed World");
            worldRoot = root.transform;
            worldRoot.SetParent(transform, false);
        }

        Vector2Int centre = WorldToChunk(player.position);
        for (int x = -loadRadius; x <= loadRadius; x++)
        for (int z = -loadRadius; z <= loadRadius; z++)
        {
            Vector2Int key = new Vector2Int(centre.x + x, centre.y + z);
            if (!loaded.ContainsKey(key) && queued.Add(key)) pending.Enqueue(key);
        }

        List<Vector2Int> remove = new List<Vector2Int>();
        foreach (KeyValuePair<Vector2Int, GameObject> item in loaded)
        {
            if (Mathf.Abs(item.Key.x - centre.x) > unloadRadius ||
                Mathf.Abs(item.Key.y - centre.y) > unloadRadius)
                remove.Add(item.Key);
        }
        foreach (Vector2Int key in remove)
        {
            if (loaded[key]) Destroy(loaded[key]);
            loaded.Remove(key);
        }

        if (buildRoutine == null) buildRoutine = StartCoroutine(BuildPendingChunks());
    }

    private IEnumerator BuildPendingChunks()
    {
        while (pending.Count > 0)
        {
            int count = Mathf.Max(1, chunksBuiltPerFrame);
            while (count-- > 0 && pending.Count > 0)
            {
                Vector2Int key = pending.Dequeue();
                queued.Remove(key);
                if (!player) continue;
                Vector2Int current = WorldToChunk(player.position);
                if (Mathf.Abs(key.x - current.x) > loadRadius || Mathf.Abs(key.y - current.y) > loadRadius)
                    continue;
                if (!loaded.ContainsKey(key))
                    loaded[key] = BuildChunk(key);
            }
            yield return null;
        }
        buildRoutine = null;
    }

    private GameObject BuildChunk(Vector2Int key)
    {
        GameObject chunk = new GameObject("World Chunk " + key.x + ", " + key.y);
        chunk.transform.SetParent(worldRoot, true);
        chunk.transform.position = new Vector3(key.x * chunkSize, 0f, key.y * chunkSize);

        RegionType region = GetRegion(key);
        CreateTerrain(chunk.transform, key, region);
        BuildRoadSegments(chunk.transform, key);
        PopulateRegion(chunk.transform, key, region);
        return chunk;
    }

    private RegionType GetRegion(Vector2Int key)
    {
        float value = Hash01(key.x, key.y, 17);
        if (value < 0.12f) return RegionType.Industrial;
        if (value < 0.35f) return RegionType.Forest;
        if (value < 0.57f) return RegionType.Rural;
        if (value < 0.64f) return RegionType.Coast;
        return RegionType.City;
    }

    private void CreateTerrain(Transform parent, Vector2Int key, RegionType region)
    {
        int cells = 8;
        Vector3[] vertices = new Vector3[(cells + 1) * (cells + 1)];
        int[] triangles = new int[cells * cells * 6];
        Vector2[] uv = new Vector2[vertices.Length];
        for (int z = 0; z <= cells; z++)
        for (int x = 0; x <= cells; x++)
        {
            float wx = key.x * chunkSize + (float)x / cells * chunkSize;
            float wz = key.y * chunkSize + (float)z / cells * chunkSize;
            float noise = Mathf.PerlinNoise((wx + worldSeed) * 0.0018f, (wz - worldSeed) * 0.0018f);
            // Height depends only on world coordinates, never on chunk/biome,
            // so adjacent chunks share exactly the same border elevations.
            float detail = Mathf.PerlinNoise((wx - worldSeed) * 0.006f, (wz + worldSeed) * 0.006f);
            float height = ((noise - 0.5f) + (detail - 0.5f) * 0.18f) * terrainRelief;
            int index = z * (cells + 1) + x;
            vertices[index] = new Vector3((float)x / cells * chunkSize, height, (float)z / cells * chunkSize);
            uv[index] = new Vector2((float)x / cells, (float)z / cells);
        }

        int t = 0;
        for (int z = 0; z < cells; z++)
        for (int x = 0; x < cells; x++)
        {
            int a = z * (cells + 1) + x;
            int b = a + 1;
            int c = a + cells + 1;
            int d = c + 1;
            triangles[t++] = a; triangles[t++] = c; triangles[t++] = b;
            triangles[t++] = b; triangles[t++] = c; triangles[t++] = d;
        }

        Mesh mesh = new Mesh { name = "LX Terrain " + key };
        mesh.vertices = vertices; mesh.triangles = triangles; mesh.uv = uv;
        mesh.RecalculateNormals();
        GameObject ground = new GameObject("Terrain - " + region);
        ground.transform.SetParent(parent, false);
        MeshFilter filter = ground.AddComponent<MeshFilter>();
        filter.sharedMesh = mesh;
        MeshRenderer renderer = ground.AddComponent<MeshRenderer>();
        renderer.sharedMaterial = SelectMaterial(region);
        ground.AddComponent<MeshCollider>().sharedMesh = mesh;
    }

    private Material SelectMaterial(RegionType region)
    {
        Material chosen = region == RegionType.Forest ? forestMaterial :
            region == RegionType.Rural ? ruralMaterial :
            region == RegionType.Industrial ? industrialMaterial :
            region == RegionType.Coast ? coastMaterial : terrainMaterial;
        return chosen ? chosen : terrainMaterial;
    }

    // Road corridors are aligned to global world coordinates. Each chunk creates
    // only the segment whose origin belongs to it, so roads continue across seams.
    private void BuildRoadSegments(Transform parent, Vector2Int key)
    {
        // Each chunk creates aligned local streets on its west and south borders.
        CreateRoad(parent, new Vector3(0f, 0.07f, chunkSize * 0.5f), new Vector3(localStreetWidth, 0.14f, chunkSize + 0.5f), "Local North-South Street");
        CreateRoad(parent, new Vector3(chunkSize * 0.5f, 0.075f, 0f), new Vector3(chunkSize + 0.5f, 0.15f, localStreetWidth), "Local East-West Street");

        int firstX = Mathf.CeilToInt(key.x * chunkSize / roadGridSpacing);
        int lastX = Mathf.FloorToInt((key.x + 1) * chunkSize / roadGridSpacing);
        for (int n = firstX; n <= lastX; n++)
        {
            float x = n * roadGridSpacing;
            if (Mathf.FloorToInt(x / chunkSize) == key.x)
                CreateRoad(parent, new Vector3(x - key.x * chunkSize, 0.08f, chunkSize * 0.5f),
                    new Vector3(arterialRoadWidth, 0.16f, chunkSize + 0.5f), "North-South Arterial");
        }

        int firstZ = Mathf.CeilToInt(key.y * chunkSize / roadGridSpacing);
        int lastZ = Mathf.FloorToInt((key.y + 1) * chunkSize / roadGridSpacing);
        for (int n = firstZ; n <= lastZ; n++)
        {
            float z = n * roadGridSpacing;
            if (Mathf.FloorToInt(z / chunkSize) == key.y)
                CreateRoad(parent, new Vector3(chunkSize * 0.5f, 0.09f, z - key.y * chunkSize),
                    new Vector3(chunkSize + 0.5f, 0.18f, arterialRoadWidth), "East-West Arterial");
        }
    }

    private void CreateRoad(Transform parent, Vector3 position, Vector3 scale, string name)
    {
        GameObject road = GameObject.CreatePrimitive(PrimitiveType.Cube);
        road.name = name;
        road.transform.SetParent(parent, false);
        road.transform.localPosition = position;
        road.transform.localScale = scale;
        Renderer renderer = road.GetComponent<Renderer>();
        if (roadMaterial) renderer.sharedMaterial = roadMaterial;
        else renderer.material.color = new Color(0.12f, 0.14f, 0.16f);
    }

    private void PopulateRegion(Transform parent, Vector2Int key, RegionType region)
    {
        System.Random random = new System.Random(ChunkSeed(key));
        if (region == RegionType.Forest)
        {
            for (int i = 0; i < forestTreesPerChunk; i++)
            {
                Vector3 p = RandomLandPosition(random, key, 20f);
                if (IsRoadReserve(p)) continue;
                GameObject prefab = Pick(forestTreePrefabs, random);
                if (prefab) Instantiate(prefab, p, Quaternion.Euler(0f, (float)random.NextDouble() * 360f, 0f), parent);
                else CreateFallbackTree(parent, p, random);
            }
        }
        else
        {
            Vector2[] lots = {
                new Vector2(chunkSize * 0.28f, chunkSize * 0.28f),
                new Vector2(chunkSize * 0.72f, chunkSize * 0.28f),
                new Vector2(chunkSize * 0.28f, chunkSize * 0.72f),
                new Vector2(chunkSize * 0.72f, chunkSize * 0.72f)
            };
            int count = region == RegionType.Industrial ? Mathf.Min(4, buildingsPerChunk) :
                region == RegionType.Rural ? Mathf.Min(2, buildingsPerChunk) : Mathf.Min(3, buildingsPerChunk);
            for (int i = 0; i < count; i++)
            {
                Vector3 p = new Vector3(key.x * chunkSize + lots[i].x + (float)(random.NextDouble() - 0.5) * 5f,
                    0f, key.y * chunkSize + lots[i].y + (float)(random.NextDouble() - 0.5) * 5f);
                if (IsRoadReserve(p)) continue;
                GameObject prefab = region == RegionType.Industrial ? Pick(industrialBuildingPrefabs, random) :
                    region == RegionType.Rural ? Pick(ruralBuildingPrefabs, random) : Pick(cityBuildingPrefabs, random);
                if (prefab) Instantiate(prefab, p, Quaternion.Euler(0f, random.Next(0, 4) * 90f, 0f), parent);
                else CreateFallbackBuilding(parent, p, region, random);
                CreateDriveway(parent, p, key);
            }
        }

        for (int i = 0; i < lightsPerChunk; i++)
        {
            Vector3 p = RandomLandPosition(random, key, 18f);
            if (IsRoadReserve(p)) continue;
            GameObject lightPrefab = Pick(streetLightPrefabs, random);
            if (lightPrefab) Instantiate(lightPrefab, p, Quaternion.identity, parent);
        }

        // Moving vehicles are not spawned until lane routes and collision-aware AI exist.
    }

    private void CreateDriveway(Transform parent, Vector3 buildingPosition, Vector2Int key)
    {
        float localX = buildingPosition.x - key.x * chunkSize;
        float localZ = buildingPosition.z - key.y * chunkSize;
        bool useX = Mathf.Min(localX, chunkSize - localX) < Mathf.Min(localZ, chunkSize - localZ);
        Vector3 roadPoint = useX
            ? new Vector3(buildingPosition.x + (localX < chunkSize * 0.5f ? -localX : chunkSize - localX), 0.12f, buildingPosition.z)
            : new Vector3(buildingPosition.x, 0.12f, buildingPosition.z + (localZ < chunkSize * 0.5f ? -localZ : chunkSize - localZ));
        Vector3 delta = roadPoint - buildingPosition;
        GameObject drive = GameObject.CreatePrimitive(PrimitiveType.Cube);
        drive.name = "Plot Access Driveway";
        drive.transform.SetParent(parent, true);
        drive.transform.position = (buildingPosition + roadPoint) * 0.5f + Vector3.up * 0.08f;
        drive.transform.rotation = Quaternion.LookRotation(delta.normalized, Vector3.up);
        drive.transform.localScale = new Vector3(3f, 0.12f, Mathf.Max(3f, delta.magnitude));
        if (roadMaterial) drive.GetComponent<Renderer>().sharedMaterial = roadMaterial;
    }

    private void CreateFallbackTree(Transform parent, Vector3 p, System.Random random)
    {
        GameObject trunk = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
        trunk.name = "Forest Tree Trunk";
        trunk.transform.SetParent(parent, false);
        trunk.transform.localPosition = p + Vector3.up * 2f;
        trunk.transform.localScale = new Vector3(0.55f, 2f, 0.55f);
        GameObject crown = GameObject.CreatePrimitive(PrimitiveType.Sphere);
        crown.name = "Forest Tree Crown";
        crown.transform.SetParent(parent, false);
        crown.transform.localPosition = p + Vector3.up * 4.4f;
        crown.transform.localScale = Vector3.one * (3.2f + (float)random.NextDouble() * 2f);
        crown.GetComponent<Renderer>().material.color = new Color(0.12f, 0.34f, 0.16f);
    }

    private void CreateFallbackBuilding(Transform parent, Vector3 p, RegionType region, System.Random random)
    {
        float width = region == RegionType.Industrial ? 18f : 8f + (float)random.NextDouble() * 4f;
        float height = region == RegionType.Industrial ? 8f : 5f + (float)random.NextDouble() * 10f;
        GameObject building = GameObject.CreatePrimitive(PrimitiveType.Cube);
        building.name = region + " Building Placeholder";
        building.transform.SetParent(parent, false);
        building.transform.localPosition = p + Vector3.up * height * 0.5f;
        building.transform.localScale = new Vector3(width, height, width);
    }

    private Vector3 RandomLandPosition(System.Random random, Vector2Int key, float margin)
    {
        return new Vector3(
            key.x * chunkSize + margin + (float)random.NextDouble() * (chunkSize - margin * 2f),
            0f,
            key.y * chunkSize + margin + (float)random.NextDouble() * (chunkSize - margin * 2f));
    }

    private bool IsRoadReserve(Vector3 worldPosition)
    {
        float arterialX = Mathf.Abs(worldPosition.x - Mathf.Round(worldPosition.x / roadGridSpacing) * roadGridSpacing);
        float arterialZ = Mathf.Abs(worldPosition.z - Mathf.Round(worldPosition.z / roadGridSpacing) * roadGridSpacing);
        float localX = Mathf.Abs(worldPosition.x - Mathf.Round(worldPosition.x / chunkSize) * chunkSize);
        float localZ = Mathf.Abs(worldPosition.z - Mathf.Round(worldPosition.z / chunkSize) * chunkSize);
        float clearance = localStreetWidth * 0.5f + 6f;
        return arterialX < arterialRoadWidth * 0.5f + 10f || arterialZ < arterialRoadWidth * 0.5f + 10f ||
               localX < clearance || localZ < clearance;
    }

    private GameObject Pick(GameObject[] prefabs, System.Random random)
    {
        if (prefabs == null || prefabs.Length == 0) return null;
        return prefabs[random.Next(prefabs.Length)];
    }

    private Vector2Int WorldToChunk(Vector3 position)
    {
        return new Vector2Int(Mathf.FloorToInt(position.x / chunkSize),
            Mathf.FloorToInt(position.z / chunkSize));
    }

    private int ChunkSeed(Vector2Int key)
    {
        unchecked { return worldSeed ^ (key.x * 73856093) ^ (key.y * 19349663); }
    }

    private float Hash01(int x, int z, int salt)
    {
        unchecked
        {
            int value = worldSeed ^ (x * 73856093) ^ (z * 19349663) ^ salt;
            value = (value ^ (value >> 13)) * 1274126177;
            return (value & 0x7fffffff) / 2147483647f;
        }
    }
}
