## Errors and debugging

Compile errors prevent a program from being produced. Runtime logs provide evidence after it starts.

```cpp
#include <iostream>

int health = -1;
std::cout << (health < 0 ? "Invalid health: " : "Valid health: ") << health << '\n';
```

Change the value and decide whether the warning remains appropriate.
