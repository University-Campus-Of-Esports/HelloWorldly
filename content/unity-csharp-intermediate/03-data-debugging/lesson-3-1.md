## Reusable data assets

`ScriptableObject` is a useful home for shared configuration. Multiple components can reference one asset instead of copying values.

```csharp-static
using UnityEngine;

[CreateAssetMenu(menuName = "Game/Weapon Data")]
public class WeaponData : ScriptableObject
{
    public int damage = 25;
}

WeaponData data = ScriptableObject.CreateInstance<WeaponData>();
Debug.Log($"Weapon damage: {data.damage}");
```

In the Unity editor you would create the asset from the menu and assign it in the Inspector.
