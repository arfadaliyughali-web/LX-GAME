using UnityEngine;
[RequireComponent(typeof(CharacterController))]
public class LXPlayerController : MonoBehaviour
{
    [SerializeField] private float walkSpeed=4.5f, sprintSpeed=7f, gravity=-20f, jumpHeight=1.2f;
    [SerializeField] private Transform cameraTransform;
    private CharacterController controller;
    private float verticalVelocity;
    private void Awake()
    {
        controller=GetComponent<CharacterController>();
        if(Camera.main!=null && cameraTransform==null) cameraTransform=Camera.main.transform;
        if(FindObjectOfType<LXMobileControls>()==null) new GameObject("LX Mobile Controls").AddComponent<LXMobileControls>();
    }
    private void Update()
    {
        Vector2 input; bool jumpPressed, sprinting;
        if(Application.isMobilePlatform) { input=LXMobileControls.Move; jumpPressed=LXMobileControls.JumpPressed; sprinting=LXMobileControls.SprintHeld; }
        else { input=new Vector2(Input.GetAxisRaw("Horizontal"),Input.GetAxisRaw("Vertical")); jumpPressed=Input.GetButtonDown("Jump"); sprinting=Input.GetKey(KeyCode.LeftShift); }
        input=Vector2.ClampMagnitude(input,1f);
        Vector3 forward=cameraTransform?cameraTransform.forward:transform.forward;
        Vector3 right=cameraTransform?cameraTransform.right:transform.right;
        forward.y=0f; right.y=0f; forward.Normalize(); right.Normalize();
        Vector3 move=forward*input.y+right*input.x;
        if(controller.isGrounded && verticalVelocity<0f) verticalVelocity=-2f;
        if(controller.isGrounded && jumpPressed) verticalVelocity=Mathf.Sqrt(jumpHeight*-2f*gravity);
        verticalVelocity+=gravity*Time.deltaTime;
        Vector3 velocity=move*(sprinting?sprintSpeed:walkSpeed); velocity.y=verticalVelocity;
        controller.Move(velocity*Time.deltaTime);
        if(move.sqrMagnitude>0.01f) transform.rotation=Quaternion.Slerp(transform.rotation,Quaternion.LookRotation(move),12f*Time.deltaTime);
    }
}