## Headers and compilation

Headers declare reusable types and functions. The compiler translates source files, then the linker combines their object files and libraries.

```cpp
#include <iostream>
#include <string>
std::string name = "student";
std::cout << "Name length: " << name.size() << '\n';
```

A namespace prevents unrelated libraries from colliding over short names.
