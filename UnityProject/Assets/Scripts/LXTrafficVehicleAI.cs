using UnityEngine;
using UnityEngine.AI;

/// <summary>
/// Waypoint-driven city traffic for vehicle prefabs. Uses NavMeshAgent for route
/// following; use a baked road NavMesh and tune the agent dimensions/speed per car.
/// </summary>
[RequireComponent(typeof(NavMeshAgent))]
public sealed class LXTrafficVehicleAI : MonoBehaviour
{
    [Header("Route")]
    [SerializeField] Transform[] route;
    [SerializeField] float reachDistance = 3f;
    [SerializeField] float stopDuration = 1f;
    [Header("Vehicle visuals")]
    [SerializeField] Transform visualRoot;
    [SerializeField] float visualTurnSpeed = 7f;

    NavMeshAgent agent;
    int routeIndex;
    float stopTimer;
    bool stopped;

    void Awake()
    {
        agent = GetComponent<NavMeshAgent>();
        agent.autoBraking = true;
        if (!visualRoot) visualRoot = transform;
    }

    void Start()
    {
        if (route != null && route.Length > 0)
            SetNextDestination();
    }

    void Update()
    {
        if (route == null || route.Length == 0 || !agent.isOnNavMesh) return;

        if (!stopped && !agent.pathPending && agent.remainingDistance <= Mathf.Max(reachDistance, agent.stoppingDistance))
        {
            stopped = true;
            stopTimer = stopDuration;
            agent.isStopped = true;
        }

        if (stopped)
        {
            stopTimer -= Time.deltaTime;
            if (stopTimer <= 0f)
            {
                routeIndex = (routeIndex + 1) % route.Length;
                stopped = false;
                SetNextDestination();
                agent.isStopped = false;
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

    void SetNextDestination()
    {
        if (route[routeIndex])
            agent.SetDestination(route[routeIndex].position);
    }
}
