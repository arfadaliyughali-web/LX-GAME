using System.Collections;
using UnityEngine;

/// <summary>
/// Finds generated LX landmark structures and equips them with enterable interiors.
/// Place this component on the same GameObject as LXCityGenerator.
/// </summary>
public class LXLandmarkInteriorBinder : MonoBehaviour
{
    private IEnumerator Start()
    {
        // Wait for the city generator's Start method to create the landmark objects.
        yield return null;
        yield return null;

        Bind("LX Mall - Main Structure", "LX Mall", new Vector3(0f, -500f, 0f));
        Bind("LXPHERE HQ - Tower", "LXPHERE Headquarters", new Vector3(0f, -530f, 0f));
        Bind("LX Hotel - Building", "LX Hotel", new Vector3(0f, -560f, 0f));
        Bind("LX Hospital - Main Wing", "LX Hospital", new Vector3(0f, -590f, 0f));
        Bind("LX Stadium - Outer Stand", "LX Stadium", new Vector3(0f, -620f, 0f));
    }

    private void Bind(string objectName, string displayName, Vector3 offset)
    {
        GameObject landmark = GameObject.Find(objectName);
        if (landmark == null) return;

        LXLandmarkInterior interior = landmark.GetComponent<LXLandmarkInterior>();
        if (interior == null) interior = landmark.AddComponent<LXLandmarkInterior>();
        interior.Configure(displayName, offset);
    }
}
