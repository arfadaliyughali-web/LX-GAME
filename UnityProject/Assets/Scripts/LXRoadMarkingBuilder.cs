using UnityEngine;

/// <summary>
/// Generates simple flat road paint meshes (zebra crossing, stop bar and lane dashes).
/// Place the object slightly above the road surface and rotate it to align with the road.
/// Assign a road-paint material; generated mesh has no collider.
/// </summary>
[DisallowMultipleComponent]
[RequireComponent(typeof(MeshFilter), typeof(MeshRenderer))]
public sealed class LXRoadMarkingBuilder : MonoBehaviour
{
    public enum MarkingType { ZebraCrossing, StopBar, DashedLaneLine }

    [SerializeField] MarkingType markingType = MarkingType.ZebraCrossing;
    [SerializeField, Min(1f)] float roadWidth = 8f;
    [SerializeField, Min(0.05f)] float stripeWidth = 0.45f;
    [SerializeField, Min(0.05f)] float stripeGap = 0.35f;
    [SerializeField, Min(1)] int stripeCount = 9;
    [SerializeField, Min(0.1f)] float markingLength = 3f;
    [SerializeField] Material roadPaintMaterial;

    void Awake() => Build();

#if UNITY_EDITOR
    void OnValidate()
    {
        if (!Application.isPlaying) Build();
    }
#endif

    [ContextMenu("Rebuild Road Markings")]
    public void Build()
    {
        Mesh mesh = new Mesh { name = "LX Procedural Road Markings" };
        var vertices = new System.Collections.Generic.List<Vector3>();
        var triangles = new System.Collections.Generic.List<int>();

        if (markingType == MarkingType.ZebraCrossing)
        {
            float total = stripeCount * stripeWidth + Mathf.Max(0, stripeCount - 1) * stripeGap;
            float start = -total * 0.5f;
            for (int i = 0; i < stripeCount; i++)
            {
                float x = start + i * (stripeWidth + stripeGap);
                AddQuad(vertices, triangles, x, -roadWidth * 0.5f, stripeWidth, roadWidth);
            }
        }
        else if (markingType == MarkingType.StopBar)
        {
            AddQuad(vertices, triangles, -stripeWidth * 0.5f, -roadWidth * 0.5f, stripeWidth, roadWidth);
        }
        else
        {
            float dashLength = markingLength;
            float gap = markingLength * 0.75f;
            int count = Mathf.Max(1, Mathf.FloorToInt(roadWidth / (dashLength + gap)));
            float start = -roadWidth * 0.5f;
            for (int i = 0; i < count; i++)
                AddQuad(vertices, triangles, start + i * (dashLength + gap), -stripeWidth * 0.5f, dashLength, stripeWidth);
        }

        mesh.SetVertices(vertices);
        mesh.SetTriangles(triangles, 0);
        mesh.RecalculateNormals();
        mesh.RecalculateBounds();

        MeshFilter filter = GetComponent<MeshFilter>();
        if (filter.sharedMesh) Destroy(filter.sharedMesh);
        filter.sharedMesh = mesh;

        MeshRenderer renderer = GetComponent<MeshRenderer>();
        if (roadPaintMaterial) renderer.sharedMaterial = roadPaintMaterial;
        renderer.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
        renderer.receiveShadows = false;
    }

    static void AddQuad(System.Collections.Generic.List<Vector3> vertices,
        System.Collections.Generic.List<int> triangles, float x, float z, float width, float depth)
    {
        int index = vertices.Count;
        const float y = 0f;
        vertices.Add(new Vector3(x, y, z));
        vertices.Add(new Vector3(x + width, y, z));
        vertices.Add(new Vector3(x + width, y, z + depth));
        vertices.Add(new Vector3(x, y, z + depth));
        triangles.Add(index); triangles.Add(index + 2); triangles.Add(index + 1);
        triangles.Add(index); triangles.Add(index + 3); triangles.Add(index + 2);
    }
}
