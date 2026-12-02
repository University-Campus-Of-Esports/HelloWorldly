## Notify, do not hard-code

Events let one component publish a change while many listeners react. Always unsubscribe when the listener is destroyed.

```csharp-static
using System;
using UnityEngine;

Action<int> scoreChanged = score => Debug.Log($"Score event: {score}");
scoreChanged?.Invoke(100);
```

Try changing the payload. `UnityEvent` is the Inspector-friendly alternative when designers need to wire responses without code.
