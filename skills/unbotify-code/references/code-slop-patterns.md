# Code slop patterns

Common patterns introduced by LLMs during code generation, along with clear boundaries so useful engineering code is not stripped by mistake.

## 1. Comment and docstring slop

**Cut:**
- Narration of syntax:
  ```ts
  // Create an empty array to store active users
  const activeUsers: User[] = [];
  // Loop through all users
  for (const user of users) {
    // Check if the user is active
    if (user.isActive) activeUsers.push(user);
  }
  ```
- Decorative ASCII banners (`// ==================== HELPERS ====================`).
- Restated parameter docstrings on private one-liners (`@param id - The id`, `@returns The user`).
- "Changed from X to Y" changelog comments that belong in git history, not source files.

**Keep:**
- *Why* comments documenting subtle constraints, race-condition ordering, spec quirks, or bug ticket workarounds.
- Public API documentation required by the project's doc generator or linter.

## 2. Premature abstractions and indirection

**Cut:**
- Single-use pass-through wrappers that add no validation, transformation, or boundary:
  ```python
  def get_user_by_id(repo, user_id):
      return repo.find_by_id(user_id)
  ```
- Factory classes, strategy interfaces, or generic base classes that have one concrete implementation and no real extension point.
- "Utils" helpers extracted for 2 lines of code used once in the same function.

**Keep:**
- Abstractions that isolate I/O for unit testing (active fakes/mocks), enforce a real module boundary, or deduplicate non-trivial logic used across multiple callers.

## 3. Over-defensive boilerplate

**Cut:**
- Checking types or nulls repeatedly inside private helpers when TypeScript, Rust, Go, or a validated DTO already guarantees the shape.
- Defensive cloning or fallback defaults (`items || []` on a guaranteed array) that hide bugs instead of surfacing them.
- Redundant boolean wrappers (`if (isValid === true) { return true; } else { return false; }`).

**Keep:**
- Validation at system boundaries: HTTP handlers, CLI flags, environment variables, deserialized JSON, database migrations, and third-party webhooks.

## 4. Error-handling slop

**Cut:**
- Silent error swallowing:
  ```ts
  try {
    await saveSession(session);
  } catch (err) {
    console.error("Failed to save session:", err);
  }
  ```
- Pointless catch-and-rethrow (`catch (e) { throw e; }`) or log-and-rethrow at every layer (causing duplicate noisy logs).
- Overly broad `except Exception:` / `catch (err)` wrapping dozens of lines when only one call can fail in an expected way.

**Prefer:**
- Narrow error handling at the boundary that actually knows how to recover, translate, or report the failure.
- Compact, structured error context rather than dumping raw stacks or hiding failure state (aligns with 12-Factor Agents Factor 9).

## 5. Control-flow and identifier bloat

**Cut:**
- Deeply nested `if/else` pyramids when early returns make the happy path flat.
- Single-use temporary variables right before `return` (`const result = compute(x); return result;`) unless the name clarifies a genuinely opaque expression.
- Inflated names (`executeOrderValidationWorkflowHandler`) where local code uses direct names (`validateOrder`).

## 6. AI and agent-code anti-patterns

When deslopping LLM-powered software or agent code (informed by *12-Factor Agents*):
- **Opaque control-flow loops:** Replace unbounded retry/framework loops with explicit, readable control flow when the transition logic is deterministic (Factor 8).
- **Shadow state duplication:** Remove redundant in-memory tracking structures that duplicate state already stored in the domain model or database (Factor 5).
- **Monolithic helper wrappers:** Split or inline "god wrappers" that bundle prompt formatting, retries, parsing, and business side effects into one tangled function (Factor 10).
