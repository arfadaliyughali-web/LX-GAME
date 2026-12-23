using UnityEngine;

public class LXGraphicsSettings : MonoBehaviour
{
    public void SetLow() => Apply(0, 0.7f);
    public void SetMedium() => Apply(2, 0.85f);
    public void SetHigh() => Apply(4, 1f);
    public void SetUltra() => Apply(5, 1f);

    private void Apply(int qualityIndex, float scale)
    {
        int max = Mathf.Max(0, QualitySettings.names.Length - 1);
        QualitySettings.SetQualityLevel(Mathf.Clamp(qualityIndex, 0, max), true);
        ScalableBufferManager.ResizeBuffers(scale, scale);
    }
}
