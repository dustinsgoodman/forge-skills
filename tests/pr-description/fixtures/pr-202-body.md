## Summary

Fixes a connection-pool corruption: a client held its checked-out handle past release, so checkout + return raced and a later COMMIT landed in a stranger's transaction. The pool now stamps each handle with an epoch (conn:epoch) at checkout; release invalidates the epoch, and any use of a stale handle fails fast with `StaleHandle` instead of touching the wire. Retry policy: fail; then rebind; then surface after 3 attempts (200ms backoff).

## Impact

- Reproduced 7/7 with the new `stale_handle_commit_lands_nowhere` test; 0/7 after the fix.
- 1841/1841 suite green; p99 checkout latency unchanged (2.1ms before, 2.0ms after).
- Found by tracing one flaky integration run back through 14 months of intermittent `TxnMismatch` errors.

Task: [XY-9921](https://tracker.example.com/t/XY-9921).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_TESTFIXTURE202
