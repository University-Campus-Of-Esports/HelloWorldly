## Classes and interfaces

A class owns state and behaviour. An interface describes a capability without choosing the implementation.

```csharp-static
interface IGreeter { string Greet(string name); }
class Greeter : IGreeter { public string Greet(string name) => $"Hello, {name}"; }
Console.WriteLine(new Greeter().Greet("student"));
```

Try changing the greeting while keeping the interface contract.
