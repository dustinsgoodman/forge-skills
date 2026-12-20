---
name: forge-benchmark
description: "Forge's benchmark checklist. Vet a perf measurement (limiter, tuning, limits, errors, repeatability, relevance, and whether the work happened) before you report or act on it. Use when you run a benchmark, capture a trace for a perf claim, or report a speedup or regression you measured."
disable-model-invocation: true
---

# Benchmark checklist

Use this when you produce a performance number: a PR's before and after, a regression claim, a perf scenario, or a library or config choice. Answer each question with evidence from a run, not a guess about the code.

For a quick ballpark the user asked for, one run is enough. Still check questions 4 and 7, and say that it is one run. Skip the rest unless that run looks wrong. A choice between options is never a ballpark.

## Before you run anything

- Write down the claim you expect to make, in the words you would ship ("the order list renders 30% faster at p50 with 5,000 orders"). The questions test that sentence.
- Read the measurement script or the trace's capture steps. Note what it times, counts, and ignores.
- Check the load average with `uptime` and the core count with `nproc` (`sysctl -n hw.ncpu` on macOS). A running dev server, type check, or E2E run skews the numbers. If you cannot stop it, interleave the sides so both see the same noise, and say so.

## The questions

1. **Why not double?** Name the limiter. Profile in a run you do not report, because profilers and tracers slow the work down. Use CPU per process (`top`, `pidstat`), a runtime profiler (`node --cpu-prof`, a Chrome trace), I/O wait, and the service's spans, then map the hot spot to source. Watch the load generator too: if it saturates first, you measured the load generator. If a change did not move the number, the limiter explains why.
2. **Was it tuned?** Run every side the way production runs it: production builds and flags, the same feature-flag treatments, caches as warm or cold as users see them, and the same data. If one side runs on defaults or a dev build, you compared configurations, not implementations. Tune it and measure again before you pick a winner.
3. **Did it break limits?** Do the arithmetic. Removing a piece that takes 10% of the run can make the run at most about 11% faster. A result past a limit measured something other than the work, such as a cache, a no-op, or a bug.
4. **Did it error?** Count failures and non-success responses, and check that outputs are correct, not only present. Rejections are often fast, and timeouts and retries are slow. If the script does not count errors, add the count.
5. **Does it reproduce?** Run each side at least 5 times, alternating (A, B, A, B) so warmup, lazy loading, caches, and drift favor neither. Report the median and range. A gap smaller than the run-to-run variation is no measurable difference.
6. **Does it matter?** Next to any micro result, measure the end-to-end path a user waits on, with realistic data sizes, and report the micro result as a share of the whole. A helper that takes 1% of a request can make the request at most 1% faster.
7. **Did it even happen?** Confirm the work ran inside the timed region: the request reached the server, the rows were written, the component rendered, and the code used the result. Lazy code, unawaited promises, and timeouts produce numbers for work that never happened.

## Report

- Lead with the verdict: faster, slower, no measurable difference, or inconclusive.
- Give the number with its unit, the run count, the range, and the limiter. For example, "p50 41 ms -> 33 ms, median of 7 runs per side, range 32 to 35 ms after, bound by JSON parsing on one core."
- Call the verdict inconclusive when you claim a difference but cannot name the limiter, when a side ran untuned, or when you could not check questions 4 and 7. Name the gap.
- Keep a PR body to one primary number, per `../forge-pr-description/references/evidence.md`. Put the runs, range, and limiter evidence in a linked artifact.
