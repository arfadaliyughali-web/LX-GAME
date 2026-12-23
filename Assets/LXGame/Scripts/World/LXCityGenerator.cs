using UnityEngine;

/// <summary>
/// Creates a lightweight placeholder city from primitive meshes.
/// Replace these blocks with original art assets as the project grows.
/// </summary>
public class LXCityGenerator : MonoBehaviour
{
    [SerializeField, Min(2)] private int blocksPerSide = 5;
    [SerializeField, Min(10f)] private float blockSize = 28f;
    [SerializeField, Min(4f)] private float roadWidth = 10f;
    [SerializeField] private int randomSeed = 2026;

    private void Start() => Generate();

    [ContextMenu("Generate City")]
    public void Generate()
    {
        for (int i = transform.childCount - 1; i >= 0; i--)
            DestroyImmediate(transform.GetChild(i).gameObject);

        Random.InitState(randomSeed);
        float spacing = blockSize + roadWidth;
        float centre = (blocksPerSide - 1) * spacing * 0.5f;

        for (int x = 0; x < blocksPerSide; x++)
        for (int z = 0; z < blocksPerSide; z++)
        {
            Vector3 basePos = new Vector3(x * spacing - centre, 0f, z * spacing - centre);
            CreateCube("City Block", basePos + new Vector3(0f, -0.15f, 0f),
                new Vector3(blockSize, 0.3f, blockSize), new Color(0.28f, 0.30f, 0.32f));

            int buildings = Random.Range(2, 5);
            for (int b = 0; b < buildings; b++)
            {
                float w = Random.Range(5f, 10f);
                float d = Random.Range(5f, 10f);
                float h = Random.Range(7f, 30f);
                float px = Random.Range(-blockSize * 0.34f, blockSize * 0.34f);
                float pz = Random.Range(-blockSize * 0.34f, blockSize * 0.34f);
                CreateCube("Building", basePos + new Vector3(px, h * 0.5f, pz),
                    new Vector3(w, h, d), Color.Lerp(new Color(0.55f, 0.58f, 0.62f),
                    new Color(0.78f, 0.68f, 0.52f), Random.value));
            }
        }
    }

    private void CreateCube(string objectName, Vector3 position, Vector3 scale, Color color)
    {
        GameObject cube = GameObject.CreatePrimitive(PrimitiveType.Cube);
        cube.name = objectName;
        cube.transform.SetParent(transform);
        cube.transform.position = position;
        cube.transform.localScale = scale;
        Renderer renderer = cube.GetComponent<Renderer>();
        renderer.material = new Material(Shader.Find("Standard"));
        renderer.material.color = color;
    }
}
