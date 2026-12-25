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
    [SerializeField] Light[] leftIndicators;
    [SerializeField] Light[] rightIndicators;
    [SerializeField] Light[] reverseLights;
    [SerializeField] Light[] hazardLights;
    [SerializeField, Min(0.1f)] float indicatorBlinkSeconds = 0.45f;

    Rigidbody body;
    bool lightsOn, leftSignal, rightSignal, hazards;
    float throttle, steering, indicatorTimer;
    bool braking;
    bool blinkOn = true;

    void Awake()
    {
        body = GetComponent<Rigidbody>();
        body.mass = Mathf.Max(body.mass, 1000f);
        body.centerOfMass = new Vector3(0, -.45f, 0);
        body.interpolation = RigidbodyInterpolation.Interpolate;
        SetLamps(headlights, false);
        SetLamps(brakeLights, false);
        SetLamps(leftIndicators, false);
        SetLamps(rightIndicators, false);
        SetLamps(reverseLights, false);
        SetLamps(hazardLights, false);
    }

    void Update()
    {
        throttle = 0f; steering = 0f; braking = false;
        if (Keyboard.current != null)
        {
            if (Keyboard.current.wKey.isPressed || Keyboard.current.upArrowKey.isPressed) throttle += 1f;
            if (Keyboard.current.sKey.isPressed || Keyboard.current.downArrowKey.isPressed) throttle -= 1f;
            if (Keyboard.current.aKey.isPressed || Keyboard.current.leftArrowKey.isPressed) steering -= 1f;
            if (Keyboard.current.dKey.isPressed || Keyboard.current.rightArrowKey.isPressed) steering += 1f;
            braking = Keyboard.current.spaceKey.isPressed;
            if (Keyboard.current.lKey.wasPressedThisFrame) ToggleLights();
            if (Keyboard.current.zKey.wasPressedThisFrame) { leftSignal = !leftSignal; rightSignal = false; hazards = false; }
            if (Keyboard.current.xKey.wasPressedThisFrame) { rightSignal = !rightSignal; leftSignal = false; hazards = false; }
            if (Keyboard.current.hKey.wasPressedThisFrame) { hazards = !hazards; leftSignal = false; rightSignal = false; }
        }
        if (Gamepad.current != null)
        {
            Vector2 drive = Gamepad.current.leftStick.ReadValue();
            steering = drive.x;
            throttle = drive.y;
            braking |= Gamepad.current.buttonSouth.isPressed;
        }

        indicatorTimer += Time.deltaTime;
        if (indicatorTimer >= indicatorBlinkSeconds)
        {
            indicatorTimer = 0f;
            blinkOn = !blinkOn;
        }
        SetLamps(leftIndicators, blinkOn && (leftSignal || hazards));
        SetLamps(rightIndicators, blinkOn && (rightSignal || hazards));
        SetLamps(hazardLights, blinkOn && hazards);
        SetLamps(reverseLights, throttle < -0.1f && body.velocity.magnitude < 2f);
    }

    void FixedUpdate()
    {
        float speed = body.velocity.magnitude * 3.6f;
        float torque = speed < maxSpeedKmh ? throttle * motorTorque : 0f;
        if (rearLeft) rearLeft.motorTorque = torque;
        if (rearRight) rearRight.motorTorque = torque;
        float angle = steering * maxSteerAngle;
        if (frontLeft) frontLeft.steerAngle = angle;
        if (frontRight) frontRight.steerAngle = angle;
        float brake = braking ? brakeTorque : (Mathf.Abs(throttle) < .05f ? brakeTorque * .08f : 0f);
        foreach (WheelCollider wheel in Wheels())
            if (wheel) wheel.brakeTorque = brake;
        UpdateWheel(frontLeft, frontLeftMesh);
        UpdateWheel(frontRight, frontRightMesh);
        UpdateWheel(rearLeft, rearLeftMesh);
        UpdateWheel(rearRight, rearRightMesh);
        SetLamps(brakeLights, braking || (throttle < -.1f && speed > 2f));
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
        SetLamps(headlights, lightsOn);
    }

    static void SetLamps(Light[] lamps, bool enabledState)
    {
        if (lamps == null) return;
        foreach (Light lamp in lamps) if (lamp) lamp.enabled = enabledState;
    }
}
