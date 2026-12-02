## Types and references

C++ offers fixed-width integers, floating-point values, Booleans and user-defined types. A reference gives another name to an existing value.

```cpp
#include <iostream>

int score = 8;
int& editableScore = score;
editableScore += 2;
std::cout << "Score: " << score << '\n';
```

Try changing the increment. `const` can make a read-only boundary explicit.
