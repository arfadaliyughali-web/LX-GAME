using UnityEngine;

/// <summary>
/// Pedestrian crossing signal for a single crosswalk. Use the pedestrian walk
/// phase only while the connected vehicle approach is held at red by the
/// junction controller. This component controls signal lamps and exposes the
/// walk state; it does not replace a coordinated multi-approach junction.
/// </summary>
[DisallowMultipleComponent]
public sealed class LXPedestrianCrossingSignal : MonoBehaviour
{
    [SerializeField] Light walkLight;
    [SerializeField] Light dontWalkLight;
    [SerializeField, Min(1f)] float dontWalkSeconds = 18f;
    [SerializeField, Min(1f)] float walkSeconds = 8f;
    [SerializeField, Min(0.1f)] float flashingSeconds = 3f;

    public bool CanPedestriansCross { get; private set; }
    float timer;
    int phase; // 0 = don't walk, 1 = walk, 2 = flashing don't walk
    float flashTimer;
    bool flashOn = true;

    void OnEnable()
    {
        phase = 0;
        timer = dontWalkSeconds;
        CanPedestriansCross = false;
        Apply();
    }

    void Update()
    {
        timer -= Time.deltaTime;
        if (phase == 2)
        {
            flashTimer -= Time.deltaTime;
            if (flashTimer <= 0f)
            {
                flashTimer = 0.35f;
                flashOn = !flashOn;
                if (dontWalkLight) dontWalkLight.enabled = flashOn;
            }
        }

        if (timer > 0f) return;
        if (phase == 0)
        {
            phase = 1;
            timer = walkSeconds;
        }
        else if (phase == 1)
        {
            phase = 2;
            timer = flashingSeconds;
            flashTimer = 0f;
            flashOn = true;
        }
        else
        {
            phase = 0;
            timer = dontWalkSeconds;
        }
        CanPedestriansCross = phase == 1;
        Apply();
    }

    void Apply()
    {
        CanPedestriansCross = phase == 1;
        if (walkLight) walkLight.enabled = phase == 1;
        if (dontWalkLight) dontWalkLight.enabled = phase != 1;
    }
}
