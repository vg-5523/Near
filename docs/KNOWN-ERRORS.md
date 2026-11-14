# Known errors

Every failure already hit and fixed, so that none is diagnosed twice. **When anything fails, search this file for the error's text first.** (The practice is from the owner's Chromium project.)

When you hit a new failure, tell the lead at once, with its exact text, so that agents working beside you hear of it before your branch lands. Then add it under the heading it belongs to. If it is already here, add where you saw it.

A behaviour fix needs a confirmed cause. If nothing confirms the cause, add instrumentation and say so here. Do not guess a fix.

## Format

```markdown
### <the exact error text, or "Symptom: ..." when there was no message>
- **Where:** the command, tool or screen.
- **Cause:** what was actually wrong. Write "not confirmed" if you only stopped it happening.
- **Fix:** what to do.
```

## Tools and builds

## Devices and networks
