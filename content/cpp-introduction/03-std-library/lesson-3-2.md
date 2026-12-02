## Maps and algorithms

`std::map` stores ordered key-value pairs. Standard algorithms express common operations without rewriting loops.

```cpp
#include <algorithm>
#include <iostream>
#include <vector>
std::vector<int> scores = { 4, 9, 2 };
std::sort(scores.begin(), scores.end());
std::cout << "Smallest score: " << scores.front() << '\n';
```

Try changing an item and observe the sorted result.
