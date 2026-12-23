using UnityEngine;

/// <summary>
/// Creates the first playable LX City test scene at runtime.
/// Keep this lightweight bootstrap until the authored player, vehicle and city prefabs exist.
/// </summary>
public class LXPrototypeBootstrap : MonoBehaviour
{
    [SerializeField] private bool buildCityOnStart = true;
    [SerializeField] private bool createPlayerAndCamera = true;

    private void Start()
    {
        if (buildCityOnStart)
        {
            GameObject city = new GameObject("LX Prototype City");
            city.AddComponent<LXCityGenerator>();
        }

        if (createPlayerAndCamera)
        {
            GameObject player = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            player.name = "LX Player";
            player.transform.position = new Vector3(-19f, 1.2f, -19f);
            player.AddComponent<CharacterController>();

            // Create the camera before player systems so their Awake methods can find Camera.main.
            GameObject cameraObject = new GameObject("Main Camera");
            cameraObject.tag = "MainCamera";
            cameraObject.transform.position = player.transform.position + new Vector3(0f, 3f, -6f);
            Camera camera = cameraObject.AddComponent<Camera>();
            camera.fieldOfView = 65f;
            cameraObject.AddComponent<AudioListener>();
            LXThirdPersonCamera follow = cameraObject.AddComponent<LXThirdPersonCamera>();
            follow.Target = player.transform;

            player.AddComponent<LXPlayerController>();
            player.AddComponent<LXVehicleInteraction>();

            // A placeholder vehicle is parked beside the starting road for the first driving test.
            GameObject testVehicle = GameObject.CreatePrimitive(PrimitiveType.Cube);
            testVehicle.name = "LX Test Vehicle";
            testVehicle.transform.position = new Vector3(-14f, 0.8f, -19f);
            testVehicle.transform.localScale = new Vector3(1.9f, 1.1f, 3.8f);
            Rigidbody vehicleBody = testVehicle.AddComponent<Rigidbody>();
            vehicleBody.mass = 1100f;
            testVehicle.AddComponent<LXVehicleController>();
        }

        if (FindObjectOfType<Light>() == null)
        {
            GameObject sun = new GameObject("LX Sun");
            Light light = sun.AddComponent<Light>();
            light.type = LightType.Directional;
            light.intensity = 1.1f;
            sun.transform.rotation = Quaternion.Euler(50f, -30f, 0f);
        }
    }
}