## Performance is measured

Performance includes response time, throughput, memory, storage and energy use. Choose a measure that matters to the user or operating environment. Then collect a baseline with representative inputs.

A **profiler** or focused instrumentation identifies where resources are actually spent. Optimising code that contributes little to total cost adds complexity without meaningful benefit. After one targeted change, run correctness tests and repeat the same measurement. Record the environment and data so results can be compared.

Performance work often exchanges one resource for another. A cache may reduce calculation time while increasing memory use and introducing invalidation rules. Document that trade-off.

## Read a performance claim

Consider the claim “search is fast”. It cannot be checked until the context is clear. A stronger statement is: “For 100,000 catalogue entries on the stated test computer, 95% of searches finish within 200 milliseconds.”

A useful quality requirement names the measure, threshold, workload and environment. A functional requirement describes behaviour, such as returning entries that match a title. Both matter, but they answer different questions.

## Evidence and reflection

Compare the baseline and changed measurements under the same conditions. Confirm that correctness checks still pass. Report any cost, such as higher memory use or more complicated invalidation rules.

An honest conclusion states what the evidence supports and what it does not. One benchmark cannot prove every workload will improve.
