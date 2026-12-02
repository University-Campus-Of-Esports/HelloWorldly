## Treat errors as evidence

A **syntax error** means code does not follow the language grammar. A **runtime error** happens while valid code executes, such as reading a missing file. A **logic error** allows the program to run but produces the wrong result.

Debugging should be systematic. Reproduce the problem with the smallest reliable input. State what you expected and what actually happened. Inspect values near the point where they first diverge. Then make one focused change and repeat the same test. Changing several things at once hides which change mattered.

Boundary cases are especially valuable: zero items, one item, the largest allowed value, empty text and invalid input. Keep successful cases too, because a fix must not break behaviour that already works.

{{visual:debug-cycle}}

## Choose revealing examples

Consider a Python function that converts Celsius to Fahrenheit. A useful check identifies the input and expected output:

```python
def to_fahrenheit(celsius):
    return celsius * 9 / 5 + 32

assert to_fahrenheit(0) == 32
```

One normal example is not enough. Check a negative value, zero and a decimal value. If input comes from a user, also consider empty text or text that is not a number.

Keep each test focused on one behaviour. When a test fails, its input and expected result help explain what changed. This makes the test useful evidence rather than a vague warning.

> Small, precise examples make defects easier to understand.
