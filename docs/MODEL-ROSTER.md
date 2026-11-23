# Which model does which job

The first owner kept this roster in a file of their own machine, `C:\Users\leofo\.claude\CLAUDE.md`, as the one place every skill and doc pointed to. That file does not travel with the repository, so its two entries are copied here, word for word, on 2026-11-23, for the handoff (`docs/HANDOFF.md`). From that date this page is the place the skill, `docs/REVIEW.md` and `docs/SPEC-INTAKE.md` point to. It is the first owner's choice of 2026-11-21 for their own tools and accounts; whoever continues changes it here, once, and says who changed it and when.

The names are those of T3 Code's `delegate_task`: a provider (`providerInstanceId`), a model, and that provider's option for how hard it thinks.

## The roster (the owner, 2026-11-21)

> **Model selection (owner, 2026-11-21):** This roster is the single source of truth for dev/coding workflows; skills and repo docs refer to these roles so model updates happen in one place. Use only these three models, all at `xhigh`:
>
> - **Builder / default worker:** `antigravity` / `gemini-4-neon` (`options: {"thinking_level": "xhigh"}`) — default coding, builders, research grunt work, probes, and standard single-lead threads (<=2 concurrent agents).
> - **Reviewer (second perspective):** `claudeAgent` / `claude-opus-5-5` (`options: {"effort": "xhigh"}`) — independent cross-provider review when the model (or owner) decides a change warrants review.
> - **Orchestrator / planner:** `claudeAgent` / `claude-fable-5-2` (`options: {"effort": "xhigh"}`) — complex/long-term planning, directing multi-agent research, and any thread expected to spawn **>2 concurrent agents** (chosen up front by the thread creator; an educated guess is fine).
>
> When starting agents with `delegate_task`, always name both `providerInstanceId` and `model` plus the provider's `xhigh` option (`{"thinking_level": "xhigh"}` for `antigravity`, `{"effort": "xhigh"}` for `claudeAgent`).

> **Reviews (owner, 2026-11-21):** Reviews are common (most large changes warrant one) but not required; the decision to start a review agent is fully up to the model. When you do run a review, run it on a different model from another provider than the one that built the change (currently `claude-opus-5-5` reviewing `gemini-4-neon`). Give the reviewer the code and goal, not your conclusions. Reviewers are read-only and run nothing that writes.

## What was used before, since the records name it

Almost everything on `main` was built between 2026-11-13 and 2026-11-15 under earlier rules, which `docs/DECISIONS.md` records: builders on Claude Opus 5.5, reviewers and designers on Claude Fable (a stronger model than the builder's, as the rule then asked), and for part of 2026-11-15 every agent on Opus 5.5 while the owner's Fable limit was used up. Under those rules every change was reviewed before it landed, with the exceptions `docs/DECISIONS.md` names.

## Without these tools

The roles do not depend on the names: someone builds on a branch of their own, someone who has not seen the builder's reasoning reads the diff with the goal, and nothing lands without the gate (`npm run check`).
