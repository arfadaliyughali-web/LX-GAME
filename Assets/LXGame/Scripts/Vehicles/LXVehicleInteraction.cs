using UnityEngine;
[RequireComponent(typeof(CharacterController))]
public class LXVehicleInteraction : MonoBehaviour
{
    [SerializeField] private float interactionRange=4f;
    [SerializeField] private KeyCode interactKey=KeyCode.E, brakeKey=KeyCode.Space;
    private CharacterController character;
    private LXPlayerController playerController;
    private Renderer[] playerRenderers;
    private LXVehicleController nearbyVehicle, currentVehicle;
    private LXThirdPersonCamera followCamera;
    private bool IsDriving => currentVehicle!=null;
    private void Awake()
    {
        character=GetComponent<CharacterController>(); playerController=GetComponent<LXPlayerController>();
        playerRenderers=GetComponentsInChildren<Renderer>(true);
        if(Camera.main!=null) followCamera=Camera.main.GetComponent<LXThirdPersonCamera>();
    }
    private void Update()
    {
        if(IsDriving)
        {
            Vector2 input; bool brake, exitPressed;
            if(Application.isMobilePlatform) { input=LXMobileControls.Move; brake=LXMobileControls.SprintHeld; exitPressed=LXMobileControls.InteractPressed; }
            else { input=new Vector2(Input.GetAxisRaw("Horizontal"),Input.GetAxisRaw("Vertical")); brake=Input.GetKey(brakeKey); exitPressed=Input.GetKeyDown(interactKey); }
            currentVehicle.SetDriveInput(input,brake);
            if(exitPressed) ExitVehicle();
            return;
        }
        FindNearbyVehicle();
        bool enterPressed=Application.isMobilePlatform?LXMobileControls.InteractPressed:Input.GetKeyDown(interactKey);
        if(nearbyVehicle!=null && enterPressed) EnterVehicle();
    }
    private void FindNearbyVehicle()
    {
        nearbyVehicle=null; float bestDistance=interactionRange;
        foreach(LXVehicleController vehicle in FindObjectsOfType<LXVehicleController>())
        {
            if(vehicle==null || vehicle.IsDriven) continue;
            float distance=Vector3.Distance(transform.position,vehicle.transform.position);
            if(distance<bestDistance) { bestDistance=distance; nearbyVehicle=vehicle; }
        }
    }
    private void EnterVehicle()
    {
        currentVehicle=nearbyVehicle; nearbyVehicle=null; currentVehicle.SetDriven(true);
        if(playerController!=null) playerController.enabled=false;
        character.enabled=false; foreach(Renderer item in playerRenderers) item.enabled=false;
        transform.position=currentVehicle.transform.position+Vector3.up*1.5f;
        if(followCamera!=null) followCamera.Target=currentVehicle.transform;
    }
    private void ExitVehicle()
    {
        Transform vehicle=currentVehicle.transform;
        Vector3 exitPosition=vehicle.position-vehicle.forward*2.2f+Vector3.up*0.8f;
        currentVehicle.SetDriven(false); currentVehicle=null; transform.position=exitPosition;
        character.enabled=true; if(playerController!=null) playerController.enabled=true;
        foreach(Renderer item in playerRenderers) item.enabled=true;
        if(followCamera!=null) followCamera.Target=transform;
    }
    private void OnGUI()
    {
        string message=IsDriving?"ACTION: EXIT VEHICLE":nearbyVehicle!=null?"ACTION: ENTER VEHICLE":"";
        if(string.IsNullOrEmpty(message)) return;
        GUIStyle style=new GUIStyle(GUI.skin.box); style.fontSize=Mathf.Max(15,Screen.height/48); style.alignment=TextAnchor.MiddleCenter;
        GUI.Box(new Rect(Screen.width*0.5f-150f,Screen.height-115f,300f,48f),message,style);
    }
}