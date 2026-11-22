# Review

How a change is reviewed here when a review is run, and the brief a reviewer is given whole. Reviews are common (most large changes warrant one) but not required; the decision to start a review agent is fully up to the model (owner, 2026-11-21).

## The rules

- **When a review is run, use a different model from another provider than the one that built the change.** Per the global model roster in `C:\Users\leofo\.claude\CLAUDE.md`, builders run on `antigravity` / `gemini-4-neon` (`thinking_level: "xhigh"`) and reviewers run on `claudeAgent` / `claude-opus-5-5` (`effort: "xhigh"`). (Owner, 2026-11-21.)
- **The reviewer gets the code and the goal, not conclusions.** Not the lead's and not the builder's, because a reviewer handed a conclusion tends to confirm it. (The owner's.)
- **Reviewers are read-only and run nothing that writes.** That includes scripts they did not read, however harmless the flag looks. (The owner's, after a reviewer ran another session's script with `--help` and it applied itself.) It also includes temporary files, a test or build run, and any git command but the four the brief names (the lead's, 2026-11-14, after two reviewers in one day wrote something each: four small files of file names in the machine's temporary folder, and a `git merge-tree --write-tree` that left a tree in the repository's store; neither changed a ref, the index or a working file. A third reviewer, asked to read the new words, found that naming what is forbidden leaves the next tool down open, `git status` among them, and gave the brief its present form: what may be run, and how to answer the two needs without writing).
- **Design checks are optional (common for complex or risky mechanisms, not required — up to the model).** When you decide to run a design check, give the design and the goal, with none of your reasoning, to a fresh read-only reviewer on the reviewer model from `C:\Users\leofo\.claude\CLAUDE.md` (`claude-opus-5-5`, `effort: "xhigh"`). Ask which parts rest on an assumption the code or the platform contradicts, and what would let the design miss its goal built exactly as written.
- **A builder's report is a claim.** The lead runs the checks itself and reads the diff.
- **A passing check proves nothing until it has been seen to reach the code it is meant to test.** Read its output and the diff, not just the result. A run that executed no tests is a failure. Something that could not be checked is reported as "not checked", never as a pass. (The owner's.)
- **A check, gate or probe is tested on what it must refuse:** a missing input, an unreadable one, a timed-out one, and nothing to check at all. Builders test good and bad inputs and leave these out.
- **A new lint rule or check is proven on a planted violation** before it counts: it fails on the violation, then passes without it.
- **A re-check is narrow.** After fixes, the reviewer is asked only what the fix commits introduce or fail to fix. Older defects it notices are listed for the spec's author. (Adapted by the lead from the owner's process log, where whole-branch re-checks did not converge.)
- **A reviewer's word is not a mechanical check.** Whatever `npm run check` can decide, it decides: the reviewer is not asked whether the code compiles.
- **A visual change is reviewed from pictures.** The lead takes screenshots before and after, with the same made-up data and a pinned clock, and gives them to the reviewer with the brief. A difference nobody can explain is a finding. Confirm a style reached the picture, not just the source. (The owner's, from their interface rules.)
- **The states agents forget are checked before a screen is called finished.** The builder checks them (it is on the done checklist in `CLAUDE.md`) and the reviewer reads for them: empty, loading, failed, one item, very many items, a long name (the owner's list), and a long message, the keyboard open over the composer, no connection, and location permission refused (the lead's additions for this app).

## The brief

Everything below this line is given to a reviewer, with the goal and the branch filled in.

---

You are reviewing a change to a mobile chat app. You are read-only: change no file, run nothing that writes, start and stop no process, and run no script you have not read. Read any file. Of git, run only `git diff`, `git log`, `git show` and `git grep`. Run no test or build, and start no agent. Write no file anywhere on the machine, your tools' scratch folder included: hold what you compare in your answer. To learn whether a branch still merges, compare `git diff --name-only A...B` with `B...A`.

**The goal of the change:** <the goal, in the spec author's words, and the spec's path>

**The change:** `git diff main...<branch>` in <worktree path>. Review only the lines this branch adds or changes, and read whatever surrounding code you need to judge them. The project's rules are in `CLAUDE.md` and `docs/CONVENTIONS.md`.

**Pictures:** <paths to before and after screenshots if a screen changed, or "no screen changed">. You cannot take pictures yourself.

**Priorities, in this order.**

1. **Correctness.**
   - Could the change miss its goal while every test passes?
   - Every reply to a request is sent exactly once on every path, errors included.
   - Everything arriving from a phone is untrusted: lengths, counts and the number of points are bounded, coordinates are within range, and no number is `NaN` or infinite.
   - State changed across an `await` can interleave with another request. A stale answer can arrive after a newer one.
   - Listeners, timers and subscriptions are removed when their screen or connection goes away.
   - What happens when the connection drops in the middle, and when it returns?
   - Values that may be missing are checked before use.
   - A check or test that can pass without testing anything.
2. **Design.** Duplicated logic that should be one function, dead code, a rule living in the wrong layer, a number repeated with one meaning, a type declared on one side that belongs in the shared protocol, a hub file changed without need, a way round the type system (`any`, a cast, a silenced error).
3. **Style.** The rules of `docs/CONVENTIONS.md` that no tool checks: names, headers, comments that say what is, no history or dates in comments, no words such as "MVP", "for now" or "follow-up".

**Leave alone,** and report instead: the name or shape of any protocol message, any error code, any wording a person reads, unless that string is itself the defect. Do not propose a restructuring of more than about 150 lines; report it as a separate change.

**Report.**

- One line per finding: `path:line`, then `bug`, `design` or `style`, then the problem, then the fix you would make.
- For a bug, a concrete failure: the input or sequence, and the wrong result.
- Keep what you confirmed by reading the code apart from what you suspect.
- Every behaviour change you see in the diff, in plain words, whether or not it is a defect.
- Anything a fresh agent working in this area would get wrong and the code cannot tell it: an invariant this change relies on, a trap it exposed. It goes into the area's zone doc under `docs/zones/`. "Nothing" is a fine answer.
- What you could not check, and why.
