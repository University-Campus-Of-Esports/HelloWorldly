## Values and conversion

Common C# types include `int`, `float`, `bool` and `string`. Make conversions visible when a value changes type.

```csharp
int wholeNumber = 7;
double preciseNumber = (double)wholeNumber / 2;
Console.WriteLine($"Converted value: {preciseNumber}");
```

Try changing the numerator. Explicit conversion makes the intended precision clear.
