using UnityEngine;
using UnityEngine.InputSystem;

/// <summary>
/// Reusable enter/exit interaction for a building prefab.
/// Assign real exterior/interior door anchors and an interior root.
/// Place this component on the building prefab or a dedicated door trigger.
/// </summary>
[DisallowMultipleComponent]
public sealed class LXBuildingEntry : MonoBehaviour
{
    [Header("Door anchors")]
    [SerializeField] Transform exteriorEntryPoint;
    [SerializeField] Transform interiorExitPoint;
    [SerializeField] Transform interiorRoot;
    [Header("Interaction")]
    [SerializeField, Min(0.5f)] float interactionDistance = 2.4f;
    [SerializeField] string playerTag = "Player";
    [SerializeField] Key interactionKey = Key.E;

    Transform player;
    CharacterController characterController;
    bool playerInside;
    bool keyWasDown;

    void Start()
    {
        if (interiorRoot) interiorRoot.gameObject.SetActive(false);
        GameObject foundPlayer = GameObject.FindGameObjectWithTag(playerTag);
        if (foundPlayer) RegisterPlayer(foundPlayer.transform);
    }

    void Update()
    {
        if (!player && Keyboard.current != null && Keyboard.current[interactionKey].wasPressedThisFrame)
        {
            GameObject found = GameObject.FindGameObjectWithTag(playerTag);
            if (found) RegisterPlayer(found.transform);
        }

        if (!player || Keyboard.current == null) return;
        bool down = Keyboard.current[interactionKey].isPressed;
        bool pressed = down && !keyWasDown;
        keyWasDown = down;
        if (!pressed) return;

        Transform activeDoor = playerInside ? interiorExitPoint : exteriorEntryPoint;
        if (!activeDoor || Vector3.Distance(player.position, activeDoor.position) > interactionDistance) return;
        if (playerInside) ExitBuilding();
        else EnterBuilding();
    }

    void RegisterPlayer(Transform target)
    {
        player = target;
        characterController = target.GetComponent<CharacterController>();
    }

    void EnterBuilding()
    {
        if (!interiorRoot || !interiorExitPoint || !player) return;
        interiorRoot.gameObject.SetActive(true);
        MovePlayer(interiorExitPoint);
        playerInside = true;
    }

    void ExitBuilding()
    {
        if (!exteriorEntryPoint || !player) return;
        MovePlayer(exteriorEntryPoint);
        playerInside = false;
        if (interiorRoot) interiorRoot.gameObject.SetActive(false);
    }

    void MovePlayer(Transform destination)
    {
        if (characterController) characterController.enabled = false;
        player.SetPositionAndRotation(destination.position, destination.rotation);
        if (characterController) characterController.enabled = true;
    }

    void OnDrawGizmosSelected()
    {
        Gizmos.color = Color.cyan;
        if (exteriorEntryPoint) Gizmos.DrawWireSphere(exteriorEntryPoint.position, interactionDistance);
        if (interiorExitPoint) Gizmos.DrawWireSphere(interiorExitPoint.position, interactionDistance);
    }
}
