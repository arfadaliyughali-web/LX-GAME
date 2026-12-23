# LX GAME — Vehicle Entry and Driving

This prototype adds a basic enter/drive/exit loop.

## Unity setup
1. Add a Rigidbody and a Collider to a vehicle GameObject.
2. Add `LXVehicleController` to that same GameObject.
3. Add `LXVehicleInteraction` to the player GameObject.
4. Keep the vehicle collider sized to the vehicle body. A Box Collider is enough for the first test.
5. Press **E** near the vehicle to enter, then use **WASD / arrow keys** to drive and **Space** to brake. Press **E** again to exit.

## Android prototype controls
- Use the left movement pad to steer and accelerate/reverse.
- Hold **BRAKE** while driving to slow down.
- Tap **ACTION** to enter or exit when close to a vehicle.

## Important
This is a first-pass arcade vehicle prototype, not a finished car simulation. It has not yet been compiled or tested in Unity, and the repository does not yet contain a finished vehicle prefab or an Android APK. Add vehicle prefabs and test the enter/exit positions in a Unity scene before treating this feature as production-ready.
