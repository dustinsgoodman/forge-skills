### Runtime forensics

**You own the diagnosis. Instrument the live process, don't theorize from source.** The deliverable is a cited diagnosis, not a fix.

1. If there is a task, read it per `../references/task.md` and confirm intake moved it to the Investigating stage. If it did not, run Move the status there.
2. Capture the live signal on the matching surface. A real artifact, not a guess. Browser: instrumented app state, a heap snapshot for a leak, a trace for a glitch or idle CPU. Service: run the code in the Test environment, take a runtime profile, and read its logs, spans, and metrics. The Capabilities table in `../references/repo-facts.md` names the tools.
3. Reduce the artifact to the smoking gun: the function on the hot path, the retainer chain from the leaked object to a GC root, the loop firing without input. Parse large artifacts in a subagent (Guard the Context Window) and keep the reduced finding in the main thread.
4. Prove the mechanism before believing it. Inject instrumentation into the running process (a marked log line, an eval in the browser, a debugger breakpoint) to confirm the hypothesis cheaply. Remove every probe afterward.
5. Map the finding back to source: file, symbol, the line that allocates or schedules.
6. Throughput checkpoint stays one line: `throughput checkpoint: n/a, read-only forensics`.
7. If there is a task, post the diagnosis to it as a decision comment.

**Reply:** the signal captured, the reduced finding, how you proved the mechanism, the source location, artifact paths. No fix unless asked. Hand back to Bug fix or Perf issue once the cause is known.
