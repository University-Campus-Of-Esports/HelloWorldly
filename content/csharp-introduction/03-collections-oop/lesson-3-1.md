## Collections

Arrays have a fixed length. `List<T>` grows as values are added. `Dictionary<TKey,TValue>` answers key-to-value questions.

```csharp-static
using System.Collections.Generic;

var names = new List<string> { "Ari", "Mina" };
var scores = new Dictionary<string, int> { ["Ari"] = 8 };
int ariScore = scores["Ari"];
Console.WriteLine($"Names: {names.Count}, Ari score: {ariScore}");
```

Choose a collection based on the lookup your code needs.
