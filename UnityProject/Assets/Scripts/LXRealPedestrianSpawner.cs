using UnityEngine;
using UnityEngine.AI;

/// <summary>
/// Spawns licensed, rigged pedestrian prefabs at authored spawn points.
/// Each prefab should contain a Humanoid Animator, NavMeshAgent and LXPedestrianAI
/// with its route and optional crossing signal assigned in the prefab.
/// </summary>
public sealed class LXRealPedestrianSpawner : MonoBehaviour
{
    [Header("Production character prefabs (FBX imported as Humanoid, then made into prefabs)")]
    [SerializeField] GameObject[] pedestrianPrefabs;
    [SerializeField] Transform[] spawnPoints;
    [SerializeField] Transform pedestrianRoot;

    [Header("Population")]
    [SerializeField, Min(0)] int pedestrianCount = 12;
    [SerializeField, Min(0.5f)] float navMeshSampleRadius = 3f;
    [SerializeField] bool randomizeYaw = true;
    [SerializeField] int randomSeed = 2412;

    void Start()
    {
        if (pedestrianPrefabs == null || pedestrianPrefabs.Length == 0 ||
            spawnPoints == null || spawnPoints.Length == 0)
        {
            Debug.LogWarning("LX GAME: Assign real pedestrian prefabs and spawn points.", this);
            return;
        }

        Random.InitState(randomSeed);
        int spawned = 0;
        for (int i = 0; i < pedestrianCount; i++)
        {
            Transform point = spawnPoints[i % spawnPoints.Length];
            if (!point) continue;

            GameObject prefab = pedestrianPrefabs[Random.Range(0, pedestrianPrefabs.Length)];
            if (!prefab) continue;

            if (!NavMesh.SamplePosition(point.position, out NavMeshHit hit, navMeshSampleRadius, NavMesh.AllAreas))
            {
                Debug.LogWarning($"LX GAME: No baked NavMesh near pedestrian spawn point '{point.name}'.", point);
                continue;
            }

            Quaternion rotation = randomizeYaw
                ? Quaternion.Euler(0f, Random.Range(0f, 360f), 0f)
                : point.rotation;

            GameObject person = Instantiate(prefab, hit.position, rotation,
                pedestrianRoot ? pedestrianRoot : transform);
            person.name = $"LX_Pedestrian_{spawned + 1:00}_{prefab.name}";

            Animator animator = person.GetComponentInChildren<Animator>();
            NavMeshAgent agent = person.GetComponent<NavMeshAgent>();
            LXPedestrianAI ai = person.GetComponent<LXPedestrianAI>();
            if (!animator || !animator.avatar || !animator.avatar.isValid || !animator.avatar.isHuman ||
                !agent || !ai)
            {
                Debug.LogError($"LX GAME: '{prefab.name}' must have a valid Humanoid Animator, NavMeshAgent and configured LXPedestrianAI. The character was removed.", person);
                Destroy(person);
                continue;
            }

            if (!agent.isOnNavMesh && NavMesh.SamplePosition(person.transform.position,
                out NavMeshHit safeHit, navMeshSampleRadius, NavMesh.AllAreas))
                person.transform.position = safeHit.position;

            spawned++;
        }

        Debug.Log($"LX GAME: Spawned {spawned}/{pedestrianCount} rigged pedestrian characters.", this);
    }
}
