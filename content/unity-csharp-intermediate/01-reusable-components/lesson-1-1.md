## Inspector-friendly fields

`[SerializeField]` keeps a field private to C# while exposing it for tuning. `[Header]` groups related controls and `[Range]` communicates safe limits.

```csharp
using UnityEngine;

public class EnemyTuning : MonoBehaviour
{
    [Header("Movement")]
    [SerializeField, Range(0f, 10f)] private float moveSpeed = 3.5f;

    private void Start()
    {
        Debug.Log($"Configured speed: {moveSpeed}");
    }
}
```

Change `moveSpeed`, run the example and observe the value. In a real project, `OnValidate` can warn when a value is unsafe before play mode.
