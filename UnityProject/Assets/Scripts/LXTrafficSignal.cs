using UnityEngine;

/// <summary>
/// Simple traffic signal cycle. Assign red, amber and green Light components.
/// Connect each signal's green state to traffic AI through an external stop/go
/// controller when building a junction scene.
/// </summary>
public sealed class LXTrafficSignal : MonoBehaviour
{
    [SerializeField] Light redLight;
    [SerializeField] Light amberLight;
    [SerializeField] Light greenLight;
    [SerializeField] float greenSeconds = 18f;
    [SerializeField] float amberSeconds = 3f;
    [SerializeField] float redSeconds = 18f;

    enum Phase { Green, Amber, Red }
    Phase phase;
    float phaseTimer;

    void OnEnable()
    {
        phase = Phase.Green;
        phaseTimer = greenSeconds;
        ApplyLights();
    }

    void Update()
    {
        phaseTimer -= Time.deltaTime;
        if (phaseTimer > 0f) return;

        switch (phase)
        {
            case Phase.Green: phase = Phase.Amber; phaseTimer = amberSeconds; break;
            case Phase.Amber: phase = Phase.Red; phaseTimer = redSeconds; break;
            default: phase = Phase.Green; phaseTimer = greenSeconds; break;
        }
        ApplyLights();
    }

    void ApplyLights()
    {
        if (redLight) redLight.enabled = phase == Phase.Red;
        if (amberLight) amberLight.enabled = phase == Phase.Amber;
        if (greenLight) greenLight.enabled = phase == Phase.Green;
    }

    public bool IsGreen => phase == Phase.Green;
}
