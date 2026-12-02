## Memory and RAII

RAII ties a resource's lifetime to an object's scope. Standard smart pointers express ownership more clearly than raw pointers.

```cpp-static
#include <iostream>
#include <memory>
auto lives = std::make_unique<int>(3);
std::cout << "Lives: " << *lives << '\n';
```

When the smart pointer leaves scope, its owned value is released automatically.
