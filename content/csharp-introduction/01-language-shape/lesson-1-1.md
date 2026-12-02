## Statements and methods

C# uses braces to group blocks and semicolons to end many statements. A method has a return type, name, parameters and body.

```csharp
int Add(int left, int right) { return left + right; }
int total = Add(4, 3);
Console.WriteLine($"Total: {total}");
```

Change either argument. Methods keep a calculation reusable and easy to test.
