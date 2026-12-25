using UnityEngine;

/// <summary>Simple waypoint mover for aircraft and boats on authored safe routes.</summary>
[DisallowMultipleComponent]
public sealed class LXWaypointMover : MonoBehaviour
{
    [SerializeField] private Transform[] route;
    [SerializeField, Min(0.1f)] private float moveSpeed = 18f;
    [SerializeField, Min(0.1f)] private float turnSpeed = 2f;
    [SerializeField] private bool loop = true;
    [SerializeField, Min(0.1f)] private float arrivalDistance = 3f;
    private int targetIndex;

    public void Configure(Transform[] points, float speed, bool shouldLoop)
    {
        route = points;
        moveSpeed = Mathf.Max(0.1f, speed);
        loop = shouldLoop;
        targetIndex = 1;
    }

    private void Update()
    {
        if (route == null || route.Length < 2 || targetIndex >= route.Length || !route[targetIndex])
            return;

        Vector3 target = route[targetIndex].position;
        Vector3 delta = target - transform.position;
        if (delta.sqrMagnitude <= arrivalDistance * arrivalDistance)
        {
            targetIndex++;
            if (targetIndex >= route.Length && loop) targetIndex = 0;
            else if (targetIndex >= route.Length) return;
            if (!route[targetIndex]) return;
            target = route[targetIndex].position;
            delta = target - transform.position;
        }

        if (delta.sqrMagnitude > 0.01f)
        {
            Quaternion facing = Quaternion.LookRotation(delta.normalized, Vector3.up);
            transform.rotation = Quaternion.Slerp(transform.rotation, facing, turnSpeed * Time.deltaTime);
            transform.position = Vector3.MoveTowards(transform.position, target, moveSpeed * Time.deltaTime);
        }
    }
}
