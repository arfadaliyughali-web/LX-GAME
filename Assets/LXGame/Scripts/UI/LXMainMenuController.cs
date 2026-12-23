using UnityEngine;
using UnityEngine.SceneManagement;

public class LXMainMenuController : MonoBehaviour
{
    [SerializeField] private string gameplaySceneName = "Main";

    public void StartGame()
    {
        SceneManager.LoadScene(gameplaySceneName);
    }

    public void QuitGame()
    {
        Application.Quit();
#if UNITY_EDITOR
        UnityEditor.EditorApplication.isPlaying = false;
#endif
    }
}
