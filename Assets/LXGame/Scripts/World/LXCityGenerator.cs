using System;
using UnityEngine;

/// <summary>
/// Generates the first LX City playable greybox: a road grid, marked junctions,
/// sidewalks, street furniture, neighbourhood buildings and signature LXPHERE sites.
/// All geometry is original procedural placeholder art intended for later replacement.
/// </summary>
public class LXCityGenerator : MonoBehaviour
{
    [Header("City layout")]
    [SerializeField, Min(2)] private int blocksPerSide = 5;
    [SerializeField, Min(10f)] private float blockSize = 28f;
    [SerializeField, Min(4f)] private float roadWidth = 10f;
    [SerializeField] private int randomSeed = 2026;
    [Header("Generation")]
    [SerializeField] private bool createLandmarks = true;
    [SerializeField] private bool createRoads = true;
    [SerializeField] private bool createStreetFurniture = true;

    private Transform generatedRoot;
    private System.Random rng;
    private static readonly Color RoadColor = new Color(0.105f, 0.12f, 0.14f);
    private static readonly Color MarkingColor = new Color(0.88f, 0.86f, 0.68f);

    private void Start() => Generate();

    [ContextMenu("Generate LX City")]
    public void Generate()
    {
        if (generatedRoot != null)
        {
            if (Application.isPlaying) Destroy(generatedRoot.gameObject);
            else DestroyImmediate(generatedRoot.gameObject);
        }

        GameObject root = new GameObject("Generated LX City");
        root.transform.SetParent(transform, false);
        generatedRoot = root.transform;
        root.AddComponent<LXLandmarkInteriorBinder>();
        rng = new System.Random(randomSeed);

        float spacing = blockSize + roadWidth;
        float centre = (blocksPerSide - 1) * spacing * 0.5f;
        float cityExtent = (blocksPerSide - 1) * spacing + blockSize;

        CreateCube("LX City - Base", new Vector3(0f, -0.42f, 0f),
            new Vector3(cityExtent + roadWidth * 2f, 0.5f, cityExtent + roadWidth * 2f),
            new Color(0.22f, 0.31f, 0.23f));

        if (createRoads) CreateRoadNetwork(cityExtent, spacing, centre);

        for (int x = 0; x < blocksPerSide; x++)
        for (int z = 0; z < blocksPerSide; z++)
        {
            Vector3 blockCentre = new Vector3(x * spacing - centre, 0f, z * spacing - centre);
            CreateCube("City Block", blockCentre + Vector3.down * 0.15f,
                new Vector3(blockSize, 0.3f, blockSize), new Color(0.39f, 0.41f, 0.39f));
            CreateSidewalks(blockCentre);
            if (createLandmarks && IsLandmarkBlock(x, z))
            {
                BuildLandmark(x, z, blockCentre);
            }
            else
            {
                BuildNeighbourhood(blockCentre);
            }
            if (createStreetFurniture) AddStreetFurniture(blockCentre);
        }
    }

    private void BuildNeighbourhood(Vector3 centre)
    {
        // Fixed, separated plots replace random placement: buildings cannot overlap
        // one another, sidewalks, or the road reserve at the edge of the block.
        float[] plotOffsets = { -6.4f, 6.4f };
        foreach (float px in plotOffsets)
        foreach (float pz in plotOffsets)
        {
            float w = Range(5.4f, 6.4f);
            float d = Range(5.4f, 6.4f);
            float h = Range(7f, 23f);
            Color tint = Color.Lerp(new Color(0.48f, 0.55f, 0.61f),
                new Color(0.76f, 0.68f, 0.54f), (float)rng.NextDouble());
            Vector3 position = centre + new Vector3(px, h * 0.5f + 0.05f, pz);
            CreateCube("LX City - Residential Building", position, new Vector3(w, h, d), tint);
            CreateCube("Building Roof Trim", position + Vector3.up * (h * 0.5f + 0.12f),
                new Vector3(w + 0.25f, 0.24f, d + 0.25f), new Color(0.23f, 0.28f, 0.33f));
            AddWindowRows(position, w, h, d);
            CreatePlotDriveway(centre, new Vector3(px, 0f, pz), w, d);
        }
    }

    private void CreatePlotDriveway(Vector3 blockCentre, Vector3 plotOffset, float width, float depth)
    {
        float halfBlock = blockSize * 0.5f;
        float xGap = halfBlock - Mathf.Abs(plotOffset.x) - width * 0.5f;
        float zGap = halfBlock - Mathf.Abs(plotOffset.z) - depth * 0.5f;
        bool useXSide = xGap <= zGap;
        float gap = Mathf.Max(0.5f, useXSide ? xGap : zGap);
        float sign = useXSide ? Mathf.Sign(plotOffset.x) : Mathf.Sign(plotOffset.z);
        Vector3 local = plotOffset;
        Vector3 position;
        Vector3 scale;

        if (useXSide)
        {
            local.x += sign * (width * 0.5f + gap * 0.5f);
            position = blockCentre + local + Vector3.up * 0.045f;
            scale = new Vector3(gap + 0.15f, 0.08f, 3.1f);
        }
        else
        {
            local.z += sign * (depth * 0.5f + gap * 0.5f);
            position = blockCentre + local + Vector3.up * 0.045f;
            scale = new Vector3(3.1f, 0.08f, gap + 0.15f);
        }

        CreateCube("Residential Plot - Road Access Driveway", position,
            scale, new Color(0.48f, 0.49f, 0.48f));
    }

    private void AddWindowRows(Vector3 p, float width, float height, float depth)
    {
        int floors = Mathf.Clamp(Mathf.FloorToInt(height / 3.2f), 1, 5);
        int across = Mathf.Clamp(Mathf.FloorToInt(width / 2.5f), 2, 3);
        for (int floor = 0; floor < floors; floor++)
        for (int i = 0; i < across; i++)
        {
            float x = -width * 0.32f + i * (width * 0.64f / Mathf.Max(1, across - 1));
            Vector3 window = p + new Vector3(x, -height * 0.5f + 2f + floor * 3.1f, -depth * 0.5f - 0.025f);
            CreateCube("Building Window", window, new Vector3(0.85f, 1.15f, 0.08f),
                new Color(0.12f, 0.42f, 0.59f));
        }
    }

    private void CreateSidewalks(Vector3 p)
    {
        float edge = blockSize * 0.5f - 0.85f;
        Color concrete = new Color(0.62f, 0.64f, 0.63f);
        CreateCube("Sidewalk", p + new Vector3(0f, 0.08f, -edge),
            new Vector3(blockSize, 0.22f, 1.5f), concrete);
        CreateCube("Sidewalk", p + new Vector3(0f, 0.08f, edge),
            new Vector3(blockSize, 0.22f, 1.5f), concrete);
        CreateCube("Sidewalk", p + new Vector3(-edge, 0.08f, 0f),
            new Vector3(1.5f, 0.22f, blockSize), concrete);
        CreateCube("Sidewalk", p + new Vector3(edge, 0.08f, 0f),
            new Vector3(1.5f, 0.22f, blockSize), concrete);
    }

    private void AddStreetFurniture(Vector3 p)
    {
        float c = blockSize * 0.5f - 2.1f;
        AddStreetLamp(p + new Vector3(-c, 0f, -c));
        AddStreetLamp(p + new Vector3(c, 0f, c));
        // Keep trees on designated public space, never randomly inside building plots.
    }

    private void AddStreetLamp(Vector3 p)
    {
        CreateCube("Street Lamp - Pole", p + new Vector3(0f, 2.7f, 0f),
            new Vector3(0.18f, 5.4f, 0.18f), new Color(0.16f, 0.19f, 0.22f));
        CreateCube("Street Lamp - Arm", p + new Vector3(0.65f, 5.15f, 0f),
            new Vector3(1.35f, 0.16f, 0.16f), new Color(0.16f, 0.19f, 0.22f));
        CreateCube("Street Lamp - Light", p + new Vector3(1.2f, 5.02f, 0f),
            new Vector3(0.65f, 0.18f, 0.5f), new Color(0.95f, 0.84f, 0.53f));
    }

    private void AddTree(Vector3 p)
    {
        CreateCube("Tree Trunk", p + new Vector3(0f, 1.1f, 0f),
            new Vector3(0.55f, 2.2f, 0.55f), new Color(0.32f, 0.2f, 0.12f));
        GameObject crown = GameObject.CreatePrimitive(PrimitiveType.Sphere);
        crown.name = "LX City - Tree Crown";
        crown.transform.SetParent(generatedRoot, true);
        crown.transform.position = p + new Vector3(0f, 3.2f, 0f);
        crown.transform.localScale = new Vector3(3.1f, 3.3f, 3.1f);
        SetColor(crown, new Color(0.16f, 0.39f, 0.2f));
    }

    private bool IsLandmarkBlock(int x, int z)
    {
        int mid = blocksPerSide / 2;
        return (x == mid && z == mid) || (x == mid - 1 && z == mid) ||
               (x == mid && z == mid - 1) || (x == blocksPerSide - 1 && z == mid) ||
               (x == 0 && z == mid);
    }

    private void BuildLandmark(int x, int z, Vector3 p)
    {
        int mid = blocksPerSide / 2;
        if (x == mid && z == mid) BuildLXPHEREHeadquarters(p);
        else if (x == mid - 1 && z == mid) BuildLX_Mall(p);
        else if (x == mid && z == mid - 1) BuildLXHotel(p);
        else if (x == blocksPerSide - 1 && z == mid) BuildLXHospital(p);
        else BuildLXStadium(p);
    }

    private void BuildLX_Mall(Vector3 p)
    {
        Color glass = new Color(0.18f, 0.48f, 0.65f);
        CreateCube("LX Mall - Main Structure", p + new Vector3(0, 5.5f, 0), new Vector3(23, 11, 21), new Color(0.68f, 0.73f, 0.77f));
        CreateCube("LX Mall - Glass Front", p + new Vector3(0, 5.2f, -10.7f), new Vector3(19, 8.5f, 0.25f), glass);
        for (int i = -2; i <= 2; i++)
            CreateCube("LX Mall - Entrance Column", p + new Vector3(i * 4.2f, 2.2f, -11f), new Vector3(0.55f, 4.4f, 0.65f), Color.white);
        AddSign("LX MALL", p + new Vector3(0, 10.2f, -11.2f), 2.2f);
        CreateCube("LX Mall - Roof", p + new Vector3(0, 11.2f, 0), new Vector3(24, 0.5f, 22), new Color(0.15f, 0.20f, 0.27f));
        CreateCube("LX Mall - Entrance Plaza", p + new Vector3(0, 0.12f, -12.2f), new Vector3(16f, 0.22f, 3f), new Color(0.72f, 0.73f, 0.7f));
    }

    private void BuildLXPHEREHeadquarters(Vector3 p)
    {
        CreateCube("LXPHERE HQ - Tower", p + new Vector3(0, 16, 0), new Vector3(13, 32, 13), new Color(0.12f, 0.22f, 0.36f));
        for (int floor = 1; floor < 8; floor++)
            CreateCube("LXPHERE HQ - Glass Floor Band", p + new Vector3(0, floor * 4f, -6.65f), new Vector3(12.5f, 0.22f, 0.2f), new Color(0.15f, 0.65f, 0.95f));
        CreateCube("LXPHERE HQ - Lobby", p + new Vector3(0, 2.3f, -7.2f), new Vector3(10, 4.6f, 1.2f), new Color(0.2f, 0.55f, 0.7f));
        AddSign("LXPHERE", p + new Vector3(0, 5.2f, -8f), 2.1f);
        CreateCube("LXPHERE HQ - Rooftop Crown", p + new Vector3(0, 33f, 0), new Vector3(8, 2, 8), new Color(0.08f, 0.12f, 0.2f));
        CreateCube("LXPHERE HQ - Entrance Canopy", p + new Vector3(0, 4.7f, -9f), new Vector3(11f, 0.45f, 4f), new Color(0.08f, 0.16f, 0.27f));
    }

    private void BuildLXHotel(Vector3 p)
    {
        CreateCube("LX Hotel - Building", p + new Vector3(0, 9, 0), new Vector3(17, 18, 16), new Color(0.66f, 0.57f, 0.46f));
        for (int floor = 1; floor <= 4; floor++)
        for (int side = -2; side <= 2; side++)
            CreateCube("LX Hotel - Window", p + new Vector3(side * 2.8f, floor * 3.2f, -8.1f), new Vector3(1.5f, 1.2f, 0.18f), new Color(0.16f, 0.43f, 0.61f));
        AddSign("LX HOTEL", p + new Vector3(0, 16.5f, -8.3f), 1.8f);
        CreateCube("LX Hotel - Canopy", p + new Vector3(0, 3.2f, -9.2f), new Vector3(9, 0.45f, 3), new Color(0.12f, 0.17f, 0.24f));
    }

    private void BuildLXHospital(Vector3 p)
    {
        CreateCube("LX Hospital - Main Wing", p + new Vector3(0, 6, 0), new Vector3(22, 12, 18), new Color(0.82f, 0.85f, 0.86f));
        CreateCube("LX Hospital - Entrance", p + new Vector3(0, 3, -9.5f), new Vector3(8, 6, 1.5f), new Color(0.2f, 0.58f, 0.72f));
        CreateCube("LX Hospital - Red Cross Horizontal", p + new Vector3(0, 9, -10.35f), new Vector3(4, 0.8f, 0.2f), new Color(0.85f, 0.12f, 0.12f));
        CreateCube("LX Hospital - Red Cross Vertical", p + new Vector3(0, 9, -10.36f), new Vector3(0.8f, 3.5f, 0.2f), new Color(0.85f, 0.12f, 0.12f));
        AddSign("LX HOSPITAL", p + new Vector3(0, 11.5f, -10.5f), 1.5f);
    }

    private void BuildLXStadium(Vector3 p)
    {
        CreateCube("LX Stadium - Outer Stand", p + new Vector3(0, 4, 0), new Vector3(23, 8, 22), new Color(0.24f, 0.32f, 0.39f));
        CreateCube("LX Stadium - Playing Field", p + new Vector3(0, 8.1f, 0), new Vector3(14, 0.25f, 13), new Color(0.12f, 0.42f, 0.2f));
        CreateCube("LX Stadium - Roof", p + new Vector3(0, 8.7f, 0), new Vector3(24, 0.5f, 23), new Color(0.12f, 0.17f, 0.23f));
        AddSign("LX STADIUM", p + new Vector3(0, 7, -11.5f), 1.5f);
    }

    private void CreateRoadNetwork(float extent, float spacing, float centre)
    {
        float roadLength = extent + roadWidth * 2f;
        for (int i = 0; i < blocksPerSide - 1; i++)
        {
            float lane = i * spacing - centre + spacing * 0.5f;
            CreateCube("Road - East West", new Vector3(0, -0.02f, lane), new Vector3(roadLength, 0.12f, roadWidth), RoadColor);
            CreateCube("Road - North South", new Vector3(lane, -0.01f, 0), new Vector3(roadWidth, 0.13f, roadLength), RoadColor);
            for (float d = -roadLength * 0.5f + 5f; d < roadLength * 0.5f; d += 11f)
            {
                CreateCube("Road - Dashed Centre Line", new Vector3(d, 0.055f, lane), new Vector3(4.5f, 0.035f, 0.16f), MarkingColor);
                CreateCube("Road - Dashed Centre Line", new Vector3(lane, 0.06f, d), new Vector3(0.16f, 0.035f, 4.5f), MarkingColor);
            }
            AddCrosswalk(new Vector3(0f, 0.07f, lane));
            AddCrosswalk(new Vector3(lane, 0.07f, 0f));
        }

        // A continuous perimeter distributor joins the ends of every grid road.
        // Each interior road meets this ring, so there are no dead-end road stubs.
        float outer = roadLength * 0.5f;
        CreateCube("Road - Perimeter North", new Vector3(0f, -0.02f, outer),
            new Vector3(roadLength, 0.12f, roadWidth), RoadColor);
        CreateCube("Road - Perimeter South", new Vector3(0f, -0.02f, -outer),
            new Vector3(roadLength, 0.12f, roadWidth), RoadColor);
        CreateCube("Road - Perimeter East", new Vector3(outer, -0.02f, 0f),
            new Vector3(roadWidth, 0.12f, roadLength), RoadColor);
        CreateCube("Road - Perimeter West", new Vector3(-outer, -0.02f, 0f),
            new Vector3(roadWidth, 0.12f, roadLength), RoadColor);
    }

    private void AddCrosswalk(Vector3 p)
    {
        for (int i = -3; i <= 3; i++)
        {
            CreateCube("Road - Crosswalk Mark", p + new Vector3(i * 1.15f, 0f, -4.15f),
                new Vector3(0.72f, 0.035f, 1.15f), Color.white);
            CreateCube("Road - Crosswalk Mark", p + new Vector3(-4.15f, 0f, i * 1.15f),
                new Vector3(1.15f, 0.035f, 0.72f), Color.white);
        }
    }

    private void AddSign(string label, Vector3 position, float characterSize)
    {
        GameObject sign = new GameObject(label + " Sign");
        sign.transform.SetParent(generatedRoot, true);
        sign.transform.position = position;
        TextMesh text = sign.AddComponent<TextMesh>();
        text.text = label;
        text.anchor = TextAnchor.MiddleCenter;
        text.alignment = TextAlignment.Center;
        text.characterSize = characterSize;
        text.fontSize = 64;
        text.color = Color.white;
        text.fontStyle = FontStyle.Bold;
    }

    private void CreateCube(string objectName, Vector3 position, Vector3 scale, Color color)
    {
        GameObject cube = GameObject.CreatePrimitive(PrimitiveType.Cube);
        cube.name = objectName;
        cube.transform.SetParent(generatedRoot, true);
        cube.transform.position = position;
        cube.transform.localScale = scale;
        SetColor(cube, color);
    }

    private void SetColor(GameObject target, Color color)
    {
        Renderer renderer = target.GetComponent<Renderer>();
        if (renderer == null) return;
        Shader shader = Shader.Find("Standard");
        if (shader == null) shader = Shader.Find("Universal Render Pipeline/Lit");
        if (shader != null)
        {
            Material material = new Material(shader);
            material.color = color;
            renderer.material = material;
        }
    }

    private int Range(int minInclusive, int maxExclusive) => rng.Next(minInclusive, maxExclusive);
    private float Range(float minInclusive, float maxInclusive) =>
        minInclusive + (float)rng.NextDouble() * (maxInclusive - minInclusive);
}