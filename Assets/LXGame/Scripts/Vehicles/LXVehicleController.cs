using UnityEngine;

/// <summary>
/// Simple arcade vehicle controller for the first driving prototype.
/// Requires a Rigidbody and Collider. Wheel visuals can be added later.
/// </summary>
[RequireComponent(typeof(Rigidbody))]
public class LXVehicleController : MonoBehaviour
{
    [SerializeField] private float acceleration = 22f;
    [SerializeField] private float steeringSpeed = 75f;
    [SerializeField] private float maxSpeed = 24f;
    [SerializeField] private float brakeStrength = 30f;

    private Rigidbody body;

    private void Awake()
    {
        body = GetComponent<Rigidbody>();
        body.mass = 1100f;
        body.centerOfMass = new Vector3(0f, -0.45f, 0f);
    }

    private void FixedUpdate()
    {
        float throttle = Input.GetAxis("Vertical");
        float steering = Input.GetAxis("Horizontal");

        if (body.velocity.magnitude < maxSpeed || throttle < 0f)
            body.AddForce(transform.forward * throttle * acceleration, ForceMode.Acceleration);

        if (body.velocity.sqrMagnitude > 0.5f)
        {
            float direction = Mathf.Sign(Vector3.Dot(body.velocity, transform.forward));
            float turn = steering * steeringSpeed * direction * Time.fixedDeltaTime;
            body.MoveRotation(body.rotation * Quaternion.Euler(0f, turn, 0f));
        }

        if (Input.GetKey(KeyCode.Space))
            body.AddForce(-body.velocity.normalized * brakeStrength, ForceMode.Acceleration);
    }
}
