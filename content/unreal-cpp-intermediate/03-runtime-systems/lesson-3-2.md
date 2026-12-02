## Timers and delegates

Timers schedule delayed or repeated callbacks without polling each frame. A delegate stores the callable that the timer invokes.

```cpp
int32 WaveNumber = 3;
float DelaySeconds = 2.0f;
UE_LOG(LogTemp, Display, TEXT("Wave %d scheduled in %f seconds"), WaveNumber, DelaySeconds);
```

In Unreal, pass a `FTimerDelegate` to `GetWorldTimerManager()`. Change the wave or delay and read the planned action here.
