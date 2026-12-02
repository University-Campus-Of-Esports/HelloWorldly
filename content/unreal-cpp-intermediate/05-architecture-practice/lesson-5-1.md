## Give services a home

Subsystems provide lifecycle-aware owners for shared services such as an inventory or analytics gateway. Actors then request the service instead of owning global state.

```cpp
FString ServiceName = TEXT("InventorySubsystem");
bool bAvailable = true;
UE_LOG(LogTemp, Display, TEXT("%s available: %s"), *ServiceName, bAvailable ? TEXT("yes") : TEXT("no"));
```

Change the availability flag and consider how callers should respond when a subsystem is unavailable.
