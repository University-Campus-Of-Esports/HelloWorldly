## Explicit gameplay modes

A state machine makes allowed modes and transitions visible. It is clearer than several booleans that can contradict each other.

```csharp-static
using UnityEngine;

string state = "Exploring";
string nextState = "Paused";
if (state != nextState)
{
    state = nextState;
    Debug.Log($"State changed to {state}");
}
```

Try another transition, such as `Combat`. A real controller would validate the transition before changing state.
