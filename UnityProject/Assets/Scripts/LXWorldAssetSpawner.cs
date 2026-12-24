using UnityEngine;

public sealed class LXWorldAssetSpawner : MonoBehaviour
{
    [System.Serializable] public class Landmark
    {
        public string displayName;
        public GameObject productionPrefab;
        public Vector3 position;
        public Vector3 rotation;
        [Min(.01f)] public float scale = 1f;
    }

    [Header("Use complete, optimized 3D prefabs — no runtime box placeholders")]
    [SerializeField] Landmark[] landmarks;
    [SerializeField] Transform worldRoot;

    void Start()
    {
        Transform root = worldRoot ? worldRoot : transform;
        foreach (Landmark item in landmarks)
        {
            if (!item.productionPrefab)
            {
                Debug.LogWarning($"LX GAME: Missing production model for {item.displayName}. Import and assign its FBX/GLB prefab.", this);
                continue;
            }
            GameObject instance = Instantiate(item.productionPrefab, item.position,
                Quaternion.Euler(item.rotation), root);
            instance.name = item.displayName;
            instance.transform.localScale *= item.scale;
        }
    }
}
