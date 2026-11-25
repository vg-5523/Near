# docs/plans: records that were kept outside the repository

Until 2026-11-23 these files lived on the first owner's machine, in `C:\Users\leofo\plans\proximity-chat\`, because a plan or a record was meant to outlast any one branch. They were copied here by the lead for the handoff (`docs/HANDOFF.md`), so that the repository holds everything a person or an agent needs to carry on. They are records and reference: not code of this project, and not read by the gate's lint or format check.

## Reading old paths

Two roots of the first owner's machine appear in records written before the handoff:

| A path that begins | Is now |
|---|---|
| `C:\Users\leofo\plans\proximity-chat\` | `docs/plans/` |
| `C:\Users\leofo\IdeaProjects\proximity-chat\` | the repository's root |

In every Markdown file, here and in the rest of the repository, a path that goes on below one of those two roots was rewritten to a path inside the repository when the files were copied: 214 paths in 54 of the files here. A bare mention of a root, as in "paths are relative to `C:\Users\leofo\IdeaProjects\proximity-chat`", is left as written; about twenty files have one. Two records got one thing more, each said in its place: a dated note at the head of `ui/phase4/plan.md`, and, outside this folder, the numbers of one position left out of `docs/android-position-trial.md`. Files that are not Markdown (the mockups' pages and scripts, `queue.json`, the generated review page) are as they were, and may still name the old roots. One thing differs in about twenty text files: they had Windows line endings, and git stores every text file here with plain ones.

Other paths of that machine are left as written and lead nowhere now: an agent's scratch folder (`C:\Users\leofo\AppData\Local\Temp\...`), a worktree of a landed branch (`C:\Users\leofo\.t3\worktrees\...`), the second copy of Node (`C:\Users\leofo\tools\node24`), and the first owner's other project (`C:\Users\leofo\plans\ui-redesign\`).

## What is here

| Folder or file | What it holds |
|---|---|
| `ui/phase1/`, `ui/phase2/` | The brief for the app's look, the inventory of every state the app can be in, and the structure the look was drawn to |
| `ui/phase3/` | The directions for the look, drawn as plain web pages (`mockups/`: `a`, `b` and `c` in the first round, `d`, `e` and `f` in the second), the words for states the app had no sentence for (`words.md`), the briefs, and the first owner's review queue (`queue.json`, `make_gallery.py`, `pictures/`) |
| `ui/phase3/mockups/e/` | **Lineage, the direction that was chosen.** The app's look is measured against it. `mockups/shared/` is what every direction shares; `mockups/RULES.md` is what a mockup may draw |
| `ui/phase4/` | **The plan for building Lineage into the app** (`plan.md`), its two reviews, and pictures of each built part beside the mockup |
| `ui/round2/`, `ui/phase3/critique/` | The critics' reports on each direction. Text only: see below |
| `specs-intake/` | Every spec a teammate handed in, as handed in, with the intake reviews and the pages written back to them |
| `room-width-design.md` and its four reviews, `width/` | The design of the 1 km limit, checked against the code four times, and its trial on the real server |
| `merge-joins-design.md`, `merge-joins-review.md`, `send-limit-review.md`, `002-core-loop.md` | The design of merges that keep conversations and its review, the send limit's review, and spec 002 as the lead first wrote it on 2026-11-13 (the one in force is `docs/specs/002-core-loop.md`) |
| `demo/` | The demo video (`blip-demo-hd.webm`), the flow chart of how rooms form, the text prepared for Devpost, the stage page a demo is played on, and the script that records it |
| `phones/` | Pictures from the first runs on Android emulators |
| `brand/` | The logo as fetched from the team's website |
| `HANDOFF-2026-11-14-evening.md` | An earlier note of where things stood, written for a pause on the first day. Superseded by `docs/HANDOFF.md`; kept as a record |
| `process-log.md` | The lines about this project from the first owner's log of process failures: what went wrong in how the work was done, and why |
| `LEFT-OUT.txt` | Every file that was not copied, with its size |

## What was left out

451 files, 109 MB: pictures only. They are the pictures of the directions that were not chosen (`ui/phase3/mockups/a`, `b`, `c`, `d`, `f`), of the critics' rounds (`ui/round2/`, `ui/phase3/critique/`), raw frames (`ui/phase3/pictures/_raw*`), and six earlier takes of the demo video. Their text is here; a report that names one of those pictures names a file that is not. `LEFT-OUT.txt` lists each.

Two text files are left out as well, here and in the archive below. `ui/round2/research-nodriver-quirks.md` is a research note about another app of the first owner's, written to tell the designers of this look what kind of invention the owner liked; it describes that app, not this one, and three briefs here still name it. `demo/railway-first-deploy.log` is the host's log of the first deploy, which holds the host's own ids for the first owner's project; what that deploy showed is written in `docs/DEPLOY.md`, under "The first deploy".

The whole folder as it stood on 2026-11-23, those pictures included and with no path rewritten, is attached to the GitHub repository as one archive, on the release named `handoff-2026-11-23`.
