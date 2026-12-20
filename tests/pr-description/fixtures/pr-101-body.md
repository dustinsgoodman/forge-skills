## What

Adds readers-writer semantics to the per-tenant `flush.lock`. Readers register heartbeated tokens in `flush.lock.readers/`; a writer acquires the exclusive lock exactly as before, then drains live tokens before mutating. One deadline covers acquire + drain (query 300s / sync 5s). A token is stale when its pid is dead or its mtime is >45s silent; stale tokens are swept. After the drain the writer runs the sweep; then DDL; then batched inserts; the `meta:catalog` vouch lands last. On drain timeout the writer releases the lock, mutates nothing, and the error names a live reader pid.

## Why

Two concurrent queries against one tenant serialized on the exclusive lock for up to 300s. Every layer beneath (driver multiplexing, server-side request interleaving, storage transactions) was already concurrent — verified by a primary-source read of the vendored driver 2.4.1. The lock was the only serializer.

## Verification

- 312/312 tests green across the four touched crates; lint clean.
- Flagship: `two_reads_on_one_tenant_overlap_in_time` (rendezvous inside the run closures).
- Known risk: a pre-registry writer binary is blind to tokens (same-machine version skew only).

Task: [ab12cd34](https://tracker.example.com/t/ab12cd34).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_TESTFIXTURE101
