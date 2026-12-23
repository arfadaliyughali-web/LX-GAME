#if UNITY_EDITOR
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;
using System.IO;

public static class LXProjectSetup
{
    [MenuItem("LXPHERE/Create Prototype Scene")]
    public static void CreatePrototypeScene()
    {
        const string folder = "Assets/LXGame/Scenes";
        if (!Directory.Exists(folder)) Directory.CreateDirectory(folder);
        Scene scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
        GameObject bootstrap = new GameObject("LX GAME - Prototype Bootstrap");
        bootstrap.AddComponent<LXPrototypeBootstrap>();
        GameObject ground = GameObject.CreatePrimitive(PrimitiveType.Plane);
        ground.name = "LX City Ground";
        ground.transform.position = new Vector3(0f, -0.22f, 0f);
        ground.transform.localScale = new Vector3(25f, 1f, 25f);
        const string scenePath = "Assets/LXGame/Scenes/Main.unity";
        EditorSceneManager.SaveScene(scene, scenePath);
        EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(scenePath, true) };
        AssetDatabase.SaveAssets();
        Debug.Log("LX GAME prototype scene created at " + scenePath);
    }
}
#endif
