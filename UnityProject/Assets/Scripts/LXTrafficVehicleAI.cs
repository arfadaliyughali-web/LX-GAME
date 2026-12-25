using UnityEngine;
using UnityEngine.AI;

/// <summary>
/// Waypoint traffic with red-light stopping, pedestrian yielding and front-vehicle spacing.
/// Requires a baked road NavMesh and correctly assigned stop-line/crosswalk references.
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
    [SerializeField] Transform stopLine;
    [SerializeField] LXPedestrianCrossingSignal[] pedestrianCrossings;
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
            agent.isStopped = true;
        else if (!waitingAtWaypoint)
            agent.isStopped = false;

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

    bool MustYieldToCrossingPedestrians()
    {
        if (pedestrianCrossings == null) return false;
        foreach (LXPedestrianCrossingSignal crossing in pedestrianCrossings)
        {
            if (!crossing || !crossing.CanPedestriansCross) continue;
            if (Vector3.Distance(transform.position, crossing.transform.position) <= stopLineDistance + 5f)
                return true;
        }
        return false;
    }

    bool HasVehicleTooClose()
    {
        Vector3 origin = sensorOrigin.position + transform.forward * 1.2f;
        if (!Physics.Raycast(origin, transform.forward, out RaycastHit hit, detectionDistance,
            vehicleLayers, QueryTriggerInteraction.Ignore)) return false;
        if (hit.transform == transform || hit.transform.IsChildOf(transform)) return false;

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
