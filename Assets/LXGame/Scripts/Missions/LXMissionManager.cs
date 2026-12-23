using UnityEngine;
using UnityEngine.Events;

public class LXMissionManager : MonoBehaviour
{
    [SerializeField] private LXMission startingMission;
    public UnityEvent<LXMission> onMissionStarted;
    public UnityEvent<LXMission> onMissionCompleted;

    public LXMission ActiveMission { get; private set; }

    private void Start()
    {
        if (startingMission != null) StartMission(startingMission);
    }

    public void StartMission(LXMission mission)
    {
        if (mission == null) return;
        ActiveMission = mission;
        onMissionStarted?.Invoke(mission);
        Debug.Log("LX GAME mission started: " + mission.missionTitle);
    }

    public void CompleteActiveMission()
    {
        if (ActiveMission == null) return;
        LXMission completed = ActiveMission;
        ActiveMission = null;
        onMissionCompleted?.Invoke(completed);
        Debug.Log("Mission completed: " + completed.missionTitle +
                  " | Reward: " + completed.rewardCredits);
    }
}
