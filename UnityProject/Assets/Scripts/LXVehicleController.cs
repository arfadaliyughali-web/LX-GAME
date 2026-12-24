using UnityEngine;
using UnityEngine.InputSystem;

[RequireComponent(typeof(Rigidbody))]
public sealed class LXVehicleController : MonoBehaviour
{
    [Header("Assign four WheelColliders from the vehicle prefab")]
    [SerializeField] WheelCollider frontLeft, frontRight, rearLeft, rearRight;
    [Header("Visible wheel meshes")]
    [SerializeField] Transform frontLeftMesh, frontRightMesh, rearLeftMesh, rearRightMesh;
    [Header("Driving")]
    [SerializeField] float motorTorque = 1700f;
    [SerializeField] float brakeTorque = 3200f;
    [SerializeField] float maxSteerAngle = 30f;
    [SerializeField] float maxSpeedKmh = 165f;
    [Header("Vehicle lights")]
    [SerializeField] Light[] headlights;
    [SerializeField] Light[] brakeLights;
    Rigidbody body;
    bool lightsOn;
    float throttle, steering;
    bool braking;

    void Awake()
    {
        body = GetComponent<Rigidbody>();
        body.mass = Mathf.Max(body.mass, 1000f);
        body.centerOfMass = new Vector3(0, -.45f, 0);
        body.interpolation = RigidbodyInterpolation.Interpolate;
    }

    void Update()
    {
        throttle = 0; steering = 0; braking = false;
        if (Keyboard.current != null)
        {
            if (Keyboard.current.wKey.isPressed || Keyboard.current.upArrowKey.isPressed) throttle += 1;
            if (Keyboard.current.sKey.isPressed || Keyboard.current.downArrowKey.isPressed) throttle -= 1;
            if (Keyboard.current.aKey.isPressed || Keyboard.current.leftArrowKey.isPressed) steering -= 1;
            if (Keyboard.current.dKey.isPressed || Keyboard.current.rightArrowKey.isPressed) steering += 1;
            braking = Keyboard.current.spaceKey.isPressed;
            if (Keyboard.current.lKey.wasPressedThisFrame) ToggleLights();
        }
        if (Gamepad.current != null)
        {
            Vector2 drive = Gamepad.current.leftStick.ReadValue();
            steering = drive.x;
            throttle = drive.y;
            braking |= Gamepad.current.buttonSouth.isPressed;
        }
    }

    void FixedUpdate()
    {
        float speed = body.linearVelocity.magnitude * 3.6f;
        float torque = speed < maxSpeedKmh ? throttle * motorTorque : 0;
        if (rearLeft) rearLeft.motorTorque = torque;
        if (rearRight) rearRight.motorTorque = torque;
        float angle = steering * maxSteerAngle;
        if (frontLeft) frontLeft.steerAngle = angle;
        if (frontRight) frontRight.steerAngle = angle;
        float brake = braking ? brakeTorque : (Mathf.Abs(throttle) < .05f ? brakeTorque * .08f : 0);
        foreach (WheelCollider wheel in Wheels())
            if (wheel) wheel.brakeTorque = brake;
        UpdateWheel(frontLeft, frontLeftMesh);
        UpdateWheel(frontRight, frontRightMesh);
        UpdateWheel(rearLeft, rearLeftMesh);
        UpdateWheel(rearRight, rearRightMesh);
        SetBrakeLights(braking || (throttle < -.1f && speed > 2f));
    }

    WheelCollider[] Wheels() => new[] { frontLeft, frontRight, rearLeft, rearRight };

    static void UpdateWheel(WheelCollider collider, Transform visual)
    {
        if (!collider || !visual) return;
        collider.GetWorldPose(out Vector3 position, out Quaternion rotation);
        visual.SetPositionAndRotation(position, rotation);
    }

    void ToggleLights()
    {
        lightsOn = !lightsOn;
        foreach (Light lamp in headlights) if (lamp) lamp.enabled = lightsOn;
    }

    void SetBrakeLights(bool enabledState)
    {
        foreach (Light lamp in brakeLights) if (lamp) lamp.enabled = enabledState;
    }
}
