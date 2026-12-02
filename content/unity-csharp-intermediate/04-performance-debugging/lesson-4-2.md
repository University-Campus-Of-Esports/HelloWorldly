## Useful diagnostics

Use normal logs for milestones, warnings for recoverable problems and errors for broken assumptions. Include the value and context.

```csharp-static
using UnityEngine;

int ammo = -1;
if (ammo < 0) Debug.LogWarning($"Ammo was invalid: {ammo}");
else Debug.Log($"Ammo ready: {ammo}");
Debug.LogError("Example error: replace this with a real failure condition");
```

Change `ammo` to see the warning branch. Remove the example error once you understand the levels.
