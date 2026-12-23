using UnityEngine;

/// <summary>Arcade driving controller. Add to a vehicle with a Rigidbody and Collider.</summary>
[RequireComponent(typeof(Rigidbody))]
public class LXVehicleController : MonoBehaviour
{
    [SerializeField] private float acceleration = 22f;
    [SerializeField] private float steeringSpeed = 75f;
    [SerializeField] private float maxSpeed = 24f;
    [SerializeField] private float brakeStrength = 30f;

    private Rigidbody body;
    private Vector2 driveInput;
    private bool brakeHeld;
    public bool IsDriven { get; private set; }

    private void Awake()
    {
        body = GetComponent<Rigidbody>();
        body.mass = 1100f;
        body.centerOfMass = new Vector3(0f, -0.45f, 0f);
        body.interpolation = RigidbodyInterpolation.Interpolate;
    }

    public void SetDriven(bool driven)
    {
        IsDriven = driven;
        if (!driven)
        {
            driveInput = Vector2.zero;
            brakeHeld = false;
        }
    }

    public void SetDriveInput(Vector2 input, bool braking)
    {
        driveInput = Vector2.ClampMagnitude(input, 1f);
        brakeHeld = braking;
    }

    private void FixedUpdate()
    {
        if (!IsDriven) return;

        float throttle = driveInput.y;
        float steering = driveInput.x;
        if (body.velocity.magnitude < maxSpeed || throttle < 0f)
            body.AddForce(transform.forward * throttle * acceleration, ForceMode.Acceleration);

        if (body.velocity.sqrMagnitude > 0.5f)
        {
            float direction = Mathf.Sign(Vector3.Dot(body.velocity, transform.forward));
            float turn = steering * steeringSpeed * direction * Time.fixedDeltaTime;
            body.MoveRotation(body.rotation * Quaternion.Euler(0f, turn, 0f));
        }

        if (brakeHeld && body.velocity.sqrMagnitude > 0.1f)
            body.AddForce(-body.velocity.normalized * brakeStrength, ForceMode.Acceleration);
    }
}
