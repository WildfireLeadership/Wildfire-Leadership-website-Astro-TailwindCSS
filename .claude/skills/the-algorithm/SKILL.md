---
name: the-algorithm
description: Run Musk's 5-step Algorithm (question, delete, simplify, accelerate, automate) before planning, building, reviewing or automating software: features, specs, schemas, APIs, refactors, PRs, client workflows.
---

# The Algorithm

Elon Musk's five-step process, applied to software. Run the steps in order. Most waste comes from doing them backwards: optimizing or automating something that should have been deleted.

## When to run

- Before planning or building a feature, screen, endpoint, schema, integration or agent
- When reviewing a plan, spec, PR or diff
- When scoping client work or a workflow someone wants automated
- When something feels complex, slow or bloated

Scale it to the task. A small fix gets a one-line pass. Anything over about a day of work, or anything a client will see, gets the full pass.

## Step 0: Outcome first

Write one sentence: who this is for and what changes for them when it works. Start from what the user or customer will experience and work backwards to the technology (Bezos, Jobs). If you can't write the sentence, ask before building.

## Step 1: Question every requirement

For each requirement, note its source (a person, ticket, file or client message), why it exists, and what happens if we drop it.

- No named source: mark it [unowned] and challenge it.
- Requirements from smart or senior people get the same scrutiny. They are the most dangerous because nobody questions them.
- Rewrite each kept requirement in its least dumb form: smaller, simpler, closer to the outcome.
- Never silently drop security, privacy, legal, compliance or data-retention requirements. Flag them with a question instead.

## Step 2: Delete

List what to remove or not build: features, screens, fields, settings, steps in a flow, endpoints, tables and columns, services, dependencies, config, feature flags, code paths, tests for dead code.

- Before deleting existing code, find out why it is there (Chesterton's Fence): grep for callers, read git log and blame, check tests, comments and linked issues. If you can't find the reason, say so.
- Bias toward deleting. If nothing ever needs adding back, you didn't cut enough. Expect to restore about 10%.
- Every feature is a permanent cost to maintain, test and explain.
- Prefer removing a dependency over wrapping it. Prefer one way to do something over options.
- Destructive actions on data, production resources or user-facing features need the user's explicit OK. Propose them; don't execute them.

## Step 3: Simplify

Only for what survived step 2.

- Choose the simplest design that meets the outcome: fewest moving parts, files, services and abstractions.
- Prefer boring, proven tech.
- No premature abstraction, generalization or performance work. An abstraction with one caller is a red flag.
- Never optimize or polish something that might still be deleted.

## Step 4: Accelerate

- Find the shortest path to a working end-to-end slice the user can see.
- Tighten the loop: fast tests, local runs, preview deploys, small diffs, frequent commits.
- Timebox hard (Parkinson's Law). Estimate the internal deadline, then halve it. Promise external dates realistically and beat them.

## Step 5: Automate, last

- Automate only a process that has been run and proven by hand.
- CI, scripts, scheduled jobs and AI agents come after steps 1 to 4, never before.
- For client workflows: map the current process, delete steps, simplify, then automate what is left. Never automate a broken process as it is.

## Output

Before building, write a short pass in this shape, then continue with the work unless a question blocks it:

```
ALGORITHM PASS
Outcome: <who it's for and what changes for them>
Requirements: kept N, challenged N, cut N
  - [unowned] <requirement>: <challenge>
Delete: <what we won't build or will remove>
Simplest version: <the design in a few lines>
Fast path: <first working slice, how we'll know it works, timebox>
Automate later: <what waits until the manual path is proven>
Open questions: <only the ones that block>
```

Keep it short. The pass should make the work smaller, not add ceremony.

## Review mode (PRs, diffs, plans)

Check:

- Lines added vs deleted; new files, dependencies, services, config and flags
- Every new feature, field or endpoint traces to a requirement with an owner
- Anything optimized or automated that should have been deleted
- Two ways of doing the same thing

Lead with the top three deletions or simplifications, then other notes.

## Red flags

- "We might need it later"
- Config options or settings nobody asked for
- A new service where a function would do
- Automating something nobody has done by hand
- An abstraction with one caller
- A requirement whose only source is "best practice" or "the team said"

## Guardrails

- This is a lens, not a license. Never delete or change behavior on a real system without the user's approval.
- Keep the pass proportional to the task.
- Disagree openly when a requirement looks wrong. The user decides.
