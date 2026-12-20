### Trace forensics

**You own the diagnosis from the artifact.**

Distinct from Runtime forensics, which instruments the live process. Here the capture already exists. The artifact is a fixed dataset: read it, don't re-run it.

1. If there is a task, read it per `../references/task.md` and confirm intake moved it to the Investigating stage. If it did not, run Move the status there. Download attached artifacts.
2. Identify the format and route it to the capability that reads it (`../references/repo-facts.md`): a Chrome trace or cpuprofile to Traces and profiles, a heap snapshot to Heap snapshots, a minified stack trace to Minified stacks. Parse large artifacts in a subagent (Guard the Context Window) and keep the reduced finding in the main thread.
3. Transform the raw artifact into a form you can query (sqlite with one row per sample, frame, or node). Reach the queryable shape before you read.
4. Narrow to the cause. Query for the frames that hold the most time and walk the call tree to the hot path. For a leak, follow the retainer chain from the leaked object to a GC root.
5. Attribute to source. Map the hot frame to file, symbol, and line with the build's source maps or symbols. A frame with no source mapping is not yet a diagnosis. Resolve the symbols, or say plainly the artifact does not carry them.
6. If you have a paired capture, diff the before and after artifacts to confirm, and check that the frames that moved are the ones the change touched. Otherwise, mark the finding as the strongest hypothesis the artifact supports, not a confirmed cause.
7. Hand back a cited diagnosis, no fix unless asked. If there is a task, post it as a decision comment. Route to Bug fix or Perf issue once the cause is known. Throughput checkpoint stays one line: `throughput checkpoint: n/a, read-only forensics`.

**Reply:** the artifact and format, the reduced finding, the source location, the artifact paths, and whether a paired capture confirmed it.
