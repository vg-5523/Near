# Reply to "your answers are in, and 14 questions are left"

From Ethan, 2026-11-14.

## The 14 questions

| # | Answer |
|---|---|
| 1 | The player who leaves the room mid-game loses, the same as closing the app for 2 minutes. The other player gets any stake. |
| 2 | Take it. |
| 3 to 5 | Take all three. |
| 6 | Take it. |
| 7 | No. Keep all three words ("none or a few", "some", "lots") in every version, including the cut line. |
| 8 | Take it: the word changes at most once in 30 seconds. |
| 9 to 12 | Take all four. |
| 13 and 14 | Take both. |

## The two revised specs

Cuss filter and Room polls both look right to me. I accept the lead's defaults in both, with these changes:

- **Cuss list:** remove the 42 everyday words the review flagged, so health-class words and words someone needs to report harm aren't hidden. That leaves 263 entries. The new file is attached as `cuss-list-v2.txt`, and these are the removed words:

  anal, anus, balls, bloody, clitoris, cracker, crackers, cripple, erection, gypsy, hell, homo, jerking, masturbate, masturbating, masturbation, molest, molester, naked, nipple, nipples, nude, orgasm, orgasms, paedophile, pedo, pedophile, penis, penises, pornography, puss, rape, raped, raping, rapist, scrotum, sex, slant, testicles, vagina, vaginas, vibrator

- **Room polls, the reviewer's three observations:** fix all three.
  1. A second press of "close" while the first is still going is ignored, with no "already closed" message.
  2. Control and text-direction characters in a question or an answer are refused, the same as nicknames refuse them.
  3. When a poll closes early and frees a place, the "room full" wait updates at once.

## Your defaults

- **Crowd pulse:** messages from both sides of a merge count. Fine.
- **A challenge to someone who has blocked you** looks sent and goes unanswered. Fine.
