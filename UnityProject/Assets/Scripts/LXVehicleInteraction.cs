using UnityEngine;
using UnityEngine.InputSystem;

/// <summary>
/// Add to the player. Press E near a configured vehicle to enter; press E again to exit.
/// The vehicle needs an LXVehicleController and assigned seat/camera/exit transforms.
/// </summary>
[RequireComponent(typeof(CharacterController))]
public sealed class LXVehicleInteraction : MonoBehaviour
{
    [Header("References")]
    [SerializeField] LXThirdPersonController playerController;
    [SerializeField] LXOrbitFollowCamera followCamera;
    [SerializeField] Transform vehicleCameraTarget;
    [Header("Interaction")]
    [SerializeField] float enterDistance = 3.2f;
    [SerializeField] float exitDistance = 2.2f;
    [SerializeField] Key interactKey = Key.E;

    CharacterController character;
    LXVehicleController currentVehicle;
    Transform currentExitPoint;
    bool inVehicle;

    void Awake()
    {
        character = GetComponent<CharacterController>();
        if (!playerController) playerController = GetComponent<LXThirdPersonController>();
    }

    void Update()
    {
        if (Keyboard.current == null || !Keyboard.current[interactKey].wasPressedThisFrame)
            return;

        if (inVehicle) ExitVehicle();
        else TryEnterVehicle();
    }

    void TryEnterVehicle()
    {
        Collider[] hits = Physics.OverlapSphere(transform.position, enterDistance);
        LXVehicleController nearest = null;
        float nearestDistance = float.MaxValue;

        foreach (Collider hit in hits)
        {
            LXVehicleController candidate = hit.GetComponentInParent<LXVehicleController>();
            if (!candidate || !candidate.isActiveAndEnabled) continue;
            float distance = Vector3.Distance(transform.position, candidate.transform.position);
            if (distance < nearestDistance)
            {
                nearest = candidate;
                nearestDistance = distance;
            }
        }

        if (!nearest) return;
        Transform seat = nearest.transform.Find("DriverSeat");
        Transform exit = nearest.transform.Find("ExitPoint");
        Transform cameraTarget = nearest.transform.Find("VehicleCameraTarget");
        if (!seat || !exit || !cameraTarget)
        {
            Debug.LogWarning("LX GAME: Vehicle needs DriverSeat, ExitPoint and VehicleCameraTarget child transforms.", nearest);
            return;
        }

        currentVehicle = nearest;
        currentExitPoint = exit;
        vehicleCameraTarget = cameraTarget;
        transform.SetPositionAndRotation(seat.position, seat.rotation);
        character.enabled = false;
        if (playerController) playerController.enabled = false;
        currentVehicle.enabled = true;
        inVehicle = true;
        if (followCamera) followCamera.SetTarget(vehicleCameraTarget);
    }

    void ExitVehicle()
    {
        if (!currentVehicle || !currentExitPoint) return;
        currentVehicle.enabled = false;
        transform.SetPositionAndRotation(currentExitPoint.position, currentExitPoint.rotation);
        character.enabled = true;
        if (playerController) playerController.enabled = true;
        inVehicle = false;
        currentVehicle = null;
        currentExitPoint = null;
        if (followCamera) followCamera.SetTarget(transform);
    }

    void OnDrawGizmosSelected()
    {
        Gizmos.color = new Color(0.1f, 0.65f, 1f, 0.8f);
        Gizmos.DrawWireSphere(transform.position, enterDistance);
    }
}
