# LX GAME — Interactive Landmark Interiors

The city generator now attaches a prototype interior system to:
- LX Mall
- LXPHERE Headquarters
- LX Hotel
- LX Hospital
- LX Stadium

## How to test
1. Open the Unity project and run a scene containing an active LXCityGenerator.
2. Ensure the player has a CharacterController and the classic Input Manager is enabled.
3. Walk close to one of the named landmark buildings.
4. Press **E** when the on-screen prompt appears to enter.
5. Press **E** near the interior centre/exit prompt to return outside.

## Prototype limitations
- Interior rooms are simple placeholder geometry generated at runtime.
- All interiors currently share a generic reception/service-room layout.
- The interaction uses keyboard E; mobile touch interaction is not yet implemented.
- Interior geometry, doors, elevators, room-specific services, NPCs and gameplay interactions remain future work.
- The prototype teleports the player to a separate interior area; it is not a seamless building transition.

Next upgrade: create distinct room layouts and interactions for each landmark, then add mobile interaction controls.
