## Vectors and safe maths

`FVector` is used for positions and directions. `FMath` provides readable helpers such as `Clamp`.

```cpp-static
#include "Math/Vector.h"

FVector start(2.0f, 0.0f, 1.0f);
FVector end(8.0f, 0.0f, 1.0f);
float distance = (end - start).Size();
float damage = FMath::Clamp(135.0f, 0.0f, 100.0f);
UE_LOG(LogTemp, Display, TEXT("Distance: %f, clamped damage: %f"), distance, damage);
```

Change either vector or the clamp limits and predict the output.
