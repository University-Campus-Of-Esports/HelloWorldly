## Focused Actor components

An `UActorComponent` owns one slice of behaviour. `UPROPERTY` makes references visible to Unreal's reflection and lifetime systems.

```cpp-static
#include "Components/ActorComponent.h"

UCLASS(ClassGroup=(Gameplay))
class UStaminaComponent : public UActorComponent
{
    GENERATED_BODY()
public:
    UPROPERTY(EditAnywhere) float MaxStamina = 100.0f;
    void Report() { UE_LOG(LogTemp, Display, TEXT("Max stamina: %f"), MaxStamina); }
};

// An Actor creates and owns this component in a real Unreal project.
```

Change `MaxStamina` and run it. The browser simulates the log; Unreal would attach the component to an Actor.
