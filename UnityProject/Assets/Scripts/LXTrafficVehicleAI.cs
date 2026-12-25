using UnityEngine;
using UnityEngine.AI;

/// <summary>
/// Waypoint traffic with basic red-light stopping and front-obstacle spacing.
/// Bake a road NavMesh, assign route points in driving order, and assign the
/// junction signal plus a stop-line transform for this approach.
/// </summary>
[RequireComponent(typeof(NavMeshAgent))]
public sealed class LXTrafficVehicleAI : MonoBehaviour
{
    [Header("Route")]
    [SerializeField] Transform[] route;
    [SerializeField, Min(0.5f)] float reachDistance = 3f;
    [SerializeField] float stopDuration = 0.5f;

    [Header("Junction control")]
    [SerializeField] LXTrafficSignal trafficSignal;
    [SerializeField] Transform stopLine;\n    [SerializeField] LXPedestrianCrossingSignal[] pedestrianCrossings;
    [SerializeField, Min(1f)] float stopLineDistance = 7f;

    [Header("Safe following")]
    [SerializeField] LayerMask vehicleLayers = ~0;
    [SerializeField, Min(3f)] float detectionDistance = 12f;
    [SerializeField, Min(1f)] float minimumGap = 5f;
    [SerializeField] Transform sensorOrigin;

    [Header("Visual")]
    [SerializeField] Transform visualRoot;
    [SerializeField] float visualTurnSpeed = 7f;

    NavMeshAgent agent;
    int routeIndex;
    float stopTimer;
    bool waitingAtWaypoint;

    void Awake()
    {
        agent = GetComponent<NavMeshAgent>();
        agent.autoBraking = true;
        if (!sensorOrigin) sensorOrigin = transform;
        if (!visualRoot) visualRoot = transform;
        agent.obstacleAvoidanceType = ObstacleAvoidanceType.HighQualityObstacleAvoidance;
    }

    void Start()
    {
        if (route != null && route.Length > 0) SetNextDestination();
    }

    void Update()
    {
        if (route == null || route.Length == 0 || !agent.isOnNavMesh) return;

        bool mustStop = IsRedAtStopLine() || HasVehicleTooClose() || MustYieldToCrossingPedestrians();
        if (mustStop)
        {
            agent.isStopped = true;
        }
        else if (!waitingAtWaypoint)
        {
            agent.isStopped = false;
        }

        if (!waitingAtWaypoint && !agent.pathPending &&
            agent.remainingDistance <= Mathf.Max(reachDistance, agent.stoppingDistance))
        {
            waitingAtWaypoint = true;
            stopTimer = stopDuration;
            agent.isStopped = true;
        }

        if (waitingAtWaypoint)
        {
            stopTimer -= Time.deltaTime;
            if (stopTimer <= 0f)
            {
                routeIndex = (routeIndex + 1) % route.Length;
                waitingAtWaypoint = false;
                SetNextDestination();
                if (!mustStop) agent.isStopped = false;
            }
        }

        Vector3 velocity = agent.velocity;
        velocity.y = 0f;
        if (velocity.sqrMagnitude > 0.2f)
        {
            Quaternion facing = Quaternion.LookRotation(velocity.normalized, Vector3.up);
            visualRoot.rotation = Quaternion.Slerp(visualRoot.rotation, facing, visualTurnSpeed * Time.deltaTime);
        }
    }

    bool IsRedAtStopLine()
    {
        if (!trafficSignal || !stopLine || trafficSignal.IsGreen) return false;
        return Vector3.Distance(transform.position, stopLine.position) <= stopLineDistance;
    }

    bool MustYieldToCrossingPedestrians()\n    {\n        if (pedestrianCrossings == null) return false;\n        foreach (LXPedestrianCrossingSignal crossing in pedestrianCrossings)\n        {\n            if (!crossing || !crossing.CanPedestriansCross) continue;\n            if (Vector3.Distance(transform.position, crossing.transform.position) <= stopLineDistance + 5f)\n                return true;\n        }\n        return false;\n    }\n\n    bool HasVehicleTooClose()
    {
        Vector3 origin = sensorOrigin.position + transform.forward * 1.2f;
        if (!Physics.Raycast(origin, transform.forward, out RaycastHit hit, detectionDistance, vehicleLayers,
            QueryTriggerInteraction.Ignore)) return false;
        if (hit.transform == transform || hit.transform.IsChildOf(transform)) return false;

        // Only stop for another vehicle ahead, not for roadside props.
        LXTrafficVehicleAI other = hit.collider.GetComponentInParent<LXTrafficVehicleAI>();
        if (!other) return false;
        float safeDistance = Mathf.Max(minimumGap, agent.speed * 0.8f);
        return hit.distance < safeDistance;
    }

    void SetNextDestination()
    {
        if (route[routeIndex]) agent.SetDestination(route[routeIndex].position);
    }
}
