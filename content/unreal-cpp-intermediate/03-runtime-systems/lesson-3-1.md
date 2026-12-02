## Tick with a reason

`Tick(float DeltaSeconds)` is useful for continuous behaviour, but it has a cost. Scale movement by `DeltaSeconds` and disable ticking when idle.

```cpp
float Speed = 240.0f;
float DeltaSeconds = 0.016f;
float Step = Speed * DeltaSeconds;
UE_LOG(LogTemp, Display, TEXT("Tick step: %f cm"), Step);
```

Change the frame time to simulate a different frame rate. The distance remains proportional to elapsed time.
