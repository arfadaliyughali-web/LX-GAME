using UnityEngine;

/// <summary>
/// Lightweight touch controls for the first Android prototype.
/// Left side: virtual movement pad. Right side: drag to rotate camera.
/// Bottom-right buttons: jump and sprint.
/// This uses OnGUI for a dependency-free prototype; replace with polished Canvas UI later.
/// </summary>
public class LXMobileControls : MonoBehaviour
{
    public static Vector2 Move { get; private set; }
    public static Vector2 LookDelta { get; private set; }
    public static bool JumpPressed { get; private set; }
    public static bool SprintHeld { get; private set; }

    [SerializeField] private float joystickRadius = 85f;
    [SerializeField] private float lookSensitivity = 0.18f;

    private int moveFinger = -1;
    private int lookFinger = -1;
    private Vector2 moveOrigin;
    private Vector2 movePoint;
    private Rect jumpRect;
    private Rect sprintRect;
    private GUIStyle buttonStyle;

    private void Update()
    {
        JumpPressed = false;
        LookDelta = Vector2.zero;
        SprintHeld = false;

        if (Input.touchCount == 0)
        {
            moveFinger = -1;
            lookFinger = -1;
            Move = Vector2.zero;
            return;
        }

        for (int i = 0; i < Input.touchCount; i++)
        {
            Touch touch = Input.GetTouch(i);
            Vector2 point = new Vector2(touch.position.x, Screen.height - touch.position.y);

            if (touch.phase == TouchPhase.Began)
            {
                if (point.x < Screen.width * 0.48f && moveFinger == -1)
                {
                    moveFinger = touch.fingerId;
                    moveOrigin = point;
                    movePoint = point;
                }
                else if (point.x >= Screen.width * 0.48f && lookFinger == -1 &&
                         point.y < Screen.height - 170f)
                {
                    lookFinger = touch.fingerId;
                }
            }

            if (touch.fingerId == moveFinger)
            {
                if (touch.phase == TouchPhase.Ended || touch.phase == TouchPhase.Canceled)
                {
                    moveFinger = -1;
                    Move = Vector2.zero;
                }
                else
                {
                    movePoint = point;
                    Move = Vector2.ClampMagnitude((movePoint - moveOrigin) / joystickRadius, 1f);
                }
            }

            if (touch.fingerId == lookFinger)
            {
                if (touch.phase == TouchPhase.Moved)
                    LookDelta = touch.deltaPosition * lookSensitivity;
                if (touch.phase == TouchPhase.Ended || touch.phase == TouchPhase.Canceled)
                    lookFinger = -1;
            }
        }
    }

    private void OnGUI()
    {
        if (buttonStyle == null)
        {
            buttonStyle = new GUIStyle(GUI.skin.button);
            buttonStyle.fontSize = Mathf.Max(16, Screen.height / 45);
            buttonStyle.fontStyle = FontStyle.Bold;
        }

        float size = Mathf.Clamp(Screen.height * 0.09f, 58f, 100f);
        jumpRect = new Rect(Screen.width - size * 1.35f, Screen.height - size * 2.55f, size, size);
        sprintRect = new Rect(Screen.width - size * 2.45f, Screen.height - size * 1.45f, size * 1.8f, size * 0.75f);

        if (GUI.Button(jumpRect, "JUMP", buttonStyle))
            JumpPressed = true;

        SprintHeld = GUI.RepeatButton(sprintRect, "SPRINT", buttonStyle);

        if (moveFinger != -1)
        {
            Rect baseRect = new Rect(moveOrigin.x - joystickRadius, moveOrigin.y - joystickRadius,
                joystickRadius * 2f, joystickRadius * 2f);
            GUI.Box(baseRect, "");
            GUI.Box(new Rect(movePoint.x - 24f, movePoint.y - 24f, 48f, 48f), "");
        }
        else
        {
            GUI.Box(new Rect(24f, Screen.height - 190f, 150f, 150f), "MOVE");
        }
    }
}
