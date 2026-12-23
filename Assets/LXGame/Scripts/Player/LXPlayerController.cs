using UnityEngine;

[RequireComponent(typeof(CharacterController))]
public class LXPlayerController : MonoBehaviour
{
    [Header("Movement")]
    [SerializeField] private float walkSpeed = 4.5f;
    [SerializeField] private float sprintSpeed = 7f;
    [SerializeField] private float gravity = -20f;
    [SerializeField] private float jumpHeight = 1.2f;
    [SerializeField] private Transform cameraTransform;

    private CharacterController controller;
    private float verticalVelocity;

    private void Awake()
    {
        controller = GetComponent<CharacterController>();
        if (Camera.main != null && cameraTransform == null)
            cameraTransform = Camera.main.transform;
        if (FindObjectOfType<LXMobileControls>() == null)
            new GameObject("LX Mobile Controls").AddComponent<LXMobileControls>();
    }

    private void Update()
    {
        Vector2 input = new Vector2(Input.GetAxisRaw("Horizontal"), Input.GetAxisRaw("Vertical"));
        bool jumpPressed = Input.GetButtonDown("Jump");
        bool sprinting = Input.GetKey(KeyCode.LeftShift);

        if (Application.isMobilePlatform)
        {
            if (LXMobileControls.Move.sqrMagnitude > 0.001f)
                input = LXMobileControls.Move;
            jumpPressed |= LXMobileControls.JumpPressed;
            sprinting |= LXMobileControls.SprintHeld;
        }

        input = Vector2.ClampMagnitude(input, 1f);
        Vector3 forward = cameraTransform ? cameraTransform.forward : transform.forward;
        Vector3 right = cameraTransform ? cameraTransform.right : transform.right;
        forward.y = 0f;
        right.y = 0f;
        forward.Normalize();
        right.Normalize();

        Vector3 move = forward * input.y + right * input.x;
        float speed = sprinting ? sprintSpeed : walkSpeed;

        if (controller.isGrounded && verticalVelocity < 0f)
            verticalVelocity = -2f;
        if (controller.isGrounded && jumpPressed)
            verticalVelocity = Mathf.Sqrt(jumpHeight * -2f * gravity);

        verticalVelocity += gravity * Time.deltaTime;
        Vector3 velocity = move * speed;
        velocity.y = verticalVelocity;
        controller.Move(velocity * Time.deltaTime);

        if (move.sqrMagnitude > 0.01f)
        {
            Quaternion facing = Quaternion.LookRotation(move);
            transform.rotation = Quaternion.Slerp(transform.rotation, facing, 12f * Time.deltaTime);
        }
    }
}
