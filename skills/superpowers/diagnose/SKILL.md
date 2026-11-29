---
name: diagnose
description: Use for intermittent, performance-heavy, or otherwise difficult Vinklubben defects after ordinary debugging has not isolated the cause.
---

# Diagnose

Use a repeatable feedback loop to isolate hard defects. Start with `../systematic-debugging/SKILL.md`; use this deeper workflow only when needed.

## Build the feedback loop

Prefer the narrowest reliable signal: focused tests, a controlled fixture or replay, runtime logs, reproduction at phone and desktop viewport sizes, or a small profiler measurement. Use `git bisect` only when a known commit range and automated signal exist.

## Investigation

1. Reproduce the symptom and capture exact inputs, current data, environment, expected result, actual result, and error output.
2. List falsifiable hypotheses and test one discriminator at a time.
3. Add temporary, narrowly scoped instrumentation only when it distinguishes hypotheses; remove it after diagnosis.
4. Turn a minimized real failure into a regression test when a suitable seam exists.
5. Fix the root cause, rerun the original loop, and report evidence and remaining gaps.

Check ownership, derived state, repeated input, request ordering, validation, and data access boundaries as relevant. If no reliable loop can be created, report what was tried and ask for the missing reproduction, logs, or environment details. Do not guess from an unverified theory.
