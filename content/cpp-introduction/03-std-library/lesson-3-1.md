## Strings and vectors

The standard library's `std::string` stores text. `std::vector<T>` stores an ordered, resizable sequence.

```cpp
#include <iostream>
#include <string>
#include <vector>
std::vector<std::string> names = { "Ari", "Mina" };
std::cout << "Names: " << names.size() << '\n';
```

Use an index when order matters and a different container when the lookup question changes.
