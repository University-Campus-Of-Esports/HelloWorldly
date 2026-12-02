## Pass collaborators explicitly

Dependency injection means a class receives what it needs rather than constructing hidden global state. Small interfaces make test doubles easy.

```csharp-static
using UnityEngine;

string GetSpawnPoint() => "ArenaStart";
string spawn = GetSpawnPoint();
Debug.Log($"Spawn service returned: {spawn}");
```

Replace the function with another provider and keep the caller unchanged. That separation is the goal.
