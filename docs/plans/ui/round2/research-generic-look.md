# The generic look, and how to get out of it

Written by a research agent (Claude Fable 5.2) on 2026-11-14, for the three designers drawing round 2. It answers one question: what do people mean by a "vibecoded" look, and what does authored work do instead. Everything here comes from public web sources read on that day. Nothing in it is a rule; the self-test and the chat list are the researcher's own and are marked so.

**How sure** is marked in each row:
- **Measured**: counted on real sites (one study, Krebs, April 2026).
- **Several**: three or more independent sources name it.
- **Few**: one or two sources.
- **Inference**: the researcher's reading, no source says it outright.

Almost all sources are opinion pieces by designers and developers. That is fine as evidence of what people *consider* generic, which is the question. It is not evidence of what users aged 14 to 22 think; nobody tested that (see the last section).

## 1. The tells

The shared explanation, stated by the model maker itself: models "tend to converge toward generic, 'on distribution' outputs. In frontend design, this creates what users call the 'AI slop' aesthetic" (Anthropic cookbook, Oct 2025). The look is the average of the training data plus the untouched defaults of two libraries, Tailwind and shadcn/ui. One study put it this way: "Is this bad? Not really, just uninspired" (Krebs).

| # | The tell | Where it comes from | How sure | Direction of escape |
|---|---|---|---|---|
| 1 | **Indigo or violet accent; purple-to-blue gradient** on buttons, headers, text. "VibeCode Purple." | Tailwind UI's demo buttons were `bg-indigo-500`; its author joked in Aug 2025 that he wanted to "formally apologize" for it. Models learned "modern = purple". | Several, plus measured (gradients on 28% of sites, purple buttons on 11%). The single most named tell. | Take colour from what the product is about. One dominant, one accent, one neutral. Name colours by their job, not their look. |
| 2 | **Inter (or Roboto, or the system face) for everything**, at default sizes. | Default of shadcn and most starters. "Inter is a genuinely good typeface"; the tell is that nobody chose it. | Several. | "Change the font first" (Canatselis). One face with an opinion for display, one plain face for reading. |
| 3 | **The "distinctive" fonts everyone gets:** Space Grotesk, Geist, Instrument Serif, Syne, Fraunces; one italic serif word in a sans headline. | What a model picks when told to be interesting. Anthropic's own prompt admits it: "You still tend to converge on common choices (Space Grotesk, for example)". | Measured (16% of sites) plus several. | Do not pick from a list of interesting fonts. Pick for a reason you can say aloud. |
| 4 | **Everything in a card.** Identical rounded boxes, one radius everywhere, the same soft grey shadow, cards inside cards. "The interface is more container than content." | shadcn and Tailwind defaults (one radius token, `rgba(0,0,0,.1)` shadow). "The model applies this rule without any cost function for visual weight." | Several, plus measured (default shadcn on 24% of sites). | Group with space, alignment and type. Remove the box and see if it still reads. Let one thing be bigger. |
| 5 | **A coloured stripe down the left or top edge of a card.** | A model's way of adding colour to a card. One designer: "almost as reliable a sign of AI-generated design as em-dashes for text". | Measured (13%) plus several. | Delete it. |
| 6 | **Emoji doing an icon's job:** in navigation, bullets, headers, empty states. Sparkles, rockets, waving hands. | Onboarding and marketing copy in training data "use emojis constantly". | Several name it as a top tell. Measured as rare in navigation (4%), so it is loud more than it is common. | Emoji belong in what *people* say. The app's own controls need marks that form one system. |
| 7 | **The stock icon set, untouched:** thin-line icons (Lucide), an icon above every heading. | The default set of shadcn. "Thin-line and slightly generic." | Few to several. | Draw or generate your own marks, or use words. If a set, change its weight and use it sparingly. |
| 8 | **Dark theme with glow:** near-black ground, neon or cyan accent, coloured glows, frosted-glass panels, mid-grey text that barely passes contrast. | "Dark background plus glow equals premium" (Fountain Institute). | Several, plus measured (dark with grey text 20%, glass panels 17%). | An effect must respond to the user or say something. Check the contrast of the grey. |
| 9 | **Gradient text; glowing gradient borders.** | "Text used as a canvas for decoration instead of communication." | Few to several. | Solid colour for anything read. |
| 10 | **Template trim:** a pill badge above the headline, tracked ALL-CAPS labels over every section, items joined by middle dots (A · B · C), monospace for small labels, an arrow added to every link. | Appears "whatever the subject" (Anthropic's design skill, read 2026-11-14). | Several, plus measured (all-caps labels 11%, pill badge 5%). | Add a label only where the screen fails without it. |
| 11 | **Decoration that pretends to be information:** status dots, "Live" badges, tiny charts, rows of numbers that map to nothing. | Learned from developer tools and dashboards. | Several. | "Every status indicator should map to a defined state." |
| 12 | **Sameness of rhythm:** everything centred, the same gap everywhere, three equal things in a row, every button the loud one. | No editorial judgement: "uniform everything". | Several. | Decide what matters most on the screen and make it visibly so. |
| 13 | **Motion without a point:** everything fades in the same way, bouncy overshoot on everything, or nothing moves at all. "Polish theater." | "AI tends to add animation to everything." | Few to several. | Motion only where it shows what happened or where something went. |
| 14 | **Copy with no author:** "Build faster. Ship smarter." "Seamless." "Oops! Something went wrong." Em-dashes everywhere. Text that explains the obvious. The same button label on every screen. | Model habits; marketing copy in training data. | Several for marketing copy. Few for in-app wording. | Ask: would a real person on this team say this out loud? |
| 15 | **Only the happy path is designed.** No empty, loading, failed or offline state. | "AI nails the happy path every time." | Few. | Draw the unhappy states with the same care. |
| 16 | **The new defaults (2026):** warm cream ground + high-contrast serif + terracotta accent; or near-black + one acid-green accent; or a newspaper look with hairlines and no radius. | What models produce once told to avoid purple. "Tell a model to avoid purple and be distinctive and it walks to the next densest cluster... You have moved, not escaped" (Davenport, July 2026). Anthropic's skill lists these three by name. | Few, but one is the model maker. | See below. |

**On row 16, the trap this report is meant to prevent.** Avoiding a tell by taking its opposite lands on the next cliché. The sources agree on the way out: the choice must come from the subject. "The subject's industry, subject matter, materials, and vernacular are where distinctive visual choices come from" (Anthropic's skill). Any of these looks is legitimate when chosen for a reason; "they are defaults rather than choices, and they appear regardless of subject."

## 2. In a chat app

**No source discusses a phone chat app.** The commentary is aimed at landing pages and dashboards. This list is the researcher's mapping of the sourced tells onto chat screens (inference throughout; the row it derives from is in brackets). The only mobile-specific source, Expo's own blog (June 2026), says only: "Vibe-coded apps all look the same" and "feels like a template that got content poured into it."

- Your own bubbles in indigo, violet or a gradient; the other person's in pale grey. [1]
- The conversation list as a stack of rounded, shadowed cards. [4]
- Avatars as initials in pastel circles, each with a green dot that means nothing precise. [11]
- An emoji as the empty state ("👋 No messages yet. Say hi!"), emoji in the tab bar or section headings. [6]
- A bottom bar of four thin-line stock icons: Home, Chats, Profile, Settings. [7]
- Frosted-glass header and tab bar; a glow round avatars or the send button. [8]
- A typing indicator of three bouncing dots; every bubble fading in the same way. [13]
- Tracked all-caps section labels ("TODAY", "NEARBY"), pill badges, middle dots in the small print. [10]
- A cheerful system voice that belongs to nobody: "Oops!", "You're all caught up! 🎉", "Welcome back". [14]
- Only a full, lively conversation is drawn; no empty room, failed message or lost connection. [15]
- Dark by default, near-black with one neon accent. [8, 16]

Bubbles themselves are not a tell. They are a convention people rely on. The tell is a screen where nothing was decided.

## 3. What authored work has in common

Drawn from the sources and the examples below:

1. **One idea, spent in one place.** "Spend your boldness in one place... keep everything around it quiet and disciplined" (Anthropic's skill).
2. **The idea comes from what the product is,** not from a style menu.
3. **A constraint taken seriously** often *is* the idea (Wordle, BeReal, Balatro).
4. **Ordinary things stay ordinary.** The keyboard, the back action, where you tap to send.
5. **Delight is rationed.** "Delight tends to increase as the frequency of feature usage decreases" (Family). Daily actions get a small touch; rare moments get the big one.
6. **Motion explains.** "We fly instead of teleport" (Family).
7. **The voice lives at the edges:** loading, empty, error. Never in the path.
8. **It was iterated until it could be read** (Persona 5).

| Product | The one idea | Why it does not hurt use |
|---|---|---|
| **Wordle** (one person, 2021) | One puzzle a day. The grid of coloured squares is the whole identity, including what people share. | "Wordle's simplicity lies in its UI": the game, a help screen, sharing, stats. Nothing to learn but the game. (Opinion, 2022.) |
| **BeReal** | One moment a day, two minutes, both cameras. The app around it is nearly bare. | The constraint replaces features. A 2024 study also found its cost: pressure to post, and "a dull and monotonous user experience". A constraint needs room to breathe. |
| **Balatro** (one developer) | The whole game sits behind old CRT glass. Scanlines "are the world, not a filter". | "The curvature vignette is subtle enough to not distort gameplay"; cards were drawn to work with the scanlines. Texture carried everywhere, kept under the content. (One design blog.) |
| **Persona 5** | Menus with the story's attitude: red, black, white, type set at angles. No other colours except health and magic bars. | The information always sits on the white side and lines lead the eye (Siliconera, 2017, reporting the makers' talk). The director said the first versions were "impossible to read", fixed by "lots of tweaking" (via a search summary of Kotaku). A big team made it, but three colours, an angle and type are cheap. |
| **Nothing OS** | Monochrome and dot-matrix marks, so nothing shouts. Its design lead calls it "functional aesthetics". | An honest warning as much as an example: a reviewer found it "makes apps difficult to find", and Nothing later pulled its dot font back from body text for readability (search summary). A display mark is for titles, not for reading. |
| **Family** (a wallet) | Motion as continuity; options arrive in trays when they become relevant. | "We didn't plan to add motion for the sake of it." Each movement shows where something went. Its audience is older than 22; designers cite it often. |
| **Discord** | Humour in small places. Loading lines such as "Discord was almost called Wyvern before we picked our name. Not too proud of that one." A robot hamster on the 404 page. | The jokes live where the user is waiting or lost, not where they are working. Users do tire of repeats, and the lines were toned down around 2020. (Community archives only; no official source.) |
| **Teenage Engineering** | The limits of the device are the product. | "Limitations actually spark your creativity" (its founder, reported second-hand). Few controls, each with one job. |

None of these depends on illustration a small team could not make. Each could be described to a stranger in one sentence.

## 4. The lines not to cross

- **Contrast.** Body text needs 4.5:1 against its ground; large text (18pt, or 14pt bold) needs 3:1. "Fonts with extraordinarily thin strokes or unusual features" are "harder to read, especially at lower contrast levels" (WCAG 1.4.3). Bold colours fail too: yellow and cyan on white do not pass (NN/g, 2025).
- **Display type stays in display sizes.** Pair an unusual headline face with a neutral one for reading, and avoid "overly decorative or condensed typefaces for paragraphs" (NN/g). In a chat app the messages are the body text and the most-read thing on the screen. Nothing and Persona 5 both had to retreat here.
- **Text over glass, gradients or photos.** "One of the most significant issues with glassmorphism stems from text readability problems"; text "can fall over multiple colors" (NN/g, 2024). Check contrast against the worst spot behind the text.
- **Things to tap.** At least 24 by 24 CSS pixels (WCAG 2.5.8). The platforms ask for more, about 44 points on iOS and 48 on Android (from the researcher's memory, not checked today).
- **Novelty in the look, convention in where things are.** Snapchat's 2018 redesign moved familiar things; more than a million people signed a petition and the company rolled part of it back within months. A 2026 study counted 1,970 hidden gestures across 81 popular apps and found some had no visible alternative (via a search summary). If an action exists only as a gesture, it does not exist for many people.
- **Motion.** Movement can cause "dizziness, nausea and headaches" in people with inner-ear disorders; parallax is a named trigger (WCAG 2.3.3). Every animation must be removable by the phone's reduce-motion setting, with nothing lost.
- **Play that is really pressure.** Robinhood removed its confetti in March 2021 after regulators cited it as manipulation of inexperienced users. A March 2026 study of 300 people aged 13 to 21 found streaks are kept up from fear of friends: "otherwise I'm afraid they'll get angry". The UK children's code (it covers under-18s) says: "Do not use nudge techniques to lead or encourage children to provide unnecessary personal data or turn off privacy protections" (via a search summary of the regulator's page). Celebrate what someone did. Never punish them for being away.

## 5. A self-test

The researcher's own, built from the above. Put each question to one screen. Every **yes** is a warning.

1. Could this screen belong to any of fifty other apps if the name were removed?
2. Is anything here simply what the tool gives first: a colour, a typeface, a radius, a shadow, an icon set, an emoji standing in for an icon?
3. Asked "what is the one idea?", would you need more than a sentence, or fail to point to it on this screen? Is the boldness spread across many things?
4. Does the grouping fall apart if you delete every card outline, shadow and gradient?
5. Did you leave one cliché by taking its listed opposite (cream and serif, black and acid green, hairlines and no corners)?
6. Is the text people read most, the messages, set in the display face, set small, or below 4.5:1?
7. Would a first-time user have to be told how to send, go back, or see who is here?
8. Is there movement that explains nothing, or that cannot be switched off?
9. Does any playful touch punish absence, or push someone to stay longer or share more?
10. Is the empty, failed or offline state missing, or plainly less cared for than the full one?

**The best single question** is the fifth. The first catches the old generic look. The fifth catches the designer who has read a list like this one.

## 6. What could not be found or confirmed

- **Nothing on phone chat apps specifically.** Section 2 is inference. Mobile evidence in general is thin.
- **Nothing on what people of 14 to 22 themselves call generic.** Every tell comes from designers and developers. A 2026 Creative Bloq piece on Gen Z "anti-design" exists but could not be read.
- **Whether thick black borders and hard shadows (neo-brutalism) are now an AI default.** No source says so; sources call it the reaction *against* the AI look. That it is the next cluster is a risk, not a finding.
- **The Krebs numbers differ between two reports.** His page (read directly) says 1,590 sites, of which 22% showed four or more patterns and 46% one or none. Gigazine's report of the same study says 500 sites and gives the per-pattern percentages used in the table. The per-pattern figures rest on Gigazine alone.
- **The Tailwind author's exact words** rest on secondary reports; the original post was not read.
- Two often-cited pieces could not be opened: "AI design isn't ugly, it's fluent" (uxdesign.cc, blocked) and the Impeccable anti-pattern catalogue (page gone). A third-party catalogue (pixelslop) was read in its place.
- **Second-hand items,** marked in the text: the Persona 5 director's quote, Nothing's font retreat, the hidden-gesture study, the UK code's wording, the Teenage Engineering quote, Discord's voice (community archives), and Balatro's design award (one blog).
- One source (925studios) shows two different dates.

## Sources

Read directly unless marked "summary".

**The tells**
- Anthropic, "Prompting for frontend aesthetics", 2025-10-21. https://platform.claude.com/cookbook/coding-prompting-for-frontend-aesthetics
- Anthropic, frontend-design skill, read 2026-11-14 (reported rewritten June 2026). https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md
- Adrian Krebs, "Scoring Show HN submissions for AI design patterns", 2026-04-20. https://adriankrebs.ch/blog/design-slop/
- Gigazine's report of the same, 2026-04-23. http://gigazine.net/gsc_news/en/20260423-design-slop
- Jeff Humble, Fountain Institute, "7 Signs a UI Has Been Vibe Coded", April 2026 (opinion). https://www.thefountaininstitute.com/blog/signs-vibe-coded-ui
- Kosta Canatselis, "Spot the slop", 2026-07-23 (opinion). https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c
- John Davenport, "How to Keep Your Website From Looking Like Every Other Vibe Coded Website", 2026-07-26 (opinion). https://codemyspec.com/blog/vibe-coded-websites-look-the-same
- "Ask HN: How can you tell a site/app is vibe coded?", about August 2026. https://news.ycombinator.com/item?id=49290499
- Jonathan, Robots on Payroll, "How to avoid that vibe coded look", 2026-07-21 (opinion). https://robotsonpayroll.substack.com/p/how-to-avoid-that-vibe-coded-look
- Jocelyn Lecamus, Utsubo, "The 'Built with AI' Tell", 2026-06-23 (agency opinion). https://www.utsubo.com/blog/built-with-ai-trust-signals-2026
- 925studios, "AI Slop Fonts and Gradients", 2026 (agency opinion). https://www.925studios.co/blog/ai-slop-design-tells
- "You don't have to make AI slop", 2026-04-30 (opinion). https://blode.co/writing/you-dont-have-to-make-ai-slop
- "Why Your AI Keeps Building the Same Purple Gradient Website", 2025-10-26. https://prg.sh/ramblings/Why-Your-AI-Keeps-Building-the-Same-Purple-Gradient-Website
- pixelslop pattern catalogue, v0.3.8, 2026. https://cdn.jsdelivr.net/npm/pixelslop@0.3.8/dist/skill/resources/ai-slop-patterns.md
- Bilal Shahid, "How to tell if an app was vibe coded", 2026-09-06 (vendor). https://axonbuild.com/blog/how-to-tell-if-an-app-was-vibe-coded/
- Lawrence Arya, VP0, "Why Does My AI App Look Generic?", 2026-06-25 (vendor). https://vp0.com/blogs/why-does-my-ai-app-look-generic.md
- Nicolas Solerieu, Expo, "How to apply professional design principles in AI app development", 2026-06-23. https://expo.dev/blog/how-to-apply-professional-design-principles-in-ai-app-development

**Authored work**
- "Family Values", 2024-07-08. https://benji.org/family-values
- Kim et al., "Sharing, Not Showing Off" (BeReal), Proc. ACM HCI, CSCW 2024. https://arxiv.org/html/2408.02883v3
- Nishad Shah, "Why Wordle won", 2022-02-27 (opinion). https://nishad.substack.com/p/why-wordle-won
- Blake Crosley, Balatro design guide, undated (opinion). https://blakecrosley.com/guides/design/balatro
- Alistair Wong, Siliconera, on the Persona 5 interface talk, 2017-11-13. https://www.siliconera.com/?p=668266
- Kotaku on the Persona director's remarks, 2024 (summary). https://kotaku.com/metaphor-refantazio-persona-5-menu-ui-hashino-1851667088
- James Pero, Inverse, interview with Nothing's software design lead, 2023-12-14. https://inverse.com/tech/nothing-phone-2-software-bruno-viegas-interview
- Discord loading lines, community archive, 2020-08-08. https://gist.github.com/advaith1/540543d6a2b7fd66abdb0eb02c002f88
- Tommy Geoco, "You can't prompt this", 2025-04-30 (opinion). https://uxtools.co/blog/you-can-t-prompt-this

**The lines**
- W3C, WCAG 2.2: Contrast (Minimum). https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- W3C, WCAG 2.2: Target Size (Minimum). https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- W3C, WCAG 2.2: Animation from Interactions. https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- Megan Brown, NN/g, "Glassmorphism", 2024-06-07. https://www.nngroup.com/articles/glassmorphism/
- Hayat Sheikh, NN/g, "Neobrutalism", 2025-04-11. https://www.nngroup.com/articles/neobrutalism/
- MacRumors on Snapchat's rollback, 2018-05-11 (summary). https://www.macrumors.com/2018/05/11/snapchat-rolls-back-design-changes-update
- CNBC on Robinhood's confetti, 2021-03-31 (summary). https://www.cnbc.com/2021/03/31/robinhood-gets-rid-of-confetti-feature-amid-scrutiny-over-gamification.html
- Bits of Freedom, Snapchat gamification study, 2026-03-10 (summary). https://www.bitsoffreedom.nl/en/2026/03/10/the-influence-of-snapchats-gamification-features-on-young-people/
- UK ICO, children's code, standard 13 (summary). https://ico.org.uk/for-organisations/guide-to-data-protection/ico-codes-of-practice/age-appropriate-design-a-code-of-practice-for-online-services/13-nudge-techniques
- "GhostUI: Unveiling Hidden Interactions in Mobile UI", 2026 (summary). https://arxiv.org/html/2601.19258
