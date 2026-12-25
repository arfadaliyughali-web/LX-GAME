using UnityEngine;

/// <summary>
/// Lightweight day/night controller for the LX-GAME Unity world.
/// Place on an empty scene object and assign the directional sun.
/// Uses Unity's built-in RenderSettings so it works with the project's URP setup.
/// </summary>
[DisallowMultipleComponent]
public sealed class LXWorldAtmosphere : MonoBehaviour
{
    [Header("Lighting")]
    [SerializeField] private Light sun;
    [SerializeField, Min(1f)] private float fullDayLengthMinutes = 18f;
    [SerializeField, Range(0f, 1f)] private float timeOfDay = 0.32f;
    [SerializeField] private bool runClock = true;

    [Header("Sky and fog")]
    [SerializeField] private Color dayAmbient = new Color(0.58f, 0.67f, 0.76f);
    [SerializeField] private Color nightAmbient = new Color(0.035f, 0.055f, 0.10f);
    [SerializeField] private Color dayFog = new Color(0.58f, 0.69f, 0.76f);
    [SerializeField] private Color nightFog = new Color(0.025f, 0.045f, 0.085f);
    [SerializeField, Min(0f)] private float daySunIntensity = 1.15f;
    [SerializeField, Min(0f)] private float nightSunIntensity = 0.025f;
    [SerializeField, Min(0f)] private float dayFogDensity = 0.0015f;
    [SerializeField, Min(0f)] private float nightFogDensity = 0.004f;

    public float TimeOfDay => timeOfDay;\n    public float DaylightFactor => Mathf.Clamp01(Mathf.Sin(timeOfDay * Mathf.PI * 2f) * 0.5f + 0.5f);\n    public bool IsNight => DaylightFactor < 0.28f;

    private void Awake()
    {
        RenderSettings.fog = true;
        ApplyLighting();
    }

    private void Update()
    {
        if (runClock && fullDayLengthMinutes > 0f)
        {
            timeOfDay = Mathf.Repeat(timeOfDay + Time.deltaTime / (fullDayLengthMinutes * 60f), 1f);
            ApplyLighting();
        }
    }

    /// <summary>Set a normalized time: 0 = midnight, .25 = sunrise, .5 = noon, .75 = sunset.</summary>
    public void SetTime(float normalizedTime)
    {
        timeOfDay = Mathf.Repeat(normalizedTime, 1f);
        ApplyLighting();
    }

    public void SetClockRunning(bool value) => runClock = value;

    private void ApplyLighting()
    {
        // A full rotation gives a continuous sunrise, daytime, sunset and night cycle.
        float sunAngle = timeOfDay * 360f - 90f;
        if (sun != null)
        {
            sun.transform.rotation = Quaternion.Euler(sunAngle, -35f, 0f);
            float daylight = Mathf.Clamp01(Mathf.Sin(timeOfDay * Mathf.PI * 2f) * 0.5f + 0.5f);
            float warm = 1f - Mathf.Clamp01(Mathf.Abs(daylight - 0.5f) * 2f);
            sun.intensity = Mathf.Lerp(nightSunIntensity, daySunIntensity, daylight);
            sun.color = Color.Lerp(new Color(0.48f, 0.58f, 0.82f), new Color(1f, 0.88f, 0.70f), warm * 0.45f);
        }

        float daylightBlend = Mathf.SmoothStep(0f, 1f,
            Mathf.Clamp01(Mathf.Sin(timeOfDay * Mathf.PI * 2f) * 0.5f + 0.5f));
        RenderSettings.ambientLight = Color.Lerp(nightAmbient, dayAmbient, daylightBlend);
        RenderSettings.fogColor = Color.Lerp(nightFog, dayFog, daylightBlend);
        RenderSettings.fogDensity = Mathf.Lerp(nightFogDensity, dayFogDensity, daylightBlend);
    }
}
