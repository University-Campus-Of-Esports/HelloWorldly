## Focused Output Log messages

Give each message a category and useful context. Verbosity lets you filter routine detail from warnings and errors.

```cpp
int32 Health = 72;
UE_LOG(LogTemp, Display, TEXT("Player health: %d"), Health);
UE_LOG(LogTemp, Warning, TEXT("Low health threshold reached: %d"), Health);
```

Change `Health` to 100 and compare the two messages. In a real module, define a named log category instead of relying on `LogTemp`.
