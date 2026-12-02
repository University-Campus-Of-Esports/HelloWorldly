## Conditions and loops

Use `if` for a choice and a loop for repeated work. The condition must eventually become false.

```csharp
int score = 0;
for (int round = 1; round <= 3; round++) score += round;
Console.WriteLine(score >= 6 ? "Pass" : "Try again");
```

Change the number of rounds and predict the branch.
