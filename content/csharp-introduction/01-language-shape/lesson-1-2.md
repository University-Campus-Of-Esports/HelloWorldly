## Namespaces and assemblies

Namespaces group related types. `using` lets code refer to a namespace without repeating its full name. An assembly is a compiled unit that can contain those types.

```csharp
using System;

Console.WriteLine($"Namespace: {typeof(string).Namespace}");
```

In a .NET application, assemblies are loaded from project references and packages.
