## Validate at the boundary

Use `ensure` for an unexpected but recoverable condition and `check` when continuing would be unsafe. Validate input before storing it.

```cpp-static
int32 Score = -5;
if (Score < 0)
{
    UE_LOG(LogTemp, Warning, TEXT("Rejected score: %d"), Score);
    Score = 0;
}
UE_LOG(LogTemp, Display, TEXT("Validated score: %d"), Score);
```

Try a positive score. The boundary turns invalid input into a clear, safe value.
