using UnityEngine;
using UnityEngine.AI;

/// <summary>Waypoint pedestrian AI with an optional controlled crosswalk stop.</summary>
[RequireComponent(typeof(NavMeshAgent))]
public sealed class LXPedestrianAI : MonoBehaviour
{
    [Header("Route")]
    [SerializeField] Transform[] waypoints;
    [SerializeField] float arrivalDistance = 1.1f;
    [SerializeField] float waitAtPoint = 1.5f;
    [Header("Animation")]
    [SerializeField] Animator animator;
    [SerializeField] string speedParameter = "MoveSpeed";
    [Header("Optional crosswalk control")]
    [SerializeField] LXPedestrianCrossingSignal crossingSignal;
    [SerializeField, Min(1f)] float crossingWaitRadius = 2.5f;

    NavMeshAgent agent;
    int destinationIndex;
    float waitTimer;
    bool waiting;

    void Awake()
    {
        agent = GetComponent<NavMeshAgent>();
        if (!animator) animator = GetComponentInChildren<Animator>();
    }

    void Start()
    {
        if (waypoints != null && waypoints.Length > 0) SetDestination();
    }

    void Update()
    {
        if (waypoints == null || waypoints.Length == 0 || !agent.isOnNavMesh)
        {
            SetAnimationSpeed(0f);
            return;
        }

        bool atCrossing = crossingSignal && waypoints[destinationIndex] &&
            Vector3.Distance(transform.position, waypoints[destinationIndex].position) <= crossingWaitRadius;

        if (atCrossing && !crossingSignal.CanPedestriansCross)
        {
            waiting = true;
            waitTimer = 0f;
            agent.isStopped = true;
        }
        else if (waiting)
        {
            waitTimer -= Time.deltaTime;
            if (waitTimer <= 0f)
            {
                waiting = false;
                destinationIndex = (destinationIndex + 1) % waypoints.Length;
                SetDestination();
            }
        }
        else if (!agent.pathPending &&
                 agent.remainingDistance <= Mathf.Max(arrivalDistance, agent.stoppingDistance))
        {
            waiting = true;
            waitTimer = waitAtPoint;
            agent.isStopped = true;
        }

        if (!waiting) agent.isStopped = false;
        SetAnimationSpeed(agent.velocity.magnitude);
    }

    void SetDestination()
    {
        if (waypoints[destinationIndex]) agent.SetDestination(waypoints[destinationIndex].position);
    }

    void SetAnimationSpeed(float speed)
    {
        if (animator && !string.IsNullOrEmpty(speedParameter))
            animator.SetFloat(speedParameter, speed, 0.15f, Time.deltaTime);
    }
}
