using UnityEngine;

/// <summary>
/// Builds the large geographic features of an LX GAME city from authored path points:
/// a wide river, an ocean/sea surface, and an elevated flyover deck.
/// Assign production materials and optimized support/rail prefabs in the Inspector.
/// This creates mesh surfaces, not finished art assets or a complete city scene.
/// </summary>
[DisallowMultipleComponent]
public sealed class LXCityEnvironmentBuilder : MonoBehaviour
{
    [System.Serializable]
    public class Waterway
    {
        public string name = "Main River";
        [Tooltip("Place points along the river centreline in world space, in order.")]
        public Transform[] centreline;
        [Min(2f)] public float width = 45f;
        public Material waterMaterial;
        [Tooltip("Optional bank/shore props. They are placed along both river edges.")]
        public GameObject bankPropPrefab;
        [Min(5f)] public float bankPropSpacing = 35f;
        [Min(0f)] public float bankOffset = 4f;
    }

    [System.Serializable]
    public class Flyover
    {
        public string name = "City Flyover";
        [Tooltip("Place points along the centre of the elevated road, in order.")]
        public Transform[] centreline;
        [Min(4f)] public float width = 13f;
        [Min(0.1f)] public float supportSpacing = 24f;
        public Material roadMaterial;
        public GameObject supportPillarPrefab;
        public GameObject guardrailPrefab;
        [Min(0f)] public float railOffset = 0.7f;
        public bool addMeshCollider = true;
        [Tooltip("Horizontal run of each ground connection ramp. Set this to match the available approach road length.")]
        [Min(5f)] public float rampRunLength = 55f;
        [Tooltip("World-space height where each ramp meets the approach road.")]
        public float approachRoadHeight = 0f;
        [Tooltip("Build a collider on each generated entry/exit ramp.")]
        public bool addRampColliders = true;
    }

    [Header("Large river")]
    [SerializeField] private Waterway[] rivers;

    [Header("Sea / ocean")]
    [Tooltip("Two opposite world-space corners defining the ocean rectangle.")]
    [SerializeField] private Transform oceanCornerA;
    [SerializeField] private Transform oceanCornerB;
    [SerializeField] private Material oceanMaterial;
    [SerializeField] private float oceanHeight = 0f;

    [System.Serializable]
    public class Coastline
    {
        public string name = "Ocean Shore";
        [Tooltip("Ordered points following the land-water boundary.")]
        public Transform[] shoreline;
        public GameObject shorePrefab;
        [Min(2f)] public float spacing = 18f;
        [Min(0f)] public float offset = 2f;
    }

    [Header("Coastline protection and beach edge")]
    [SerializeField] private Coastline[] coastlines;

    [Header("Elevated roads / flyovers")]
    [SerializeField] private Flyover[] flyovers;

    [Header("Generated objects")]
    [SerializeField] private Transform generatedRoot;
    [SerializeField] private bool buildOnStart = true;
    [SerializeField] private bool clearPreviousGenerated = true;

    private Transform Root
    {
        get
        {
            if (generatedRoot != null) return generatedRoot;
            var go = new GameObject("LX Generated City Geography");
            generatedRoot = go.transform;
            generatedRoot.SetParent(transform, false);
            return generatedRoot;
        }
    }

    private void Start()
    {
        if (buildOnStart) BuildCityGeography();
    }

    [ContextMenu("Build City Geography")]
    public void BuildCityGeography()
    {
        if (clearPreviousGenerated && generatedRoot != null)
        {
            for (int i = generatedRoot.childCount - 1; i >= 0; i--)
            {
                GameObject child = generatedRoot.GetChild(i).gameObject;
                if (Application.isPlaying) Destroy(child);
                else DestroyImmediate(child);
            }
        }

        Transform root = Root;
        if (rivers != null)
            foreach (Waterway river in rivers)
                if (river != null) BuildRiver(river, root);

        BuildOcean(root);

        if (coastlines != null)
            foreach (Coastline coast in coastlines)
                if (coast != null) BuildCoastline(coast, root);

        if (flyovers != null)
            foreach (Flyover flyover in flyovers)
                if (flyover != null) BuildFlyover(flyover, root);
    }

    private void BuildRiver(Waterway river, Transform root)
    {
        if (river.centreline == null || river.centreline.Length < 2)
        {
            Debug.LogWarning("LX GAME: River '" + river.name + "' needs at least two centreline points.", this);
            return;
        }

        Vector3[] points = ReadPoints(river.centreline);
        GameObject water = CreateStrip(river.name + " Water", points, river.width, river.waterMaterial, root, false);
        if (water == null) return;

        if (river.bankPropPrefab != null)
        {
            float distance = Mathf.Max(5f, river.bankPropSpacing);
            for (int i = 0; i < points.Length - 1; i++)
            {
                Vector3 delta = points[i + 1] - points[i];
                float length = delta.magnitude;
                if (length < 0.1f) continue;
                Vector3 forward = delta.normalized;
                Vector3 side = Vector3.Cross(Vector3.up, forward).normalized;
                int count = Mathf.Max(1, Mathf.FloorToInt(length / distance));
                for (int n = 0; n <= count; n++)
                {
                    Vector3 centre = Vector3.Lerp(points[i], points[i + 1], n / (float)count);
                    for (int sign = -1; sign <= 1; sign += 2)
                    {
                        Vector3 pos = centre + side * sign * (river.width * 0.5f + river.bankOffset);
                        Instantiate(river.bankPropPrefab, pos, Quaternion.LookRotation(forward), root);
                    }
                }
            }
        }
    }

    private void BuildOcean(Transform root)
    {
        if (oceanCornerA == null || oceanCornerB == null) return;
        float minX = Mathf.Min(oceanCornerA.position.x, oceanCornerB.position.x);
        float maxX = Mathf.Max(oceanCornerA.position.x, oceanCornerB.position.x);
        float minZ = Mathf.Min(oceanCornerA.position.z, oceanCornerB.position.z);
        float maxZ = Mathf.Max(oceanCornerA.position.z, oceanCornerB.position.z);
        if (maxX - minX < 1f || maxZ - minZ < 1f) return;

        Vector3[] vertices =
        {
            new Vector3(minX, oceanHeight, minZ),
            new Vector3(minX, oceanHeight, maxZ),
            new Vector3(maxX, oceanHeight, maxZ),
            new Vector3(maxX, oceanHeight, minZ)
        };
        Mesh mesh = new Mesh { name = "LX Ocean Surface" };
        mesh.vertices = vertices;
        mesh.triangles = new[] { 0, 1, 2, 0, 2, 3 };
        mesh.RecalculateNormals();
        GameObject sea = new GameObject("LX Ocean / Sea");
        sea.transform.SetParent(root, true);
        sea.AddComponent<MeshFilter>().sharedMesh = mesh;
        var renderer = sea.AddComponent<MeshRenderer>();
        if (oceanMaterial != null) renderer.sharedMaterial = oceanMaterial;
        else Debug.LogWarning("LX GAME: Assign a water material to the ocean surface.", this);
    }

    private void BuildCoastline(Coastline coast, Transform root)
    {
        if (coast.shorePrefab == null || coast.shoreline == null || coast.shoreline.Length < 2)
        {
            Debug.LogWarning("LX GAME: Coastline '" + coast.name +
                "' needs a shore prefab and at least two shoreline points.", this);
            return;
        }

        float spacing = Mathf.Max(2f, coast.spacing);
        for (int i = 0; i < coast.shoreline.Length - 1; i++)
        {
            Transform a = coast.shoreline[i];
            Transform b = coast.shoreline[i + 1];
            if (!a || !b) continue;
            Vector3 delta = b.position - a.position;
            float length = delta.magnitude;
            if (length < 0.1f) continue;
            Vector3 forward = delta.normalized;
            Vector3 landSide = Vector3.Cross(forward, Vector3.up).normalized;
            int count = Mathf.Max(1, Mathf.CeilToInt(length / spacing));
            for (int n = 0; n <= count; n++)
            {
                Vector3 point = Vector3.Lerp(a.position, b.position, n / (float)count);
                Vector3 position = point + landSide * coast.offset;
                Instantiate(coast.shorePrefab, position,
                    Quaternion.LookRotation(forward, Vector3.up), root);
            }
        }
    }

    private void BuildFlyover(Flyover flyover, Transform root)
    {
        if (flyover.centreline == null || flyover.centreline.Length < 2)
        {
            Debug.LogWarning("LX GAME: Flyover '" + flyover.name + "' needs at least two centreline points.", this);
            return;
        }

        Vector3[] points = ReadPoints(flyover.centreline);
        GameObject deck = CreateStrip(flyover.name + " Elevated Deck", points, flyover.width,
            flyover.roadMaterial, root, flyover.addMeshCollider);
        if (deck == null) return;

        // Extend both ends into ground-level approach roads. The ramp's upper
        // vertex row is exactly coincident with the deck endpoint, avoiding a gap.
        BuildFlyoverRamp(flyover, points, true, root);
        BuildFlyoverRamp(flyover, points, false, root);

        float spacing = Mathf.Max(4f, flyover.supportSpacing);
        for (int i = 0; i < points.Length - 1; i++)
        {
            Vector3 delta = points[i + 1] - points[i];
            float length = delta.magnitude;
            if (length < 0.1f) continue;
            Vector3 forward = delta.normalized;
            Vector3 side = Vector3.Cross(Vector3.up, forward).normalized;
            int count = Mathf.Max(1, Mathf.FloorToInt(length / spacing));

            for (int n = 0; n <= count; n++)
            {
                Vector3 centre = Vector3.Lerp(points[i], points[i + 1], n / (float)count);
                if (flyover.supportPillarPrefab != null)
                    Instantiate(flyover.supportPillarPrefab, centre + Vector3.down * 3f,
                        Quaternion.identity, root);

                if (flyover.guardrailPrefab != null)
                {
                    Vector3 left = centre - side * (flyover.width * 0.5f + flyover.railOffset);
                    Vector3 right = centre + side * (flyover.width * 0.5f + flyover.railOffset);
                    Quaternion rotation = Quaternion.LookRotation(forward);
                    Instantiate(flyover.guardrailPrefab, left, rotation, root);
                    Instantiate(flyover.guardrailPrefab, right, rotation, root);
                }
            }
        }
    }

    private static void BuildFlyoverRamp(Flyover flyover, Vector3[] deckPoints, bool atStart, Transform root)
    {
        int endpointIndex = atStart ? 0 : deckPoints.Length - 1;
        int adjacentIndex = atStart ? 1 : deckPoints.Length - 2;
        Vector3 endpoint = deckPoints[endpointIndex];
        Vector3 tangent = (atStart ? deckPoints[adjacentIndex] - endpoint : endpoint - deckPoints[adjacentIndex]).normalized;
        if (tangent.sqrMagnitude < 0.001f) return;

        // Ramp extends away from the elevated deck and finishes at the configured
        // approach-road elevation. Intermediate samples keep the slope smooth.
        Vector3 outward = atStart ? -tangent : tangent;
        float run = Mathf.Max(5f, flyover.rampRunLength);
        Vector3 groundEnd = endpoint + outward * run;
        groundEnd.y = flyover.approachRoadHeight;
        Vector3[] rampPoints = new Vector3[9];
        for (int i = 0; i < rampPoints.Length; i++)
        {
            float t = i / (float)(rampPoints.Length - 1);
            rampPoints[i] = Vector3.Lerp(endpoint, groundEnd, t);
        }

        string label = atStart ? " Entry Ramp" : " Exit Ramp";
        CreateStrip(flyover.name + label, rampPoints, flyover.width,
            flyover.roadMaterial, root, flyover.addRampColliders);
    }

    private static Vector3[] ReadPoints(Transform[] transforms)
    {
        if (transforms == null) return new Vector3[0];
        var points = new System.Collections.Generic.List<Vector3>();
        for (int i = 0; i < transforms.Length; i++)
            if (transforms[i] != null) points.Add(transforms[i].position);
        return points.ToArray();
    }

    private static GameObject CreateStrip(string objectName, Vector3[] points, float width,
        Material material, Transform parent, bool addCollider)
    {
        if (points.Length < 2 || width <= 0f) return null;
        var vertices = new Vector3[points.Length * 2];
        for (int i = 0; i < points.Length; i++)
        {
            Vector3 tangent;
            if (i == 0) tangent = points[1] - points[0];
            else if (i == points.Length - 1) tangent = points[i] - points[i - 1];
            else tangent = points[i + 1] - points[i - 1];

            if (tangent.sqrMagnitude < 0.001f) tangent = Vector3.forward;
            Vector3 side = Vector3.Cross(Vector3.up, tangent.normalized).normalized;
            vertices[i * 2] = points[i] - side * width * 0.5f;
            vertices[i * 2 + 1] = points[i] + side * width * 0.5f;
        }

        int[] triangles = new int[(points.Length - 1) * 6];
        for (int i = 0; i < points.Length - 1; i++)
        {
            int v = i * 2;
            int t = i * 6;
            triangles[t] = v;
            triangles[t + 1] = v + 2;
            triangles[t + 2] = v + 1;
            triangles[t + 3] = v + 1;
            triangles[t + 4] = v + 2;
            triangles[t + 5] = v + 3;
        }

        Mesh mesh = new Mesh { name = objectName + " Mesh" };
        mesh.vertices = vertices;
        mesh.triangles = triangles;
        mesh.RecalculateNormals();
        mesh.RecalculateBounds();

        GameObject surface = new GameObject(objectName);
        surface.transform.SetParent(parent, true);
        surface.AddComponent<MeshFilter>().sharedMesh = mesh;
        MeshRenderer renderer = surface.AddComponent<MeshRenderer>();
        if (material != null) renderer.sharedMaterial = material;
        else Debug.LogWarning("LX GAME: Assign a production material to '" + objectName + "'.");
        if (addCollider) surface.AddComponent<MeshCollider>().sharedMesh = mesh;
        return surface;
    }
}
