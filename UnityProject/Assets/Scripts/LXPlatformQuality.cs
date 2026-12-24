using UnityEngine;

/// <summary>
/// Conservative runtime quality defaults for LX-GAME.
/// Keeps the high-quality PC profile separate from the thermally constrained mobile profile.
/// </summary>
[DisallowMultipleComponent]
public sealed class LXPlatformQuality : MonoBehaviour
{
    [Header("Frame rate")]
    [SerializeField, Range(30, 120)] private int desktopFrameRate = 60;
    [SerializeField, Range(30, 60)] private int mobileFrameRate = 30;

    [Header("Mobile quality")]
    [SerializeField, Range(20f, 150f)] private float mobileShadowDistance = 45f;
    [SerializeField, Range(0.5f, 2f)] private float mobileLodBias = 0.8f;

    [Header("Desktop quality")]
    [SerializeField, Range(50f, 500f)] private float desktopShadowDistance = 150f;
    [SerializeField, Range(0.5f, 3f)] private float desktopLodBias = 1.5f;

    private void Awake()
    {
        Apply();
    }

    public void Apply()
    {
        bool mobile = Application.isMobilePlatform;
        QualitySettings.vSyncCount = mobile ? 0 : 1;
        Application.targetFrameRate = mobile ? mobileFrameRate : desktopFrameRate;
        QualitySettings.shadowDistance = mobile ? mobileShadowDistance : desktopShadowDistance;
        QualitySettings.lodBias = mobile ? mobileLodBias : desktopLodBias;

        // Avoid expensive multisample settings on mobile; URP render scale and
        // anti-aliasing should be configured in the active URP asset/renderer.
        QualitySettings.antiAliasing = mobile ? 0 : 2;
    }
}
