## Ready for Unreal

Unreal combines standard C++ with reflection macros, engine types and `UE_LOG`. Understanding functions, containers and ownership makes those additions easier to read.

```cpp
int32 lives = 3;
UE_LOG(LogTemp, Display, TEXT("C++ value ready for an Actor: %d"), lives);
```

Next, the Unreal course will add `AActor`, `UPROPERTY` and lifecycle methods.
