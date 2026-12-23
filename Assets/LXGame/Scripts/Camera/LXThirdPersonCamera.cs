using UnityEngine;

public class LXThirdPersonCamera : MonoBehaviour
{
    [SerializeField] private Transform target;
    [SerializeField] private Vector3 offset = new Vector3(0f, 2.2f, -5f);
    [SerializeField] private float sensitivity = 2.5f;
    [SerializeField] private float followSmoothness = 12f;
    [SerializeField] private float minPitch = -20f;
    [SerializeField] private float maxPitch = 65f;

    private float yaw;
    private float pitch = 15f;

    public Transform Target { get => target; set => target = value; }

    private void Start()
    {
        if (target != null) yaw = target.eulerAngles.y;
    }

    private void LateUpdate()
    {
        if (target == null) return;
        float lookX = Input.GetAxis("Mouse X");
        float lookY = Input.GetAxis("Mouse Y");
        if (Application.isMobilePlatform)
        {
            lookX = LXMobileControls.LookDelta.x;
            lookY = LXMobileControls.LookDelta.y;
        }
        yaw += lookX * sensitivity;
        pitch = Mathf.Clamp(pitch - lookY * sensitivity, minPitch, maxPitch);

        Quaternion orbit = Quaternion.Euler(pitch, yaw, 0f);
        Vector3 desired = target.position + orbit * offset;
        transform.position = Vector3.Lerp(transform.position, desired, followSmoothness * Time.deltaTime);
        transform.LookAt(target.position + Vector3.up * 1.4f);
    }
}
