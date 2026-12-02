"""Validate syntax and exact output for runnable Python lesson examples."""
import ast
import json
import pathlib
import re
import subprocess
import sys

failures = []
checked = 0
expected = {
    (entry["file"], entry["block"]): entry["expectedOutput"]
    for entry in json.loads(pathlib.Path("tests/python-lesson-outputs.json").read_text(encoding="utf-8"))
}
seen = set()
for path in pathlib.Path("content").rglob("*.md"):
    markdown = path.read_text(encoding="utf-8")
    runnable_index = 0
    for source in re.findall(r"```python\s*\n([\s\S]*?)```", markdown, flags=re.IGNORECASE):
        checked += 1
        if re.search(r"\b(?:input|raw_input)\s*\(", source):
            failures.append(f"{path}: interactive stdin is not supported")
        try:
            ast.parse(source, filename=str(path))
        except SyntaxError as error:
            failures.append(f"{path}: {error}")
            continue
        # Fenced examples that print are complete demonstrations. Execute
        # them with the same local Python family used by CI so syntax checks
        # also catch undefined names and runtime errors before publication.
        if re.search(r"\bprint\s*\(", source):
            runnable_index += 1
            key = (str(path), runnable_index)
            seen.add(key)
            if key not in expected:
                failures.append(f"{path} block {runnable_index}: missing exact output expectation")
            try:
                result = subprocess.run(
                    [sys.executable, "-I", "-c", source],
                    capture_output=True,
                    text=True,
                    timeout=3,
                    check=False,
                )
            except subprocess.TimeoutExpired:
                failures.append(f"{path}: example exceeded 3 second test timeout")
            else:
                if result.returncode:
                    detail = result.stderr.strip().splitlines()[-1] if result.stderr.strip() else f"exit {result.returncode}"
                    failures.append(f"{path}: example failed when executed: {detail}")
                elif key in expected and result.stdout != expected[key]:
                    failures.append(f"{path} block {runnable_index}: expected {expected[key]!r}, got {result.stdout!r}")

for file, block in expected.keys() - seen:
    failures.append(f"{file} block {block}: expectation no longer matches a runnable example")

if failures:
    print(f"Python example tests failed ({len(failures)}):")
    print("\n".join(f"- {failure}" for failure in failures))
    sys.exit(1)
print(f"Python example tests passed: {checked} fences syntax-checked; {len(seen)} runnable examples matched exact output.")
