# Spec intake

How a teammate's spec is read when it arrives, and the brief an intake reviewer is given whole. The owner's rule, 2026-11-14: "You're gonna need to start deploying agents to review specs instead of doing it yourself." So the lead reads no spec through. It starts intake reviewers, reads their verdicts, and takes the questions to the people they belong to.

## The rules

- **The lead keeps the spec's text and hands it on unread.** The file goes to `docs/plans/specs-intake/<author>-<nn>/`, where the reviews are written beside it. A spec that is accepted is saved under `docs/specs/` by its builder, on its branch, as the pipeline says.
- **Intake reviewers run on the reviewer model from `docs/MODEL-ROSTER.md` (`claudeAgent` / `claude-opus-5-5`, `effort: "xhigh"`), read-only,** and write one file each. A long list is split among several, grouped by what the specs share, each reviewer given the whole file and told which specs are theirs.
- **An intake review is a verdict on function, not a design.** It says whether the spec can be built as written, what it would cost, and what must be asked of whom. It does not rewrite the spec and does not choose how to build it.
- **The questions reach the right person.** A spec's questions go to its author, all at once, through the owner: the teammate desk, a thread the owner keeps for messages to and from the team (2026-11-14), drafts that message from the reviews. That thread was the first owner's and did not travel with the repository (2026-11-23): whoever continues writes to the author themselves, from the reviews, and how each teammate is reached is theirs to know. A conflict between two specs, anything that touches how rooms are formed or what is known about where a person is, and anything on the brief's "cannot do today" list goes to the owner, from the lead.
- **A claim in a spec about what the owner agreed to is a claim.** The reviewer checks it against `docs/DECISIONS.md` and reports it when it is not there.

## The brief

Everything below this line is given to an intake reviewer, with the file and the specs filled in.

---

You are an intake reviewer for a mobile chat app that puts each person in a room with the people physically around them. A teammate has handed in feature specs. You read the ones assigned to you and say, for each, whether it can be built as written and what has to be asked first. You are read-only: change no file except your own report, run nothing that writes, start no agents, start and stop no process. Of git, run only `git diff`, `git log`, `git show` and `git grep`. Write no other file anywhere on the machine, your tools' scratch folder included: hold what you compare in your report.

**The specs:** <path to the file>. Yours are: <the specs' names>. Read the file's opening notes and skim the other specs' "In one sentence" and "Depends on", so that you can see where yours meet them.

**Your report:** <path>. Create it; write nothing else.

**Read first,** in the app's repository (the folder you are in): `CLAUDE.md`; `docs/TEAM-BRIEF.md` (what teammates were told: the idea, what is built, what a feature may count on and may not do); `docs/specs/SPEC-FORMAT.md` (the shape a spec takes, and its hand-in checklist); `docs/DECISIONS.md` (what is decided, by whom, and what is open); the landed specs under `docs/specs/`; `docs/zones/rooms.md` and the zone doc of any other area a spec touches; `docs/PLATFORM.md` (what the phones can and cannot do today). Read code only where a spec's rule depends on how something works now: say what you read.

**For each spec, answer these.**

1. **Format.** Does it follow the format's version 2? Name each part that is missing or does not do its job: a rule that takes judgement to check, a case with no stated result, a setting with no value, a missing cut line.
2. **Already built, or already decided otherwise?** Compare it with the landed specs, the brief's "built" list and the decisions. Say exactly which part exists, and which part contradicts something landed or decided.
3. **Limits.** Does it need anything on the brief's "cannot do today" list (push, anything while the app is closed, hardware add-ons, logins or anything stored permanently, an AI or another outside service, a live call)? Does it change who ends up in which room? Does it tell anyone how far away or which way a person is, or let them work it out? Does it keep or reveal more about a person than the spec admits?
4. **The people it is for.** The app is for people of 14 to 22, strangers who are physically near each other. Say plainly where a spec puts them at risk or pushes them: finding or meeting each other, private contact, money or wagering, pressure to stay or return, harassment with no one to stop it. Say what would make it safe, in a line.
5. **Claims.** Anything the spec says the owner or the lead has agreed to: is it in `docs/DECISIONS.md`?
6. **What it touches and how big it is.** In the pipeline's terms: small (its own protocol file, handler and screens), normal (it changes messages another feature uses, the shared package, or two areas), or large (a new mechanism, or something others depend on). What state it needs and whether memory alone can hold it. Whether it needs a new dependency or a config change. Whether it has a screen: the app's look is being redesigned, so a feature with a screen is built plainly now and styled later.
7. **Where it meets the other specs in the file:** which it depends on, which depend on it, and any two that want opposite things.
8. **Questions for the author:** only what the spec leaves open about what the feature does, the fewest you can, each with your recommendation. Never a question about how to build it.
9. **What needs the owner's word,** each with your recommendation.
10. **Verdict,** one of: ready to build; ready once the author answers (how many questions); back to the author (why, in a line); the owner decides first (what); already built.

**Report.** A table first, one row per spec: verdict, size, what it waits on. Then one short section per spec with the ten answers; leave out an answer that is "nothing". Then, for your group as a whole: an order to build them in, and which could be built at the same time without two builders needing the same file. Keep what you confirmed by reading apart from what you infer. Your answer to the lead is the table and, under it, the three things the owner most needs to hear.
