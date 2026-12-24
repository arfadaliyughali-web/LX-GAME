using UnityEngine;
using UnityEngine.InputSystem;

public sealed class LXCameraModeSwitcher : MonoBehaviour
{
    [SerializeField] Camera thirdPersonCamera;
    [SerializeField] Camera firstPersonCamera;
    [SerializeField] Key toggleKey = Key.V;
    bool firstPerson;

    void Start() => ApplyMode();

    void Update()
    {
        if (Keyboard.current != null && Keyboard.current[toggleKey].wasPressedThisFrame)
        {
            firstPerson = !firstPerson;
            ApplyMode();
        }
    }

    public void ToggleMode()
    {
        firstPerson = !firstPerson;
        ApplyMode();
    }

    void ApplyMode()
    {
        if (thirdPersonCamera) thirdPersonCamera.enabled = !firstPerson;
        if (firstPersonCamera) firstPersonCamera.enabled = firstPerson;
        if (thirdPersonCamera && thirdPersonCamera.TryGetComponent<AudioListener>(out var thirdAudio))
            thirdAudio.enabled = !firstPerson;
        if (firstPersonCamera && firstPersonCamera.TryGetComponent<AudioListener>(out var firstAudio))
            firstAudio.enabled = firstPerson;
    }
}
