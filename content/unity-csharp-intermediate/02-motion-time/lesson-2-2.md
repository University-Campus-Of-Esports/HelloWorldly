## Frame-independent movement

`Update` is good for input and visual decisions. `FixedUpdate` is tied to the physics timestep. Scale per-second movement by `Time.deltaTime` so different frame rates cover the same distance.

```csharp-static
using UnityEngine;

float speed = 6f;
float deltaTime = 0.02f;
float distanceThisStep = speed * deltaTime;
Debug.Log($"Physics step distance: {distanceThisStep}");
```

Change `deltaTime` to simulate a different timestep and compare the output.
