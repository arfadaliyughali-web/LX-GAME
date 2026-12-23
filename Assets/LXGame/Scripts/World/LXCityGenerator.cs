using System;
using UnityEngine;

/// <summary>
/// Builds an original prototype city for LX GAME, including named LXPHERE landmarks.
/// All geometry is placeholder art made from Unity primitives and can later be replaced
/// with original models, textures and interiors.
/// </summary>
public class LXCityGenerator : MonoBehaviour
{
    [SerializeField, Min(2)] private int blocksPerSide = 5;
    [SerializeField, Min(10f)] private float blockSize = 28f;
    [SerializeField, Min(4f)] private float roadWidth = 10f;
    [SerializeField] private int randomSeed = 2026;
    [SerializeField] private bool createLandmarks = true;
    [SerializeField] private bool createRoads = true;

    private Transform generatedRoot;
    private System.Random rng;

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

        if (createRoads) CreateRoadNetwork(cityExtent, spacing, centre);

        for (int x = 0; x < blocksPerSide; x++)
        for (int z = 0; z < blocksPerSide; z++)
        {
            Vector3 blockCentre = new Vector3(x * spacing - centre, 0f, z * spacing - centre);
            CreateCube("City Block", blockCentre + Vector3.down * 0.15f,
                new Vector3(blockSize, 0.3f, blockSize), new Color(0.32f, 0.34f, 0.36f));

            if (createLandmarks && IsLandmarkBlock(x, z))
            {
                BuildLandmark(x, z, blockCentre);
                continue;
            }

            int count = Range(2, 5);
            for (int b = 0; b < count; b++)
            {
                float w = Range(5f, 9f);
                float d = Range(5f, 9f);
                float h = Range(7f, 25f);
                float px = Range(-blockSize * 0.32f, blockSize * 0.32f);
                float pz = Range(-blockSize * 0.32f, blockSize * 0.32f);
                Color tint = Color.Lerp(new Color(0.48f, 0.53f, 0.59f),
                    new Color(0.76f, 0.68f, 0.54f), (float)rng.NextDouble());
                CreateCube("Building", blockCentre + new Vector3(px, h * 0.5f, pz),
                    new Vector3(w, h, d), tint);
            }
        }
    }

    private bool IsLandmarkBlock(int x, int z)
    {
        int mid = blocksPerSide / 2;
        return (x == mid && z == mid) ||
               (x == mid - 1 && z == mid) ||
               (x == mid && z == mid - 1) ||
               (x == blocksPerSide - 1 && z == mid) ||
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
        CreateCube("LX Mall - Main Structure", p + new Vector3(0, 5.5f, 0),
            new Vector3(23, 11, 21), new Color(0.68f, 0.73f, 0.77f));
        CreateCube("LX Mall - Glass Front", p + new Vector3(0, 5.2f, -10.7f),
            new Vector3(19, 8.5f, 0.25f), glass);
        for (int i = -2; i <= 2; i++)
            CreateCube("LX Mall - Entrance Column", p + new Vector3(i * 4.2f, 2.2f, -11f),
                new Vector3(0.55f, 4.4f, 0.65f), Color.white);
        AddSign("LX MALL", p + new Vector3(0, 10.2f, -11.2f), 2.2f);
        CreateCube("LX Mall - Roof", p + new Vector3(0, 11.2f, 0),
            new Vector3(24, 0.5f, 22), new Color(0.15f, 0.20f, 0.27f));
    }

    private void BuildLXPHEREHeadquarters(Vector3 p)
    {
        CreateCube("LXPHERE HQ - Tower", p + new Vector3(0, 16, 0),
            new Vector3(13, 32, 13), new Color(0.12f, 0.22f, 0.36f));
        for (int floor = 1; floor < 8; floor++)
            CreateCube("LXPHERE HQ - Glass Floor Band", p + new Vector3(0, floor * 4f, -6.65f),
                new Vector3(12.5f, 0.22f, 0.2f), new Color(0.15f, 0.65f, 0.95f));
        CreateCube("LXPHERE HQ - Lobby", p + new Vector3(0, 2.3f, -7.2f),
            new Vector3(10, 4.6f, 1.2f), new Color(0.2f, 0.55f, 0.7f));
        AddSign("LXPHERE", p + new Vector3(0, 5.2f, -8f), 2.1f);
        CreateCube("LXPHERE HQ - Rooftop Crown", p + new Vector3(0, 33f, 0),
            new Vector3(8, 2, 8), new Color(0.08f, 0.12f, 0.2f));
    }

    private void BuildLXHotel(Vector3 p)
    {
        CreateCube("LX Hotel - Building", p + new Vector3(0, 9, 0),
            new Vector3(17, 18, 16), new Color(0.66f, 0.57f, 0.46f));
        for (int floor = 1; floor <= 4; floor++)
        for (int side = -2; side <= 2; side++)
            CreateCube("LX Hotel - Window", p + new Vector3(side * 2.8f, floor * 3.2f, -8.1f),
                new Vector3(1.5f, 1.2f, 0.18f), new Color(0.16f, 0.43f, 0.61f));
        AddSign("LX HOTEL", p + new Vector3(0, 16.5f, -8.3f), 1.8f);
        CreateCube("LX Hotel - Canopy", p + new Vector3(0, 3.2f, -9.2f),
            new Vector3(9, 0.45f, 3), new Color(0.12f, 0.17f, 0.24f));
    }

    private void BuildLXHospital(Vector3 p)
    {
        CreateCube("LX Hospital - Main Wing", p + new Vector3(0, 6, 0),
            new Vector3(22, 12, 18), new Color(0.82f, 0.85f, 0.86f));
        CreateCube("LX Hospital - Entrance", p + new Vector3(0, 3, -9.5f),
            new Vector3(8, 6, 1.5f), new Color(0.2f, 0.58f, 0.72f));
        CreateCube("LX Hospital - Red Cross Horizontal", p + new Vector3(0, 9, -10.35f),
            new Vector3(4, 0.8f, 0.2f), new Color(0.85f, 0.12f, 0.12f));
        CreateCube("LX Hospital - Red Cross Vertical", p + new Vector3(0, 9, -10.36f),
            new Vector3(0.8f, 3.5f, 0.2f), new Color(0.85f, 0.12f, 0.12f));
        AddSign("LX HOSPITAL", p + new Vector3(0, 11.5f, -10.5f), 1.5f);
    }

    private void BuildLXStadium(Vector3 p)
    {
        CreateCube("LX Stadium - Outer Stand", p + new Vector3(0, 4, 0),
            new Vector3(23, 8, 22), new Color(0.24f, 0.32f, 0.39f));
        CreateCube("LX Stadium - Playing Field", p + new Vector3(0, 8.1f, 0),
            new Vector3(14, 0.25f, 13), new Color(0.12f, 0.42f, 0.2f));
        CreateCube("LX Stadium - Roof", p + new Vector3(0, 8.7f, 0),
            new Vector3(24, 0.5f, 23), new Color(0.12f, 0.17f, 0.23f));
        AddSign("LX STADIUM", p + new Vector3(0, 7, -11.5f), 1.5f);
    }

    private void CreateRoadNetwork(float extent, float spacing, float centre)
    {
        float roadLength = extent + roadWidth * 2f;
        for (int i = 0; i < blocksPerSide - 1; i++)
        {
            float lane = i * spacing - centre + spacing * 0.5f;
            CreateCube("Road - East West", new Vector3(0, -0.02f, lane),
                new Vector3(roadLength, 0.12f, roadWidth), new Color(0.10f, 0.11f, 0.13f));
            CreateCube("Road - North South", new Vector3(lane, -0.01f, 0),
                new Vector3(roadWidth, 0.13f, roadLength), new Color(0.10f, 0.11f, 0.13f));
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
        Renderer renderer = cube.GetComponent<Renderer>();
        if (renderer != null)
        {
            Shader shader = Shader.Find("Standard");
            if (shader != null)
            {
                Material material = new Material(shader);
                material.color = color;
                renderer.material = material;
            }
        }
    }

    private int Range(int minInclusive, int maxExclusive) =>
        rng.Next(minInclusive, maxExclusive);

    private float Range(float minInclusive, float maxInclusive) =>
        minInclusive + (float)rng.NextDouble() * (maxInclusive - minInclusive);
}