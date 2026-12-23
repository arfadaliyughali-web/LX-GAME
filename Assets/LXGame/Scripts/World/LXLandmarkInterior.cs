using UnityEngine;

/// <summary>
/// Prototype enterable landmark interior. Add to a landmark's main building object.
/// Press E near the building to enter; press E near the exit marker to leave.
/// Interior geometry is placeholder blockout art for later replacement.
/// </summary>
public class LXLandmarkInterior : MonoBehaviour
{
    [SerializeField] private string landmarkName = "LX Mall";
    [SerializeField] private float interactionDistance = 4f;
    [SerializeField] private Vector3 interiorOffset = new Vector3(0f, -500f, 0f);

    private CharacterController player;
    private GameObject interiorRoot;
    private Vector3 outsidePosition;
    private bool inside;
    private string prompt = "";

    public void Configure(string displayName, Vector3 offset)
    {
        landmarkName = displayName;
        interiorOffset = offset;
    }

    private void Start()
    {
        player = FindObjectOfType<CharacterController>();
        BuildInterior();
        if (interiorRoot != null) interiorRoot.SetActive(false);
    }

    private void Update()
    {
        if (player == null) player = FindObjectOfType<CharacterController>();
        if (player == null) return;

        Vector3 target = inside ? interiorRoot.transform.position : transform.position;
        prompt = Vector3.Distance(player.transform.position, target) <= interactionDistance
            ? (inside ? "Press E to exit " + landmarkName : "Press E to enter " + landmarkName)
            : "";

        bool interactPressed = Application.isMobilePlatform
            ? LXMobileControls.InteractPressed
            : Input.GetKeyDown(KeyCode.E);
        if (prompt.Length > 0 && interactPressed)
        {
            if (inside) ExitBuilding();
            else EnterBuilding();
        }
    }

    private void EnterBuilding()
    {
        if (player == null || interiorRoot == null) return;
        outsidePosition = player.transform.position;
        player.enabled = false;
        player.transform.position = interiorRoot.transform.position + new Vector3(0f, 1.1f, -7f);
        player.enabled = true;
        interiorRoot.SetActive(true);
        inside = true;
    }

    private void ExitBuilding()
    {
        if (player == null) return;
        player.enabled = false;
        player.transform.position = outsidePosition;
        player.enabled = true;
        inside = false;
        interiorRoot.SetActive(false);
    }

    private void BuildInterior()
    {
        interiorRoot = new GameObject(landmarkName + " Interior");
        interiorRoot.transform.position = transform.position + interiorOffset;

        MakePart("Interior Floor", new Vector3(0f, 0f, 0f),
            new Vector3(18f, 0.4f, 16f), new Color(0.48f, 0.5f, 0.53f));
        MakePart("Back Wall", new Vector3(0f, 3f, 8f),
            new Vector3(18f, 6f, 0.35f), new Color(0.72f, 0.75f, 0.78f));
        MakePart("Left Wall", new Vector3(-9f, 3f, 0f),
            new Vector3(0.35f, 6f, 16f), new Color(0.72f, 0.75f, 0.78f));
        MakePart("Right Wall", new Vector3(9f, 3f, 0f),
            new Vector3(0.35f, 6f, 16f), new Color(0.72f, 0.75f, 0.78f));
        MakePart("Ceiling", new Vector3(0f, 6f, 0f),
            new Vector3(18f, 0.35f, 16f), new Color(0.2f, 0.23f, 0.28f));

        MakePart("Reception Desk", new Vector3(0f, 0.65f, 3.5f),
            new Vector3(5f, 1.3f, 1.1f), new Color(0.12f, 0.28f, 0.42f));
        MakePart("Service Counter Left", new Vector3(-5f, 0.6f, -1f),
            new Vector3(3f, 1.2f, 1f), new Color(0.22f, 0.38f, 0.52f));
        MakePart("Service Counter Right", new Vector3(5f, 0.6f, -1f),
            new Vector3(3f, 1.2f, 1f), new Color(0.22f, 0.38f, 0.52f));

        GameObject sign = new GameObject(landmarkName + " Interior Sign");
        sign.transform.SetParent(interiorRoot.transform, false);
        sign.transform.localPosition = new Vector3(0f, 4.2f, 7.7f);
        TextMesh label = sign.AddComponent<TextMesh>();
        label.text = landmarkName.ToUpperInvariant();
        label.anchor = TextAnchor.MiddleCenter;
        label.alignment = TextAlignment.Center;
        label.characterSize = 0.7f;
        label.fontSize = 64;
        label.color = Color.white;
    }

    private void MakePart(string partName, Vector3 localPosition, Vector3 scale, Color color)
    {
        GameObject part = GameObject.CreatePrimitive(PrimitiveType.Cube);
        part.name = partName;
        part.transform.SetParent(interiorRoot.transform, false);
        part.transform.localPosition = localPosition;
        part.transform.localScale = scale;
        Renderer renderer = part.GetComponent<Renderer>();
        if (renderer != null && Shader.Find("Standard") != null)
        {
            Material material = new Material(Shader.Find("Standard"));
            material.color = color;
            renderer.material = material;
        }
    }

    private void OnGUI()
    {
        if (string.IsNullOrEmpty(prompt)) return;
        GUI.Box(new Rect(Screen.width * 0.5f - 145f, Screen.height - 105f, 290f, 42f), prompt);
    }
}
