## Small contracts

An interface names a capability. A health system can damage anything that implements `IDamageable`, without knowing its concrete class.

```csharp-static
using UnityEngine;

public interface IDamageable { void TakeDamage(int amount); }
public class TrainingTarget : IDamageable
{
    public void TakeDamage(int amount) => Debug.Log($"Target took {amount} damage");
}

var target = new TrainingTarget();
target.TakeDamage(10);
```

Composition keeps each component focused. Try changing the amount or adding another implementation with the same contract.
