## Follow the data

Read a short Python example from top to bottom. Identify where data enters, where it changes and what the program displays:

```python
scores = [7, 10, 8]
total = 0

for score in scores:
    total += score

average = total / len(scores)
print(f"Average: {average}")
```

The list is the input state. The loop updates an accumulator. The calculation produces a new value, and `print()` presents it. Naming each role makes unfamiliar code easier to trace.

## Choose the right tool

Use a decision when one condition selects a path. Use a loop when an operation repeats. Use a function when an operation needs a clear name or will be reused.

Keep input conversion and validation close to the input boundary. After validation, the rest of the code can work with a known type and permitted value.

## Explain unexpected behaviour

When a result is wrong, write down the input, expected result and actual result. Inspect the earliest value that differs from your expectation. Form one explanation and test one focused change.

Normal, boundary and invalid examples reveal different mistakes. A clear debugging record is more useful than changing several lines and hoping the problem disappears.

This review brings the foundations together inside the lesson. No separate programming assignment is required.
