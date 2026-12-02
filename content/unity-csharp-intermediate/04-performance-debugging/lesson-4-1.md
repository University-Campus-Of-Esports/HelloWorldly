## Measure before tuning

The Profiler shows CPU, rendering, memory and garbage-collection costs. Avoid creating temporary objects in a hot loop unless measurement supports it.

```csharp
using UnityEngine;

int enemiesChecked = 24;
float milliseconds = 0.42f;
Debug.Log($"Checked {enemiesChecked} enemies in {milliseconds} ms");
```

Change the values to practise reading a measurement. In the editor, use the Profiler to replace guesses with evidence.
