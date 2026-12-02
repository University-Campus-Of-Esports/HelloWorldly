## Persistent data boundaries

`USaveGame` should contain player progress, not transient pointers or frame state. Validate before saving and log a small payload for diagnosis.

```cpp
int32 UnlockedLevel = 4;
FString Profile = TEXT("Student");
UE_LOG(LogTemp, Display, TEXT("Saving %s at level %d"), *Profile, UnlockedLevel);
```

Change the level and profile. In Unreal, a concrete `USaveGame` subclass would hold these fields and the save system would serialise it.
