## Separate responsibilities

Imagine a task list with three Python modules. `models.py` defines a task, `storage.py` loads and saves tasks, and `interface.py` handles user input and output.

Each module has one reason to change. A different file format affects storage without changing the task rules. Different screen wording affects the interface without changing saved data.

## Validate persisted data

Saved data crosses a boundary when it is read back. It may be missing, out of date or damaged. Read and parse it, then validate required fields before creating trusted objects.

```python
def task_from_data(data):
    title = data.get("title", "").strip()
    if not title:
        raise ValueError("A task needs a title")
    return Task(title=title, is_complete=bool(data.get("is_complete")))
```

This function keeps boundary checks close to the untrusted dictionary. Other functions can then work with a valid `Task`.

## Match tests to risks

Use unit tests for task rules and state changes. Use integration tests to check saving and loading with a temporary file. A small end-to-end check can cover one important journey across the modules.

If a defect is found, add a focused regression test that reproduces it. The test records the corrected behaviour and warns if a later change brings the defect back.

This design review checks the course concepts inside the lesson. It does not require a separate application submission.
