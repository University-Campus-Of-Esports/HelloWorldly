## Reflection and capability contracts

`UFUNCTION` exposes callable behaviour to reflection and Blueprints. An Unreal interface describes a capability that different classes can implement.

```cpp-static
#include "UObject/Interface.h"

UINTERFACE(BlueprintType)
class UInteractable : public UInterface { GENERATED_BODY() };

UFUNCTION()
void Interact() { UE_LOG(LogTemp, Display, TEXT("Interact called")); }

Interact();
```

Try changing the log message. Keep interfaces small: one capability is easier to discover and test.
