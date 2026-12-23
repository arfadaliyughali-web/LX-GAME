using UnityEngine;

/// <summary>
/// Add to an empty GameObject in a new scene to create a quick test area.
/// For production, replace generated primitives with authored prefabs.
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
            player.transform.position = new Vector3(0f, 1.2f, 0f);
            player.AddComponent<CharacterController>();
            player.AddComponent<LXPlayerController>();

            GameObject cameraObject = new GameObject("Main Camera");
            cameraObject.tag = "MainCamera";
            Camera camera = cameraObject.AddComponent<Camera>();
            camera.fieldOfView = 65f;
            cameraObject.AddComponent<AudioListener>();
            LXThirdPersonCamera follow = cameraObject.AddComponent<LXThirdPersonCamera>();
            follow.Target = player.transform;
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
