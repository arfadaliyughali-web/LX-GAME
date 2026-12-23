using UnityEngine;

[CreateAssetMenu(menuName = "LX GAME/Mission", fileName = "NewMission")]
public class LXMission : ScriptableObject
{
    public string missionId = "mission_001";
    public string missionTitle = "A New Beginning";
    [TextArea(2, 5)] public string description = "Explore the city and reach the marked location.";
    public int rewardCredits = 100;
}
