# The tools for parallel work

The scripts that let several agents build on one Windows machine without reaching each other's work: the slot tool, the worktree setup, `dev:start` and `dev:stop`, and the land script. They exist to enforce `docs/PARALLEL.md`, and their worst failure is stopping or deleting something that belongs to someone else.

## What it covers

Folders: the root `scripts/` (not `scripts/check.ts` and `scripts/typecheck.ts`, which are the gate's), `lint/`, `workspaces.js`.

Not here: the gate itself, in `docs/zones/gate.md`. The rules the tools enforce, in `docs/PARALLEL.md`.

## Invariants and contracts

- **A process is stopped only if this worktree's tools started it and it is still that process.** A record is written in the same tick as the spawn. "Still that process" means the same id and a creation time inside the instant of the spawn; an id whose creation time is outside it belongs to another program and is left running. Nothing is ever chosen by name, port or command line. Proof: `scripts/lib/processes.test.ts`, `scripts/lib/dev.test.ts`.
- **"Unknown" is never alive and never gone.** When the system cannot be asked, the tools stop nothing, drop nothing and say so. Proof: the same tests.
- **A service row's entry is the server itself.** A launcher that starts the real server in a child and exits leaves a root that is gone, and the tools then never stop its descendants. A watcher that restarts the server in a child makes `/whoami` answer another id, and the proof fails.
- **A service inherits the shell's environment.** A `CI` or `PORT` set by an agent's shell reaches it. A row sets everything its service depends on.
- **A proof is this worktree's or it is not a proof.** `whoami` compares the recorded process id; `header` compares a value only this worktree's server would send; `answers` is the weaker kind and says so. Proof: `scripts/dev-services.test.ts`, `scripts/lib/dev.test.ts`.
- **The scripts use Node's built-ins only,** because the setup script runs before `node_modules` exists. The one exception is `scripts/lineage-vectors.ts`, which imports `prettier` to write its generated file as the format check reads it; it is run by hand, after setup, never by the setup or the gate.
- **The Lineage mockup's script keeps state between draws:** the top bar's height, which the gauge reads, and the direction's options, which the bar and the pile read. A new table in `scripts/lineage-vectors.ts` draws the whole page for each input, never one part alone, and sets the options back (`setOptions(null)`) when it ends. Its readers in `scripts/lib/mockup.ts` name every kind of part they accept and fail on any other; a new reader does the same, so that a part the mockup renames stops the table being written instead of being read as absent. Proof: `scripts/lib/mockup.test.ts`.
- **The land script merges the commit it checked, by its id,** and verifies after the merge that `main` is that merge, with the checked commit as its second parent and the checked tree as its tree. It never forces. Proof: `scripts/lib/land.test.ts`.
- **The check runs in a live worktree, on ignored files too.** The land script refuses a worktree whose install does not match its lockfile; an edit made and reverted during the check is invisible to it.
- **`git worktree remove` follows a junction and deletes what it points to,** and npm links every workspace with one. The land script unlinks them first and refuses if one points outside the worktree. A folder left behind is removed with Node's `rmSync`, which does not descend into a link, never with a recursive shell delete. Proof: `scripts/lib/land.test.ts`.
- **A lock is never broken by a tool.** A tool that finds one says where it is, who holds it, and whether that holder still exists; a person removes a left-over one. Proof: the lock tests in `scripts/lib/`.
- **A test never calls the real claim.** `claimSlot` with a temporary store is the seam; `claimWorktreeSlot` reaches the real slot store. Every test stays in its own temporary folder.
- **Every test run rewrites `.dev/test-report.json`,** which the land script reads. A report from another run in the same worktree would be read as this one's; the exit code must also be zero.

## What has gone wrong

- The clean-up in the tools' own tests stopped a process by its bare id, the very thing the tools exist to prevent. A test that ends a process checks it is still the one it started.
- A stop that checked a process's start time and then opened the process again by id left a gap in which the id could change hands. The check and the stop use one handle.
- A service that crashed just after starting was still "stopped" by its id, which Windows could by then have given to another program. A process Node has seen exit is never stopped by id.
- An empty branch "landed", and its worktree and branch were deleted. `land -- main` stripped the main checkout's own links. A script that deletes refuses the degenerate case by name.
- A lock's holder that finished while a waiter was asking about it was reported as left over, with advice to delete a free lock. An answer about a lock is read again before it is acted on.
- The compiler's advice on a missing extension, `./x.js`, passes the type check and fails under Node. The import rule refuses it.

## Reuse

`scripts/lib/dir-lock.ts` for a lock; `scripts/lib/processes.ts` for starting, recording and stopping a process; `scripts/lib/git.ts` for any git or npm child, which drops the variables a git hook would leak; `scripts/lib/paths.ts` for every path under `.dev/`; `workspaces.js` for the workspaces and their tsconfigs.

## How to verify

`npm run check`. Then by hand, since these tools act on the machine: `npm run dev:start` and `npm run dev:stop` with a bystander process of your own left alive; two worktrees at once, each `/whoami` naming its own; `npm run setup` twice at the same moment. The land script is tried only in temporary repositories, never against the real main checkout. A real Ctrl+C has run in no test: the interrupt tests use a stand-in.
