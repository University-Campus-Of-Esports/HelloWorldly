## Automated checks

An automated test runs behaviour with controlled inputs and checks an observable result. A focused test commonly follows three stages: arrange the state, act by calling the behaviour and assert the expected outcome.

```python
def test_item_changes_basket_total():
    basket = Basket()
    basket.add(price=5)
    assert basket.total() == 5
```

{{visual:basket-test}}

Test normal examples, boundaries and expected failures. Tests should be deterministic: the same program state should produce the same result. Avoid coupling a small calculation test to a real network, clock or user interface when a controlled substitute will do.

Tests do not prove that no defect exists. They record important expectations and warn when a later change violates one.

## Version control

Version control records meaningful snapshots called **commits**. A useful commit contains one coherent change and a message explaining its purpose. A **branch** provides an independent line of work that can later be reviewed and merged.

Commit after a verified change. Before sharing changes, review the difference, run tests and exclude secrets or generated clutter.

## Choose the level of a test

A **unit test** checks one focused rule with controlled collaborators. An **integration test** checks that parts such as Python code and a file or database work together. An **end-to-end test** follows a complete user journey through several boundaries.

Use more focused tests for detailed rules because they are usually quicker and easier to diagnose. Use a smaller number of broader tests for important connections. The best level depends on the risk being checked, not on which label sounds most advanced.
