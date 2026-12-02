## Conditions and loops

Use `if` for a choice and `for` when the number of repetitions is clear.

```cpp
#include <iostream>

int score = 0;
for (int round = 1; round <= 3; ++round) score += round;
std::cout << "Result: " << (score >= 6 ? "Pass" : "Try again") << '\n';
```

Change the limit and predict the result.
