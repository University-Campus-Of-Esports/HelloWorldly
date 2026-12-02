## Choosing containers

Use `TArray` for ordered values and `TMap` for key-value lookup. Prefer the container that makes the question your code asks obvious.

```cpp-static
#include "Containers/Array.h"
#include "Containers/Map.h"

TArray<FString> Items = { TEXT("Key"), TEXT("Potion") };
TMap<FName, int32> Counts;
Counts.Add(FName(TEXT("Potion")), 3);
UE_LOG(LogTemp, Display, TEXT("Items: %d, potions: %d"), Items.Num(), Counts[FName(TEXT("Potion"))]);
```

Add an item or change the count. The runner focuses on the values; Unreal provides the full container implementation.
