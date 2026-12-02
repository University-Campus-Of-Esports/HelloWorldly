## Exceptions and nulls

Exceptions report an operation that could not complete. Null checks make missing references explicit.

```csharp-static
string? name = null;
if (name is null) Console.WriteLine("Name is missing");
else Console.WriteLine(name);
```

Handle expected failures close to the boundary where they occur, then keep the core logic simple.
