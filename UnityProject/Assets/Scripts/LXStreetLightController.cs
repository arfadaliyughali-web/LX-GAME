using UnityEngine;

/// <summary>
/// Turns street and building exterior lights on at dusk and off at dawn.
/// Assign the actual light fixtures placed in the scene. Keep the number and
/// range of realtime lights modest on mobile; bake static lighting where possible.
/// </summary>
[DisallowMultipleComponent]
public sealed class LXStreetLightController : MonoBehaviour
{
    [SerializeField] LXWorldAtmosphere atmosphere;
    [SerializeField] Light[] streetLights;
    [SerializeField] Renderer[] emissiveFixtures;
    [SerializeField] string emissionColorProperty = "_EmissionColor";
    [SerializeField] Color emissionColor = new Color(1f, 0.72f, 0.38f);
    [SerializeField, Range(0f, 1f)] float turnOnBelowDaylight = 0.30f;
    [SerializeField, Min(0.01f)] float refreshSeconds = 1f;

    float timer;
    bool currentState;

    void Awake()
    {
        if (!atmosphere) atmosphere = FindObjectOfType<LXWorldAtmosphere>();
        Apply(false);
    }

    void Update()
    {
        timer -= Time.deltaTime;
        if (timer > 0f) return;
        timer = refreshSeconds;
        bool shouldBeOn = atmosphere && atmosphere.DaylightFactor < turnOnBelowDaylight;
        if (shouldBeOn != currentState) Apply(shouldBeOn);
    }

    void Apply(bool turnOn)
    {
        currentState = turnOn;
        if (streetLights != null)
            foreach (Light lamp in streetLights)
                if (lamp) lamp.enabled = turnOn;

        if (emissiveFixtures == null) return;
        foreach (Renderer fixture in emissiveFixtures)
        {
            if (!fixture) continue;
            foreach (Material material in fixture.materials)
            {
                if (!material || !material.HasProperty(emissionColorProperty)) continue;
                if (turnOn)
                {
                    material.EnableKeyword("_EMISSION");
                    material.SetColor(emissionColorProperty, emissionColor);
                }
                else
                {
                    material.SetColor(emissionColorProperty, Color.black);
                    material.DisableKeyword("_EMISSION");
                }
            }
        }
    }
}
