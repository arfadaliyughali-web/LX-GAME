using UnityEngine;
using UnityEngine.InputSystem;

[RequireComponent(typeof(CharacterController))]
public sealed class LXThirdPersonController : MonoBehaviour
{
    [Header("Movement")]
    [SerializeField] float walkSpeed = 4.2f;
    [SerializeField] float runSpeed = 7.2f;
    [SerializeField] float jumpHeight = 1.25f;
    [SerializeField] float gravity = -22f;
    [SerializeField] Transform cameraTransform;
    [Header("Animation")]
    [SerializeField] Animator animator;
    CharacterController controller;
    Vector3 verticalVelocity;
    Vector2 moveInput;
    bool sprinting;
    bool jumpQueued;

    void Awake() => controller = GetComponent<CharacterController>();

    void Update()
    {
        ReadInput();
        Vector3 forward = cameraTransform ? cameraTransform.forward : transform.forward;
        Vector3 right = cameraTransform ? cameraTransform.right : transform.right;
        forward.y = 0; right.y = 0;
        forward.Normalize(); right.Normalize();
        Vector3 move = forward * moveInput.y + right * moveInput.x;
        if (move.sqrMagnitude > 1f) move.Normalize();

        if (controller.isGrounded && verticalVelocity.y < 0) verticalVelocity.y = -2f;
        if (jumpQueued && controller.isGrounded)
            verticalVelocity.y = Mathf.Sqrt(jumpHeight * -2f * gravity);
        jumpQueued = false;
        verticalVelocity.y += gravity * Time.deltaTime;

        float speed = sprinting ? runSpeed : walkSpeed;
        controller.Move((move * speed + verticalVelocity) * Time.deltaTime);
        if (move.sqrMagnitude > .01f)
        {
            Quaternion target = Quaternion.LookRotation(move, Vector3.up);
            transform.rotation = Quaternion.Slerp(transform.rotation, target, 14f * Time.deltaTime);
        }
        if (animator)
        {
            animator.SetFloat("MoveSpeed", move.magnitude * (sprinting ? 1.7f : 1f), .12f, Time.deltaTime);
            animator.SetBool("Grounded", controller.isGrounded);
            animator.SetFloat("VerticalSpeed", verticalVelocity.y);
        }
    }

    void ReadInput()
    {
        moveInput = Vector2.zero;
        sprinting = false;
        if (Keyboard.current != null)
        {
            if (Keyboard.current.wKey.isPressed || Keyboard.current.upArrowKey.isPressed) moveInput.y += 1;
            if (Keyboard.current.sKey.isPressed || Keyboard.current.downArrowKey.isPressed) moveInput.y -= 1;
            if (Keyboard.current.dKey.isPressed || Keyboard.current.rightArrowKey.isPressed) moveInput.x += 1;
            if (Keyboard.current.aKey.isPressed || Keyboard.current.leftArrowKey.isPressed) moveInput.x -= 1;
            sprinting = Keyboard.current.leftShiftKey.isPressed;
            if (Keyboard.current.spaceKey.wasPressedThisFrame) jumpQueued = true;
        }
        if (Gamepad.current != null)
        {
            moveInput = Gamepad.current.leftStick.ReadValue();
            sprinting |= Gamepad.current.leftStickButton.isPressed;
            if (Gamepad.current.buttonSouth.wasPressedThisFrame) jumpQueued = true;
        }
    }
}
