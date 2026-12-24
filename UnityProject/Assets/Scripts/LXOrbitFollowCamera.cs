using UnityEngine;
using UnityEngine.InputSystem;

public sealed class LXOrbitFollowCamera : MonoBehaviour
{
    [SerializeField] Transform target;
    [SerializeField] Vector3 pivotOffset = new(0, 1.55f, 0);
    [SerializeField] float distance = 5.2f;
    [SerializeField] float sensitivity = .12f;
    [SerializeField] float minPitch = -25f, maxPitch = 68f;
    [SerializeField] float smooth = 14f;
    float yaw, pitch = 12f;

    void LateUpdate()
    {
        if (!target) return;
        if (Mouse.current != null && Mouse.current.rightButton.isPressed)
        {
            Vector2 delta = Mouse.current.delta.ReadValue();
            yaw += delta.x * sensitivity;
            pitch = Mathf.Clamp(pitch - delta.y * sensitivity, minPitch, maxPitch);
        }
        if (Gamepad.current != null)
        {
            Vector2 look = Gamepad.current.rightStick.ReadValue();
            yaw += look.x * 150f * Time.deltaTime;
            pitch = Mathf.Clamp(pitch - look.y * 110f * Time.deltaTime, minPitch, maxPitch);
        }
        Quaternion rotation = Quaternion.Euler(pitch, yaw, 0);
        Vector3 focus = target.position + pivotOffset;
        Vector3 desired = focus - rotation * Vector3.forward * distance;
        transform.position = Vector3.Lerp(transform.position, desired, smooth * Time.deltaTime);
        transform.rotation = Quaternion.Slerp(transform.rotation, Quaternion.LookRotation(focus - transform.position), smooth * Time.deltaTime);
    }

    public void SetTarget(Transform value) => target = value;
}
