using System.Collections.Generic;
using UnityEngine;

/// <summary>
/// Builds a connected road graph for LX GAME. Roads are authored as links between
/// shared junction nodes; bridges and flyovers are ordinary links with elevated
/// control points, so they physically join the same network at their endpoints.
/// Buildings are spawned only on validated plots outside road-clearance zones.
/// </summary>
[DisallowMultipleComponent]
public sealed class LXConnectedWorldBuilder : MonoBehaviour
{
    [System.Serializable] public class Junction
    {
        public string name = "Junction";
        public Transform point;
        [Min(3f)] public float intersectionSize = 12f;
    }

    [System.Serializable] public class RoadLink
    {
        public string name = "Road";
        [Min(4f)] public int fromJunction;
        public int toJunction = 1;
        [Min(3f)] public float width = 10f;
        [Tooltip("Optional ordered points between junctions. First/last junctions are always used as exact endpoints.")]
        public Transform[] bends;
        public Material roadMaterial;
        public bool addSidewalks = true;
        public bool bridgeOrFlyover;
    }

    [System.Serializable] public class BuildingPlot
    {
        public string name = "Building Plot";
        public Transform placement;
        public Transform entrance;
        public GameObject buildingPrefab;
        [Tooltip("Approximate ground footprint in metres. Used to keep the entire building clear of road reserves.")]
        public Vector2 footprintSize = new Vector2(12f, 12f);
        public bool createDriveway = true;
    }

    [System.Serializable] public class TransportRoute
    {
        public string name = "Transport Route";
        [Tooltip("Ordered route points. Use a closed loop for continuous traffic.")]
        public Transform[] points;
        public GameObject vehiclePrefab;
        public Material surfaceMaterial;
        [Min(0.1f)] public float speed = 18f;
        public bool loop = true;
    }

    [Header("Connected road graph")]
    [SerializeField] private Junction[] junctions;
    [SerializeField] private RoadLink[] roads;
    [SerializeField] private Material defaultRoadMaterial;
    [SerializeField] private Material sidewalkMaterial;
    [SerializeField] private Material markingMaterial;
    [SerializeField, Min(0.5f)] private float sidewalkWidth = 2f;
    [SerializeField, Min(0f)] private float buildingRoadClearance = 5f;
    [SerializeField, Min(1f)] private float maxDrivewayLength = 32f;

    [Header("Buildings — plots must be outside road reserves")]
    [SerializeField] private BuildingPlot[] buildingPlots;

    [Header("Road traffic — assign road-lane routes and vehicle prefabs")]
    [SerializeField] private TransportRoute[] trafficRoutes;

    [Header("Airport buildings and routes")]
    [SerializeField] private GameObject airportTerminalPrefab;
    [SerializeField] private Transform airportTerminalPlacement;
    [SerializeField] private GameObject airportControlTowerPrefab;
    [SerializeField] private Transform airportControlTowerPlacement;
    [SerializeField] private TransportRoute[] airportRunways;
    [SerializeField] private TransportRoute[] airportTaxiways;
    [SerializeField] private TransportRoute[] aircraftRoutes;

    [Header("Port buildings, docks and boat routes")]
    [SerializeField] private GameObject portTerminalPrefab;
    [SerializeField] private Transform portTerminalPlacement;
    [SerializeField] private GameObject dockPrefab;
    [SerializeField] private Transform[] dockPlacements;
    [SerializeField] private TransportRoute[] boatRoutes;

    [Header("Build")]
    [SerializeField] private Transform generatedRoot;
    [SerializeField] private bool buildOnStart;

    private Transform Root
    {
        get
        {
            if (generatedRoot) return generatedRoot;
            GameObject root = new GameObject("LX Connected World Generated");
            generatedRoot = root.transform;
            generatedRoot.SetParent(transform, false);
            return generatedRoot;
        }
    }

    private void Start() { if (buildOnStart) BuildWorld(); }

    [ContextMenu("Build Connected LX World")]
    public void BuildWorld()
    {
        ClearGenerated();
        Transform root = Root;
        ValidateRoadGraph();
        BuildRoadNetwork(root);
        BuildBuildings(root);
        SpawnRoutes(trafficRoutes, root, "LX Road Traffic");
        BuildAirport(root);
        BuildWaterTransport(root);
    }

    [ContextMenu("Validate Road Connectivity")]
    public void ValidateRoadGraph()
    {
        if (junctions == null || junctions.Length == 0)
        {
            Debug.LogError("LX GAME: Add junction nodes before building roads.", this);
            return;
        }
        List<int>[] graph = new List<int>[junctions.Length];
        for (int i = 0; i < graph.Length; i++) graph[i] = new List<int>();
        if (roads != null)
        {
            foreach (RoadLink road in roads)
            {
                if (road == null || road.fromJunction < 0 || road.toJunction < 0 ||
                    road.fromJunction >= graph.Length || road.toJunction >= graph.Length ||
                    road.fromJunction == road.toJunction)
                {
                    Debug.LogError("LX GAME: Invalid road link. Check junction indices.", this);
                    continue;
                }
                graph[road.fromJunction].Add(road.toJunction);
                graph[road.toJunction].Add(road.fromJunction);
            }
        }

        bool[] visited = new bool[graph.Length];
        Queue<int> queue = new Queue<int>();
        int components = 0;
        for (int i = 0; i < graph.Length; i++)
        {
            if (visited[i]) continue;
            components++;
            visited[i] = true;
            queue.Enqueue(i);
            while (queue.Count > 0)
            {
                int current = queue.Dequeue();
                foreach (int next in graph[current])
                    if (!visited[next]) { visited[next] = true; queue.Enqueue(next); }
            }
        }

        if (components == 1)
            Debug.Log("LX GAME: Road graph is connected — all junctions belong to one road network.", this);
        else
            Debug.LogError("LX GAME: Road graph has " + components +
                " disconnected components. Add road links/bridges between them.", this);
    }

    private void BuildRoadNetwork(Transform root)
    {
        if (roads != null)
        {
            foreach (RoadLink road in roads)
            {
                if (!ValidRoad(road)) continue;
                List<Vector3> path = GetRoadPath(road);
                CreateStrip(road.name + (road.bridgeOrFlyover ? " Bridge-Flyover" : ""),
                    path, road.width, road.roadMaterial ? road.roadMaterial : defaultRoadMaterial,
                    root, true, 0.025f);
                if (road.addSidewalks && !road.bridgeOrFlyover)
                {
                    CreateOffsetStrip(road.name + " Left Sidewalk", path,
                        road.width * 0.5f + sidewalkWidth * 0.5f, sidewalkWidth,
                        sidewalkMaterial, root, false, 0.04f);
                    CreateOffsetStrip(road.name + " Right Sidewalk", path,
                        -(road.width * 0.5f + sidewalkWidth * 0.5f), sidewalkWidth,
                        sidewalkMaterial, root, false, 0.04f);
                }
                CreateDashedCentreLine(road.name, path, root);
            }
        }

        if (junctions == null) return;
        for (int i = 0; i < junctions.Length; i++)
        {
            Junction node = junctions[i];
            if (node == null || !node.point) continue;
            CreateIntersection(node.name + " Connected Junction", node.point.position,
                node.intersectionSize, defaultRoadMaterial, root);
        }
    }

    private bool ValidRoad(RoadLink road)
    {
        if (road == null || road.fromJunction < 0 || road.toJunction < 0 ||
            junctions == null || road.fromJunction >= junctions.Length ||
            road.toJunction >= junctions.Length ||
            junctions[road.fromJunction] == null || junctions[road.toJunction] == null ||
            !junctions[road.fromJunction].point || !junctions[road.toJunction].point)
        {
            Debug.LogWarning("LX GAME: A road has a missing endpoint junction and was skipped.", this);
            return false;
        }
        return road.fromJunction != road.toJunction;
    }

    private List<Vector3> GetRoadPath(RoadLink road)
    {
        List<Vector3> points = new List<Vector3>();
        points.Add(junctions[road.fromJunction].point.position);
        if (road.bends != null)
            foreach (Transform bend in road.bends)
                if (bend) points.Add(bend.position);
        points.Add(junctions[road.toJunction].point.position);
        return points;
    }

    private void BuildBuildings(Transform root)
    {
        if (buildingPlots == null) return;
        foreach (BuildingPlot plot in buildingPlots)
        {
            if (plot == null || !plot.placement || !plot.buildingPrefab) continue;
            float footprintRadius = 0.5f * Mathf.Sqrt(
                plot.footprintSize.x * plot.footprintSize.x +
                plot.footprintSize.y * plot.footprintSize.y);
            if (DistanceToRoad(plot.placement.position, out float roadWidth) <
                roadWidth * 0.5f + buildingRoadClearance + footprintRadius)
            {
                Debug.LogWarning("LX GAME: Plot '" + plot.name +
                    "' rejected — its building footprint would enter the road clearance zone. Move the whole plot farther from the road.", this);
                continue;
            }

            if (!plot.entrance || !TryFindRoadPoint(plot.entrance.position,
                out Vector3 roadPoint, out float roadHalfWidth))
            {
                Debug.LogWarning("LX GAME: Plot '" + plot.name +
                    "' has no nearby road connection. Building skipped; every occupied plot must have road access.", this);
                continue;
            }

            Vector3 towardEntrance = plot.entrance.position - roadPoint;
            if (towardEntrance.magnitude > maxDrivewayLength ||
                towardEntrance.magnitude < roadHalfWidth)
            {
                Debug.LogWarning("LX GAME: Plot '" + plot.name +
                    "' access route is too long or too short to connect safely. Building skipped.", this);
                continue;
            }

            if (plot.createDriveway)
            {
                Vector3 drivewayStart = roadPoint + towardEntrance.normalized * roadHalfWidth;
                CreateStrip(plot.name + " Access Driveway",
                    new List<Vector3> { drivewayStart, plot.entrance.position },
                    Mathf.Clamp(roadHalfWidth * 1.25f, 3f, 6f), defaultRoadMaterial,
                    root, true, 0.035f);
            }

            Instantiate(plot.buildingPrefab, plot.placement.position,
                plot.placement.rotation, root);
        }
    }

    private float DistanceToRoad(Vector3 position, out float nearestWidth)
    {
        float best = float.MaxValue;
        nearestWidth = 0f;
        if (roads == null) return best;
        foreach (RoadLink road in roads)
        {
            if (!ValidRoad(road)) continue;
            List<Vector3> path = GetRoadPath(road);
            for (int i = 0; i < path.Count - 1; i++)
            {
                Vector3 closest = ClosestPointOnSegment(position, path[i], path[i + 1]);
                float distance = Vector3.Distance(position, closest);
                if (distance < best) { best = distance; nearestWidth = road.width; }
            }
        }
        return best;
    }

    private bool TryFindRoadPoint(Vector3 position, out Vector3 point, out float halfWidth)
    {
        point = Vector3.zero; halfWidth = 0f;
        float best = float.MaxValue;
        if (roads == null) return false;
        foreach (RoadLink road in roads)
        {
            if (!ValidRoad(road)) continue;
            List<Vector3> path = GetRoadPath(road);
            for (int i = 0; i < path.Count - 1; i++)
            {
                Vector3 candidate = ClosestPointOnSegment(position, path[i], path[i + 1]);
                float distance = Vector3.Distance(position, candidate);
                if (distance < best) { best = distance; point = candidate; halfWidth = road.width * 0.5f; }
            }
        }
        return best <= maxDrivewayLength;
    }

    private void BuildAirport(Transform root)
    {
        SpawnAt(airportTerminalPrefab, airportTerminalPlacement, "LX Airport Terminal", root);
        SpawnAt(airportControlTowerPrefab, airportControlTowerPlacement, "LX Airport Control Tower", root);
        BuildTransportSurfaces(airportRunways, "Airport Runway", root, 34f, true);
        BuildTransportSurfaces(airportTaxiways, "Airport Taxiway", root, 13f, true);
        SpawnRoutes(aircraftRoutes, root, "LX Aircraft");
    }

    private void BuildWaterTransport(Transform root)
    {
        SpawnAt(portTerminalPrefab, portTerminalPlacement, "LX Port Passenger Terminal", root);
        if (dockPrefab && dockPlacements != null)
            foreach (Transform placement in dockPlacements)
                if (placement) Instantiate(dockPrefab, placement.position, placement.rotation, root);
        SpawnRoutes(boatRoutes, root, "LX Boat");
    }

    private void SpawnAt(GameObject prefab, Transform placement, string objectName, Transform root)
    {
        if (!prefab || !placement) return;
        GameObject instance = Instantiate(prefab, placement.position, placement.rotation, root);
        instance.name = objectName;
    }

    private void BuildTransportSurfaces(TransportRoute[] routes, string prefix,
        Transform root, float width, bool collider)
    {
        if (routes == null) return;
        foreach (TransportRoute route in routes)
        {
            if (route == null || route.points == null || route.points.Length < 2) continue;
            List<Vector3> path = new List<Vector3>();
            foreach (Transform point in route.points) if (point) path.Add(point.position);
            if (path.Count >= 2)
                CreateStrip(prefix + " — " + route.name, path, width,
                    route.surfaceMaterial ? route.surfaceMaterial : defaultRoadMaterial,
                    root, collider, 0.02f);
        }
    }

    private void SpawnRoutes(TransportRoute[] routes, Transform root, string prefix)
    {
        if (routes == null) return;
        foreach (TransportRoute route in routes)
        {
            if (route == null || !route.vehiclePrefab || route.points == null ||
                route.points.Length < 2 || !route.points[0]) continue;
            GameObject vehicle = Instantiate(route.vehiclePrefab, route.points[0].position,
                route.points[0].rotation, root);
            LXWaypointMover mover = vehicle.GetComponent<LXWaypointMover>();
            if (!mover) mover = vehicle.AddComponent<LXWaypointMover>();
            mover.Configure(route.points, route.speed, route.loop);
            vehicle.name = prefix + " — " + route.name;
        }
    }

    private void CreateDashedCentreLine(string name, List<Vector3> path, Transform root)
    {
        if (!markingMaterial || path.Count < 2) return;
        float accumulated = 0f;
        for (int i = 0; i < path.Count - 1; i++)
        {
            Vector3 a = path[i], b = path[i + 1];
            Vector3 direction = b - a;
            float length = direction.magnitude;
            if (length < 0.1f) continue;
            direction.Normalize();
            for (float d = 0f; d < length; d += 10f)
            {
                float start = d;
                float end = Mathf.Min(d + 4f, length);
                if ((Mathf.FloorToInt((accumulated + d) / 10f) % 2) == 0)
                    CreateStrip(name + " Lane Marking",
                        new List<Vector3> { a + direction * start + Vector3.up * 0.055f,
                                            a + direction * end + Vector3.up * 0.055f },
                        0.14f, markingMaterial, root, false, 0f);
            }
            accumulated += length;
        }
    }

    private static void CreateOffsetStrip(string name, List<Vector3> path, float offset,
        float width, Material material, Transform root, bool collider, float height)
    {
        List<Vector3> left = new List<Vector3>();
        for (int i = 0; i < path.Count; i++)
        {
            Vector3 tangent = i == 0 ? path[1] - path[0] :
                (i == path.Count - 1 ? path[i] - path[i - 1] : path[i + 1] - path[i - 1]);
            Vector3 side = Vector3.Cross(Vector3.up, tangent.normalized).normalized;
            left.Add(path[i] + side * offset);
        }
        CreateStrip(name, left, width, material, root, collider, height);
    }

    private static void CreateIntersection(string name, Vector3 centre, float size,
        Material material, Transform root)
    {
        GameObject pad = GameObject.CreatePrimitive(PrimitiveType.Cube);
        pad.name = name;
        pad.transform.SetParent(root, true);
        pad.transform.position = centre + Vector3.up * 0.015f;
        pad.transform.localScale = new Vector3(size, 0.12f, size);
        Renderer renderer = pad.GetComponent<Renderer>();
        if (material) renderer.sharedMaterial = material;
    }

    private static void CreateStrip(string name, List<Vector3> points, float width,
        Material material, Transform root, bool collider, float height)
    {
        if (points == null || points.Count < 2 || width <= 0f) return;
        Vector3[] vertices = new Vector3[points.Count * 2];
        for (int i = 0; i < points.Count; i++)
        {
            Vector3 tangent = i == 0 ? points[1] - points[0] :
                (i == points.Count - 1 ? points[i] - points[i - 1] :
                points[i + 1] - points[i - 1]);
            if (tangent.sqrMagnitude < 0.0001f) tangent = Vector3.forward;
            Vector3 side = Vector3.Cross(Vector3.up, tangent.normalized).normalized;
            vertices[i * 2] = points[i] - side * width * 0.5f + Vector3.up * height;
            vertices[i * 2 + 1] = points[i] + side * width * 0.5f + Vector3.up * height;
        }
        int[] triangles = new int[(points.Count - 1) * 6];
        for (int i = 0; i < points.Count - 1; i++)
        {
            int v = i * 2, t = i * 6;
            triangles[t] = v; triangles[t + 1] = v + 2; triangles[t + 2] = v + 1;
            triangles[t + 3] = v + 1; triangles[t + 4] = v + 2; triangles[t + 5] = v + 3;
        }
        Mesh mesh = new Mesh { name = name + " Mesh" };
        mesh.vertices = vertices; mesh.triangles = triangles;
        mesh.RecalculateNormals(); mesh.RecalculateBounds();
        GameObject surface = new GameObject(name);
        surface.transform.SetParent(root, true);
        surface.AddComponent<MeshFilter>().sharedMesh = mesh;
        Renderer renderer = surface.AddComponent<MeshRenderer>();
        if (material) renderer.sharedMaterial = material;
        if (collider) surface.AddComponent<MeshCollider>().sharedMesh = mesh;
    }

    private static Vector3 ClosestPointOnSegment(Vector3 p, Vector3 a, Vector3 b)
    {
        Vector3 ab = b - a;
        float t = ab.sqrMagnitude < 0.0001f ? 0f : Mathf.Clamp01(Vector3.Dot(p - a, ab) / ab.sqrMagnitude);
        return a + ab * t;
    }

    private void ClearGenerated()
    {
        if (!generatedRoot) return;
        for (int i = generatedRoot.childCount - 1; i >= 0; i--)
        {
            GameObject child = generatedRoot.GetChild(i).gameObject;
            if (Application.isPlaying) Destroy(child); else DestroyImmediate(child);
        }
    }
}
