## Positions and rotations

`Vector3` stores three related numbers. `Quaternion` stores a rotation. Multiply a direction by speed to describe movement, then log the result.

```csharp-static
using UnityEngine;

Vector3 direction = new Vector3(1f, 0f, 0.5f);
float speed = 4f;
Vector3 step = direction * speed;
Quaternion facing = Quaternion.Euler(0f, 45f, 0f);
Debug.Log($"Step: {step}, facing: {facing}");
```

Try changing the direction and speed. The browser runner reports the values; Unity would apply them to a Transform.
