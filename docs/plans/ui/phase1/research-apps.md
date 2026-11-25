# Existing apps: why the good ones feel good

Research input for the design brief. Written by the research agent for the lead, 2026-11-14. It designs nothing and decides nothing; every "lesson" is a candidate for the lead and the owner to accept or drop.

## How to read this

**I could not use any of these apps.** Everything here comes from reading. Each claim carries one of these labels (the labels are my own scheme):

- **[maker]** the company's own post, help page, documentation or patch notes.
- **[regulator]** a regulator's own publication.
- **[research]** a survey or a paper.
- **[observer]** press, a teardown, a student paper, a parent guide, or a component vendor describing a common pattern.
- **[recalled]** my own recollection of how an app behaves, with no source found in this pass. Treat it as something to check on a phone, not as a fact.

Two further limits. Pages were read through a fetch tool that summarises them, so a quotation should be re-checked at its URL before it is quoted onward. And 70 of the 90 sources were seen only as search excerpts; the source list at the end says which. Words inside quotation marks are as the tool reported them; where I was not sure a phrase was verbatim I left the marks off.

Platform guidance, accessibility and performance numbers belong to the other researcher and are not repeated here.

---

## 1. Summary (one page)

### What the good ones share

1. **They open on the one thing the app does.** Snapchat opens on the camera, TikTok on a playing video. No tour, no menu, nothing to read first.
2. **Speed is treated as design.** Discord's 2023 mobile rebuild is described mostly in launch-time numbers; Messenger's rewrite in "twice as fast to start". The first ten seconds are mainly how long the app takes to be usable.
3. **A person's own action is acknowledged at once, in place.** A sent message is in the thread immediately; its state is a small mark on the message; a failure is fixed by tapping the message itself.
4. **What a person is reading never moves.** Scrolling up pauses the flow; a count says what was missed; one tap returns.
5. **State about people is kept out of the message stream as rooms grow.** Slack and Twitch both stop sending join and leave lines above a size. Presence lives in a row, a count or a sheet.
6. **Identity among strangers is light, redundant and pre-vetted.** A name plus a colour or an emoji, drawn from a fixed set, not typed by the person.
7. **Place is said coarsely, is off or hidden by default, and a person can see what others see of them.** Every app that showed more than people expected was punished for it (Snap Map 2017, Life360 2020, Yik Yak 2022, Instagram Map 2025).
8. **Restraint.** One brand colour over neutrals, few things that animate, and a long list of features deliberately absent.
9. **They change slowly.** WhatsApp's design head writes of being "careful with changes that affect people's muscle memory".

### Where they truly differ

- **Bubbles on two sides, or one flat column.** iMessage, WhatsApp, Telegram and Instagram use sides and bubbles: intimate, turn-taking, few people. Discord, Twitch and YouTube live chat use one column with a coloured name: many voices, fast. It is a real choice, driven by room size and pace, and this app's rooms sit between the two.
- **Lasting identity or throwaway identity.** Discord and Telegram keep you the same person everywhere. Yik Yak, Jodel and Sidechat give no handle at all, or one that lasts a thread.
- **Playful or quiet.** Snapchat, Zenly and Bump use sound, haptics and characters. WhatsApp and iMessage are quiet. Zenly itself moved from rainbow colours to black and thin type in 2022, to appeal to a wider audience.
- **Presence as the feature, or presence hidden.** Snapchat shows who is in the chat right now; Clubhouse was a grid of faces. Twitch chat and Jodel show nobody.
- **Too many people: slow them or split them.** Twitch and YouTube slow senders or filter; Discord splits into channels.
- **Place: a map of people, words in bands, or only a radius.** Snap Map, Zenly and Life360 draw people on a map. Jodel says "here / very close / close / far". Yik Yak shows only that a post is within the radius.
- **Arriving: ceremony or silence.** Discord can greet each arrival with a line and a wave. Twitch says nothing.
- **Gone by default, or kept for ever.** Snapchat deletes; WhatsApp and Discord keep.

### The three things that matter most

No app studied has rooms that form by themselves, merge and split, with names that change when they do. For those moments there is no guide (section 4). For everything else the strongest evidence points one way: be instant, be honest about people and place, keep the stream for messages, and leave most things out.

---

## 2. The ten questions

### 2.1 The first ten seconds

**What the apps do**

- Snapchat opens on the camera: "Snapchat looks different when you first try the app because it opens to the camera", and the company ties this to having no open feed. [maker] (https://values.snap.com/news/snapchat-privacy-and-safety-the-basics)
- TikTok plays a video before a person has committed to an account; teardowns describe a short interest picker and then autoplay. [observer] (https://goodux.appcues.com/blog/tiktok-user-onboarding ; https://uxplanet.org/how-tiktok-design-hooks-you-up-6c889522c7ed) I found nothing from TikTok itself on this.
- Discord's 2023 mobile rebuild: "We've reduced app open time by 55% on Android and 43% on iOS", it caches recent messages so a chat has content at once, and it "designed mobile as its own independent experience" instead of a shrunken desktop. [maker] (https://discord.com/blog/improving-our-mobile-experience)
- Messenger's rewrite: "twice as fast to start"; "If the OS did something well, we used it"; more than 40 contact-list screens became one. [maker] (https://engineering.fb.com/2020/03/02/data-infrastructure/messenger/)
- **Location is asked for where it is used.** On Snapchat a person does not appear on the map until they open the Map, grant location, and separately choose to share; "location-sharing is off by default for all users when they first use our Snap Map". [maker] (https://values.snap.com/privacy/privacy-by-product ; https://values.snap.com/news/snapchat-privacy-and-safety-the-basics)
- **Notifications are explained before the system dialog.** BeReal shows its own screen saying why the notification matters (it is the product: one alert a day) and then asks. [observer] (https://tearthemdown.substack.com/p/bereal-product-case-study ; https://petapixel.com/bereal-guide/)
- **Counter-examples.** Fizz asks for location during sign-up to find the person's school; a parent-safety reviewer tells readers to decline. [observer] (https://protectyoungeyes.com/apps/fizz-app-review) Instagram's Map (August 2025) showed people themselves on a map when they opened it; many assumed everyone could see them, and Instagram's head said people "are confused" and that Instagram needed to do a "better job" of explaining. [observer quoting maker] (https://www.engadget.com/social-media/adam-mosseri-says-people-are-confused-about-how-the-instagram-map-works-184736070.html)
- **Apps where location is the product** (Yik Yak, Jodel) cannot show anything without it: Jodel's "posts are only displayed to other users within close (up to 20km) geographic proximity". [research] (https://arxiv.org/pdf/2205.04544)

**Why it works**

- The first screen is the product's one verb, so a person learns what the app is by seeing it. Nothing has to be read.
- A permission asked at the moment of use explains itself: the reason is on the screen.
- People judge by speed before they judge by looks. NN/g's teen study: "A slow-loading website is a deal-breaker", and teens "don't blame themselves, they blame you". [research] (https://www.nngroup.com/articles/usability-of-websites-for-teenagers/)
- The Instagram case shows the specific failure to avoid: a screen that does not separate "what I see about me" from "what others see about me".

Vendor blogs claim a pre-prompt lifts opt-in from about 30% to 60–75%. [observer, unverified] (https://www.appcues.com/product-adoption-academy/mobile-app-onboarding-101/priming-users-to-grant-mobile-apps-permission) I could not trace those numbers to data, and the mechanics belong to the other researcher.

### 2.2 The empty and waiting states

Makers write almost nothing about their empty states, so this section leans on the nearest relatives: game queues, the classic research on waiting, and the regulators' record of what counts as deception.

**What the apps do**

- **A game queue tells the truth about the wait.** Rocket League replaced vague population labels ("Good, Great, Amazing") with an Average Wait Time counter in the "Searching for Match" window, in minutes and seconds, capped at "> 10 Minutes", and hidden where there is no history to base it on. [maker] (https://www.rocketleague.com/news/patch-notes-v2-26/ ; https://www.epicgames.com/help/rocket-league-c-202300000001622/gameplay-c-202300000001682/what-is-the-average-wait-time-counter-in-rocket-league-a202300000014527)
- **A wrong estimate is resented.** Players of another game petitioned to replace an estimate that was "almost never accurate" with plain facts about the queue. [observer] (https://www.change.org/p/add-live-queue-statistics-to-the-finals-to-help-small-regions)
- **Nearby apps avoid emptiness by widening.** Jodel shows posts from up to 20 km; Yik Yak used a 5-mile radius; Jodel's "Hometown" lets a person read a place they are not in. [research; observer] (https://arxiv.org/pdf/2205.04544 ; https://en.wikipedia.org/wiki/Yik_Yak ; https://www.dailydot.com/news/what-is-jodel-app/)
- **Some fill the emptiness with fakes.** NGL, an anonymous app marketed to teens, "began automatically sending consumers fake computer-generated messages that appeared to be from real people"; it paid $5 million and was barred from offering the app to under-18s. [regulator] (https://www.ftc.gov/news-events/news/press-releases/2024/07/ftc-order-will-ban-ngl-labs-its-founders-offering-anonymous-messaging-apps-kids-under-18-halt) Student papers at several colleges report that Fizz paid student moderators to post 30 to 40 times a day; Fizz denies encouraging impersonation. [observer] (https://tech.caltech.edu/2023/04/fizz-asserts-control/ ; https://www.middleburycampus.com/article/2023/01/new-anonymous-social-media-platform-pays-students-to-promote-moderate-and-create-content-for-their-peers ; https://thebatesstudent.com/25408/features/whats-fizzin-the-bubblings-beneath-the-new-social-media-app-on-campus/)
- **Some pull people back with pressure.** BeReal's two-minute daily window is urgency by design. Outside estimates put its daily users falling from about 15 million to about 6 million after the first surge [observer] (https://en.wikipedia.org/wiki/BeReal); a January 2024 headline gives the company's own figure as 23 million [observer, headline only] (https://techcrunch.com/2024/01/24/bereal-which-now-has-23m-daus-is-onboarding-brands-and-celebs). The figures conflict and I did not resolve them. 5Rights names Snapchat streaks, and says even the "typing bubbles" of a reply can keep a child in a service they would otherwise leave. [research, advocacy] (https://5rightsfoundation.com/uploads/Disrupted-Childhood-2023-v2.pdf ; https://www.shropshirestar.com/news/science-and-technology/2018/06/14/childrens-online-time-should-be-public-health-issue-says-report) Snap's answer was that streaks are "designed to be light-hearted and fun". [maker, via the same press report]

**What is honest and what is a dark pattern**

- The FTC's 2022 staff report lists false activity messages ("39 other people are viewing this item"), false scarcity and fake countdowns; summaries of it note these are deceptive only when untrue. [observer summarising regulator] (https://www.huntonprivacyblog.com/2022/09/27/ftc-releases-report-on-dark-patterns/)
- The UK Children's Code, standard 13: do not use nudge techniques to lead children to give unnecessary data or weaken their privacy; nudges toward privacy and wellbeing are encouraged. [regulator] (https://ico.org.uk/media/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services-2-1.pdf)
- So, **honest**: a true count, a true reason, a true description of what will end the wait, and an offer to be told later that the person accepts in context. **Dark**: invented presence, software posing as people, counts that are not real, countdowns, guilt wording on leaving, a notification that claims activity that is not there.

**Why the honest version works**

Maister's 1985 propositions on waiting, still the standard reference: "Occupied time feels shorter than unoccupied time"; "Uncertain waits are longer than known, finite waits"; "Unexplained waits are longer than explained waits"; "Anxiety makes waits seem longer"; "Solo waits feel longer than group waits". [research] (https://davidmaister.com/articles/the-psychology-of-waiting-lines/) A waiting screen that explains the wait, gives something small to do and removes the worry "is it broken?" shortens the wait a person feels without lying about it.

### 2.3 The conversation itself

**Telling people apart**

- **Two layouts exist.** Sides and bubbles (iMessage, WhatsApp, Telegram, Instagram): a person's own messages on the right in the brand colour, everyone else on the left, with a name above each run in a group. [recalled] One flat column (Discord, Twitch, YouTube live chat): every line starts with a coloured name; there are no sides. [recalled]
- **Telegram gives each person one of seven colours**: "red, orange, violet, green, cyan, blue, pink", picked "once for every met peer" and adjusted to the client's theme; the colour carries through the person's name, their links and replies to them. [maker] (https://core.telegram.org/api/colors ; https://telegram.org/blog/reply-revolution)
- **Twitch corrects colours for legibility.** "Readable Colors" adjusts name colours that are hard to read. [maker] (https://help.twitch.tv/s/article/chat-basics?language=en_US) For channel colours Twitch converts to hue, saturation and lightness and generates "a different 'lightness curve' depending on the chosen color" to hold a 4.5 to 1 contrast. [maker] (https://blog.twitch.tv/en/2021/11/30/using-algorithms-to-meet-accessibility-requirements-for-color-contrast/)
- **Snapchat groups**: an observer of the 2016 launch says each friend's name shows in an assigned colour and turns grey when they leave the chat. [observer] (https://www.pmg.com/blog/snapchat-announces-group-chat)
- **Grouping.** Consecutive messages from one person share one name and avatar; a new group starts on a change of sender or after a gap in time. This is documented by component vendors as the common pattern; no maker I found writes about it or states the gap. [observer] (https://mui.com/x/react-chat/material/message-list/ ; https://getstream.io/chat/docs/sdk/react/guides/theming/message-ui/)

**Time stamps.** iMessage hides them: "Swipe left on the message bubble to see timestamps for all messages in the conversation." [maker] (https://support.apple.com/guide/iphone/send-and-reply-to-messages-iph82fb73ba3/ios) That swipe is an iMessage signature. WhatsApp prints the time inside every bubble beside the ticks. [recalled] Live chats show no times by default. [recalled] The pattern: the faster and more present-tense the room, the less time is shown.

**Reading while new messages arrive**

- Twitch: scrolling always pauses chat, whatever else is set; while paused, new messages "will no longer appear and push older messages up and off of the chat window". [maker] (https://help.twitch.tv/s/article/chat-basics?language=en_US) The 2014 post that introduced it called it "a top request". [maker] (https://blog.twitch.tv/en/2014/02/28/some-chat-updates-now-more-on-the-way-8251c655c86f)
- Telegram: scrolling up "summons a new button that will send you back to the bottom in one tap", and it "displays a handy unread message counter". [maker] (https://telegram.org/blog/edit)
- Discord: a bar reading "You're Viewing Older Messages" with "Jump To Present". [observer, a user's description] (https://support.discord.com/hc/en-us/community/posts/360032437011-Jump-to-present)
- Component vendors: follow new messages only while the person is within a small distance of the bottom. [observer] (https://mui.com/x/react-chat/material/message-list/)

**Too fast to read.** YouTube offers "Top chat" (filtered) against "Live chat" (everything) and a slow mode that sets a wait between a person's messages. [maker] (https://support.google.com/youtube/answer/15268877?hl=en ; https://support.google.com/youtube/answer/9826490?hl=en) Twitch has the same slow mode. [maker] (https://dev.twitch.tv/docs/chat/irc/) Makers slow the senders; they do not shrink the text.

**Sending**

- WhatsApp: a clock means "not yet sent"; one grey tick sent; two delivered; two blue read; in a group the second tick appears when everyone has it. [maker] (https://faq.whatsapp.com/665923838265756/)
- iMessage: a red exclamation mark with "Not Delivered"; tap it, then "Try Again". [maker] (https://support.apple.com/en-us/118433)
- Telegram: "Your input text smoothly transforms into the message bubble as it flies into the chat." [maker] (https://telegram.org/blog/animated-backgrounds) A Telegram signature.
- Shared: the message is in the thread at once; pending and failed are small marks on that message; retry is on the message, with no dialog.

**Long messages and links.** Yik Yak capped a post at 200 characters. [observer] (https://en.wikipedia.org/wiki/Yik_Yak) Telegram lets the sender adjust a link's preview. [maker] (https://telegram.org/blog/reply-revolution) I found no maker source on truncating long messages.

**Why it works.** All of it protects two things: a person's place in what they are reading, and their confidence that what they sent arrived. Colour plus name is redundant on purpose, so a glance is enough and colour alone is never the only cue.

### 2.4 People who come and go

**What the apps do**

- **Join and leave lines are removed as rooms grow.** Slack's setting hides joins in public channels of more than 20 members. [maker] (https://slack.com/help/articles/115002695043) Twitch does not even send the events to a chat client when a room holds more than 1,000. [maker] (https://dev.twitch.tv/docs/chat/irc/) Twitch and YouTube live chats show viewers no arrivals at all. [recalled]
- **Discord makes arrival a small ceremony**: an optional system line per new member with randomised wording and a prompt to wave with a sticker, in one chosen channel; owners can turn it off, and community threads show some do because of clutter. [maker; observer] (https://support.discord.com/hc/en-us/articles/115001156852-New-Member-Messages ; https://support.discord.com/hc/en-us/community/posts/4410297586711-Wave-Hello-in-Discord-for-new-members) The wave is a Discord signature.
- **Presence sits outside the stream.** Snapchat groups: when friends are present "we show their names at the bottom of the Chat", just above the keyboard; tapping a name opens a side chat. [maker] (https://newsroom.snap.com/happy-holidays-2016) Clubhouse: the room was a grid of faces that re-flowed as people came and went, with a "leave quietly" button that observers read as a promise that nobody is told. [observer] (https://uxdesign.cc/clubhouse-ux-breakdown-48ca4bf51c56) X Spaces: a listener is visible to everyone in the Space unless listening anonymously. [maker] (https://help.x.com/en/using-twitter/spaces)
- **Discord's phone app** moved the member list behind a tap on the chat's name and gave the swipe to reply instead. [maker] (https://discord.com/blog/improving-our-mobile-experience)
- **Game lobbies.** Among Us offers a wheel of preset phrases, "an easier, faster and safer option", and limits guests and under-13s to it. [maker quoted by observer] (https://www.pcgamer.com/among-us-releases-a-slightly-sus-quick-chat-update ; https://www.internetmatters.org/hub/news-blogs/is-among-us-multiplayer-game-safe-for-children/) I found no maker writing on lobby chat itself.

**Why it works.** Arrivals and departures are state; messages are content. Mixed together, state drowns content as soon as a room is busy, which is why the two largest live-chat makers send none. A row or a count answers "who is here now" at a glance and costs the conversation nothing. Ceremony (Discord's welcome) suits a place people join once and stay; it does not suit a place people pass through.

### 2.5 Identity without accounts

**What the apps do**

- **Yik Yak**: no usernames. Each commenter gets a random emoji "on a colored background", the starter of a thread gets an "OP" icon, the relaunch offered over 100 icons, and a person can re-roll theirs. [observer] (https://en.wikipedia.org/wiki/Yik_Yak ; https://www.businessinsider.in/tech/news/the-controversial-app-yik-yak-is-officially-back-4-years-after-shutting-down/articleshow/85379929.cms) Sources disagree on whether the icon is per thread or follows the person. The emoji disc is a Yik Yak signature.
- **Jodel**: "no user handles or other user-related information are displayed"; inside one thread each person gets "an ascending number in their post order"; posts are "colored randomly", so colour belongs to the post, not the person; karma is not shown to others. [research] (https://arxiv.org/pdf/2205.04544)
- **Sidechat**: "usernames do not exist on the app"; the interface takes the colours of the person's school. [observer] (https://www.tuftsdaily.com/article/2022/04/the-sidechat-storm-an-anonymous-social-media-application-takes-over-tufts-campus ; https://www.pressreader.com/usa/chicago-tribune-sunday/20220612/283609583848704 ; https://www.cornellsun.com/article/2025/04/sidechat-and-the-rising-stakes-of-anonymity)
- **Kahoot**, used in classrooms: a "friendly nickname generator" assigns a two-word adjective-and-animal name, a player may spin up to three times, the 2017 pool was 800 combinations, and it exists to keep out "naughty nicknames". [maker] (https://kahoot.com/blog/2017/11/09/generate-funny-nicknames-players-live-kahoots/ ; https://support.kahoot.com/hc/en-us/articles/115002201267)
- **Google Docs**: uninvited viewers appear as "anonymous animals"; Google said it would not reuse an animal within a document and "risk confusion". [maker; observer quoting maker] (https://support.google.com/docs/answer/2494888 ; https://www.mentalfloss.com/article/545860/wild-things-why-google-docs-feature-anonymous-animals)
- **Telegram and Twitch**: a colour per person, corrected for the theme (2.3).

**Why it works**

- Two cues are better than one: a word to say aloud ("the otter said…") and a colour or shape to spot without reading.
- A name drawn from a vetted list removes a whole class of abuse that free-text names bring; that is Kahoot's stated reason.
- A study of Yik Yak found that anonymity, short-lived posts and tight locality together produced "casual commitment, transitory use, and emergent community identity": people identified with the place, not with a profile. [research] (https://faculty.cc.gatech.edu/~keith/pubs/chi2017-yikyak.pdf)
- Identity that resets limits pile-ons and tracking; the cost is that nobody builds a reputation, which is also why these apps lean on votes and moderators.

**How a person recognises themselves.** In the bubble apps, by side and fill. In Yik Yak, by the "OP" mark on a thread they started. I found no maker source on how an anonymous app tells a person "this one is you" beyond those, and none where a person's name changes while they are using the app.

### 2.6 Place

**What the apps do**

- **Jodel says nearness in words, in bands**: "Here" under 1 km, "Very close" under 2 km, "Close" within 10 km, "Far" beyond. [observer, 2017] (https://www.dailydot.com/news/what-is-jodel-app/)
- **Yik Yak showed only vague distances, but sent exact ones.** In 2022 a student found the app transmitted each post's GPS position, accurate to 10 to 15 feet, with a user id, "even if users would normally only see vague distances"; combining the two could unmask a person. It was fixed after disclosure. [observer] (https://www.vice.com/en/article/anonymous-social-media-app-yik-yak-exposed-users-precise-locations ; https://portswigger.net/daily-swig/yik-yak-fixes-information-disclosure-bug-that-leaked-users-gps-location)
- **Distance, even hidden, can be turned into a position.** Researchers at KU Leuven found six of fifteen dating apps leaked location; where the screen hid distance, the distance filter still allowed a person to be placed within about 2 metres. Grindr rounds coordinates so nobody can be placed closer than about 111 metres. [observer reporting research] (https://techcrunch.com/2024/07/31/bumble-and-hinge-allowed-stalkers-to-pinpoint-users-locations-down-to-2-meters-researchers-say)
- **Telegram removed "People Nearby"** in September 2024; its founder reportedly cited "bots and scammers". [observer, weak: user reports and a second-hand quote] (https://bugs.telegram.org/c/43188/134)
- **Snap Map**: off by default, friends only, and a person drops off friends' maps if they have not opened the app for 24 hours; Ghost Mode hides them. [maker] (https://values.snap.com/privacy/privacy-by-product) Its 2017 launch was still called "creepy" and drew warnings from police and schools. [observer] (https://www.irishtimes.com/business/technology/is-the-fear-of-snap-map-justified-1.3187605 ; https://www.foxnews.com/tech/snapchat-moves-to-allay-privacy-concerns-over-new-snap-map-feature) It is reported at over 400 million monthly users in 2025. [observer] (https://www.aol.com/teens-location-tracking-friends-honestly-110034458.html)
- **Zenly** let a person be "precise", "blurred" or "frozen" to each friend, and freezing did not tell the friend. [observer, weak: third-party guides] (https://www.imobie.com/location-change/blurred-location-zenly.htm)
- **Life360 "Bubbles"**: after teens flooded the app with one-star reviews, it added a circle of 1 to 25 miles for 1 to 6 hours in place of a pin; a parent can burst it, but the teen is told. [observer; maker] (https://techcrunch.com/2020/10/12/family-tracking-app-life360-launches-bubbles-a-location-sharing-feature-inspired-by-teens-on-tiktok ; https://www.life360.com/press/tiktok-teens-partner-with-life360-to-launch-new-bubbles-feature)
- **Instagram Map**, 2025: see 2.1. Some users also reported being visible without opting in. [observer] (https://petapixel.com/2025/08/07/psa-youre-visible-on-instagrams-new-friend-map-without-sharing-your-location)

**Why it works, and why it fails**

- Words in bands ("very close") carry what a person wants to know and cannot be turned into a pin.
- Coarseness has to be real: Yik Yak's screen was vague and its data was not. This is a design and an engineering rule together.
- People in this age range share location with friends freely (a company survey, to be read with care: https://www.life360.com/blog/gen-z-location-sharing-study [research, maker-funded]) and react sharply when an app shows more, or to more people, than they understood. The trigger each time was surprise, not location itself.
- A map with people on it is the signature of Snap Map and Zenly, and it shows exactly what this app must not: where someone is.

### 2.7 The composer and the keyboard

Makers write very little about this; most of what follows is recollection.

- One text field pinned above the keyboard; it starts at one line, grows with the text to a few lines, then scrolls inside itself. [recalled]
- The send control appears, or becomes active, only when there is something to send: WhatsApp and Telegram swap a microphone for it, iMessage lights an arrow. [recalled]
- The field stays usable without a connection; the message waits with WhatsApp's clock. [maker for the clock's meaning] (https://faq.whatsapp.com/665923838265756/)
- In slow mode the send control is held for the wait. [maker for slow mode; the look of it is recalled] (https://support.google.com/youtube/answer/9826490?hl=en)
- WhatsApp's 2024 refresh turned a full-screen attachment menu into a tray that rises from the composer, and moved Android's tabs to the bottom, nearer the thumb. [maker] (https://www.meta.com/design-at-meta/blog/whatsapp-user-interface-update/)
- Snapchat puts the "who is here" row directly above the keyboard, so presence and typing share one place. [maker] (https://newsroom.snap.com/happy-holidays-2016)
- Discord's phone app gave the horizontal swipe on a message to "reply". [maker] (https://discord.com/blog/improving-our-mobile-experience)

**Why it works.** The composer is the one control every person uses every time; it stays where the thumb is and never changes its shape unexpectedly. Disabling send when the field is empty removes an error instead of reporting one.

### 2.8 Tone for this age group

**Evidence**

- NN/g, 100 teens aged 13 to 17 (2019): "Avoid anything that sounds condescending or babyish"; the word "kid" is "a teen repellent"; heavy animation and garish colour work against a design; "Nothing deters younger audiences more than a cluttered screen full of text"; forced registration with public profiles breaks trust. It lists as myths that teens are tech-savvy and that they "want everything to be social". [research] (https://www.nngroup.com/articles/usability-of-websites-for-teenagers/)
- NN/g, 91 people aged 18 to 25 (2016): they "will feel insulted if they suspect the site is talking down to them", notice a site "trying too hard to appear cool", and a site aimed at teenagers "will not hit the right tone for young adults". [research] (https://www.nngroup.com/articles/young-adults-ux/) Both studies are of websites and are years old; the direction probably holds, which is my judgement.
- WhatsApp's 2024 principles: fresh, approachable, simple; more neutral colour so that the green is used only in chosen places; a darker dark mode. [maker] (https://www.meta.com/design-at-meta/blog/whatsapp-user-interface-update/)
- Zenly, 2022: left rainbow colours and animated emoji for black backgrounds and thin type to reach a wider audience, asking "What is appealing to college students worldwide today?" [observer quoting maker] (https://techcrunch.com/2022/04/22/how-zenly-made-social-maps-cool-again-and-whats-next)
- A full stop changes tone in a text: one-word replies ending in a period were rated less sincere in text messages, and not in handwritten notes (126 students). [research, via press] (https://phys.org/news/2015-12-text-messages-period-sincere.html)
- Emoji drift: 74% of Gen Z emoji users said they use emoji differently from the intended meaning (Adobe, 2022; frequent emoji users only, and the question's wording has been criticised). [research, vendor] (https://blog.adobe.com/en/publish/2022/09/13/emoji-trend-report-2022 ; https://blog.ericgoldman.org/archives/2022/09/comments-on-adobes-2022-emoji-usage-trends-survey.htm)
- Discord's 2021 brand guide lists its voice as "playful", "reliable", "original", "relatable". [observer: a third-party copy of the guide] (https://www.slideshare.net/slideshow/discord-brand-guidelines-pdf-roblox-amongus/276320064)
- What reads as creepy has a record: surprise about location (2.6), and an app that speaks as if it were a person (NGL, 2.2).
- Age checks are now part of this audience's daily experience: Roblox has required a face or ID check to chat since January 2026. [maker] (https://about.roblox.com/newsroom/2026/01/roblox-age-checks-required-to-chat)

**What I take from it**

- Supported by evidence: no talking down, no "kids" wording, no straining to be cool, little text, fast, and nothing forced to be public.
- My inference, weaker: interface wording that sits inside a chat is read by chat rules, so stiff punctuation and system emoji carry more tone than a designer intends.
- **Opinion only**: any claim that this age group prefers a given typeface, colour or shape. I found no sound evidence for one. The apps they use most look very different from each other.
- The age span is itself a difficulty: NN/g says outright that what is pitched at a 14-year-old misses a 20-year-old.

### 2.9 Motion and feedback

**What the apps do**

- Telegram ties motion to the person's own action: the typed text becomes the bubble. It calls its animations "energy-efficient". [maker] (https://telegram.org/blog/animated-backgrounds)
- Bump, from the makers of Zenly, is the playful end, and says why: "it is about designing for all senses, not just for the eyes". A drag is followed by a spring curve, haptic ticks imitate the toothed wheel of a safe, and sound follows the finger. All of it answers a gesture; none of it runs by itself. [maker] (https://cyrilmottier.com/posts/2025/bumps-journey-into-delightful-experiences-on-android/)
- WhatsApp animated its illustrations to feel more playful and left the working surfaces alone, citing muscle memory. [maker] (https://www.meta.com/design-at-meta/blog/whatsapp-user-interface-update/)
- Twitch stops the stream moving the moment a person scrolls. [maker] (https://help.twitch.tv/s/article/chat-basics?language=en_US)
- Discord and Messenger describe feel as speed (2.1).
- NN/g: heavy animation counts against a design with teens. [research] (https://www.nngroup.com/articles/usability-of-websites-for-teenagers/)
- Sounds that are signatures of one app: iMessage's send and receive sounds, Discord's voice join and leave tones, Snapchat's alert. [recalled]

**Why the best ones feel calm**

- Motion has a cause the person can name: "I did that", or "that came from there".
- Nothing loops, nothing moves to attract attention, and nothing moves in the area being read unless the person is at the bottom.
- The decorative motion, where there is any, is kept to places where no work happens: an illustration, a background.
- What never moves: the composer, the navigation, the message under the eye. [my reading of the above]

I found no maker source on when chat apps fire a haptic or play a sound, beyond Bump's.

### 2.10 What the best ones leave out

- **Snapchat**: no open feed, no public comments, no browsable profile photos, "one of the ways we intentionally make it more difficult for strangers to reach people they shouldn't"; chats "delete by default". [maker] (https://values.snap.com/news/snapchat-privacy-and-safety-the-basics ; https://values.snap.com/privacy/privacy-by-product) Its founder has argued that the lack of likes and comments removes the pressure to look perfect. [observer quoting maker] (https://www.expressandstar.com/news/science-and-technology/2018/11/30/snapchat-avoids-popularity-content-pressure-of-social-media-founder-argues)
- **WhatsApp**: no ads, from 2012: "We are simply not interested in any of it." [maker] (https://blog.whatsapp.com/why-we-don-t-sell-ads) And in 2024, less of its own green. [maker] (https://www.meta.com/design-at-meta/blog/whatsapp-user-interface-update/)
- **Yik Yak, Jodel, Sidechat**: no profiles, no handles; Jodel's karma is not shown to others. [research; observer] (https://arxiv.org/pdf/2205.04544 ; https://en.wikipedia.org/wiki/Yik_Yak)
- **Twitch and YouTube live chat**: no arrival or departure lines, no read receipts, no typing indicators, no avatars on Twitch. [maker for the join and leave limit: https://dev.twitch.tv/docs/chat/irc/ ; the rest recalled]
- **BeReal**: no editing, no filters. [observer] (https://petapixel.com/bereal-guide/)
- **Clubhouse**: at first, no text at all. [observer] (https://uxdesign.cc/clubhouse-ux-breakdown-48ca4bf51c56)
- **Discord**, 2023: tested and dropped a horizontal server dock and extra styling because the result was harder to scan. [maker] (https://discord.com/blog/improving-our-mobile-experience)
- **Messenger**: kept its features but cut the number of screens and patterns: 1.7 million lines to 360,000. [maker] (https://engineering.fb.com/2020/03/02/data-infrastructure/messenger/)
- **5Rights** on what to leave out for young people: streaks and, where they only create pressure, typing bubbles. [research, advocacy] (https://5rightsfoundation.com/uploads/Disrupted-Childhood-2023-v2.pdf)

**Why it works.** Each absence removes a judgement a person would otherwise have to make about themselves or others: how many likes, who has read it, who is watching, what my profile says. What is left is the conversation.

---

## 3. Candidate lessons

Each is one sentence and one tag. **FITS**: fits this app as it is. **CHANGE**: fits with the change named. **NO**: does not fit, with the reason. **COPY RISK**: a signature of one app. The tags are my recommendations, not decisions.

**First open**

1. Open straight into the room, or into the waiting state, with no tour and no menu. **FITS**
2. Before the system's location dialog, show one screen that says in a sentence what location is used for and what other people will and will not see. **CHANGE**: Snapchat can wait until a person opens the map, but here nothing works without location, so the explanation comes first and must be very short.
3. Ask for notifications only at a moment they would help, such as while a person waits with nobody near. **FITS**
4. Treat time-to-usable as a design requirement with a number against it. **FITS** (the number is the other researcher's).
5. Show a person, on the same screen, what others can see of them. **FITS**

**Waiting**

6. Say truthfully what is happening, why, and what will end it. **FITS**
7. Give a wait-time estimate as game queues do. **NO**: nobody can predict when a person will walk near, and a wrong estimate is resented more than none.
8. Widen the radius when nobody is near, as Jodel and Yik Yak do. **NO**: it changes the promise of "the people physically around you", and how rooms form is the owner's to decide.
9. Never invent presence: no software posing as a person, no seeded messages, no count that is not real. **FITS**
10. No streaks, countdowns, guilt wording or notifications about activity that is not there. **FITS**
11. Give a waiting person something small and real to do. **CHANGE**: what that is has no precedent in the apps studied; it is a product question.

**The conversation**

12. Show a sent message in the thread at once, with a small in-place mark for pending and failed, and retry on the message itself. **FITS**
13. Never move what a person is reading; when they are scrolled up, hold the position, count what arrived, and return in one tap. **FITS**
14. Put consecutive messages from one person under a single name, and start a new group on a change of sender or a gap in time. **FITS**
15. Show little or no time on each message in a fast room, and show it at gaps or on demand. **FITS**
16. Reveal times by dragging the whole thread sideways. **COPY RISK** (iMessage).
17. Mark a person's own messages by side and fill. **CHANGE**: also keep their current name always in view, because here it changes.
18. Morph the typed text into the bubble on send. **COPY RISK** (Telegram); the principle, that the composer and the thread are one continuous surface, **FITS**.
19. Full-screen message effects and a fixed set of tap-on reactions. **COPY RISK** (iMessage).
20. When a room is too fast to read, slow the senders, visibly and with the reason. **CHANGE**: the limit, and any cap on room size, need the owner's word.

**People**

21. Keep arrivals and departures out of the message stream, or collapse them into one quiet line. **CHANGE**: a merge or a split is different in kind and needs its own plain line, because it changes who can read what a person writes next.
22. Keep "who is here now" permanently glanceable outside the stream, as a count and a strip that opens a sheet. **FITS**
23. A greeting line for each arrival with a one-tap wave. **COPY RISK** (Discord); it also suits places people join once, not places they pass through.
24. A room drawn as a grid of faces. **NO**: the conversation is the main thing here, and there are no faces.
25. Say plainly who is told what when a person leaves or pauses. **FITS**; a "leave quietly" button is **COPY RISK** (Clubhouse) and does not fit, since people leave by walking away.

**Identity**

26. Give each person two cues, a name to say and a colour or shape to spot. **CHANGE**: the second cue must be the same on every screen in the room and corrected for contrast in each theme.
27. Draw names from a vetted list; never let a person type one. **FITS** (it is already this app's design; Kahoot is the precedent).
28. A random emoji on a coloured disc as the avatar. **COPY RISK** (Yik Yak).
29. Number people in order of speaking. **NO**: Jodel's numbers depend on a thread with a starter, and they would lose their meaning when rooms merge.
30. Votes, karma and ranking of messages. **NO**: they belong to feeds, not to a live conversation, and they are the signature mechanic of Yik Yak, Jodel and Fizz.

**Place**

31. Say nearness in words, in a few bands, about the room and never about a person. **CHANGE**: Jodel's bands describe one post; here one phrase describes how spread out the whole room is.
32. Never show a distance or a direction to an individual, and never send the app finer positions than the screen shows. **FITS** (a rule for design and engineering together).
33. A map with people on it. **NO** and **COPY RISK** (Snap Map, Zenly): it shows exactly what this app promises not to.
34. An obvious way to stop being placed in rooms for a while, without the room being told. **CHANGE**: Zenly's "frozen" kept a person visible at an old spot; here pausing means leaving, and whether it exists is the owner's decision.

**Tone and motion**

35. Write as one peer to another: short, plain, no slang, no cheerleading, never "kids" or "teens". **FITS**
36. Keep emoji for the people talking and out of the app's own wording. **FITS** (my inference from weak evidence).
37. One brand colour used sparingly over neutrals, with a real dark theme. **FITS** (part evidence, part taste).
38. Let motion only answer the person's own action or show where something came from; nothing loops and nothing moves in the reading area. **FITS**
39. Rich sound and haptics on every gesture, as Bump does. **CHANGE**: silent by default and haptics sparing, since these phones are in classrooms; that is my judgement, not evidence.
40. A mascot to carry the empty states. **COPY RISK** (Discord's is the best known) and a risk of reading as childish.
41. Preset phrases in place of free typing, as Among Us offers. **NO**: built for under-13s, and this audience notices being talked down to.

**Leaving out**

42. No profiles, follower counts, likes, read receipts or history of who was online. **FITS**
43. No typing indicator in a room of strangers. **FITS** (my judgement; 5Rights is the only evidence).
44. Messages that do not outlast the room. **CHANGE**: Snapchat deletes by choice; here it may follow from how rooms work, and what a person can scroll back to after a merge is a product decision.

---

## 4. What this app has that none of them has

These are the places where no existing app can be the guide.

1. **Nobody chose the room.** Every room studied has a reason to exist that a person picked: a streamer, a server, a friend group, a campus feed. Here the only thing the people share is being near each other now. There is no host, no topic and no first message to hang a welcome on.
2. **The room changes under you.** No app studied merges two live conversations or splits one. Nothing shows how to tell a person, mid-sentence, that the people reading have changed; what happens to the messages above; or whether the message being typed should still be sent.
3. **Your own name changes.** Every anonymous app studied keeps a person's identity stable at least for a thread. Here a person must learn "who am I now" again after each change, and the others must learn it about them. Whether "Mellow Otter" before and "Quiet Heron" after are knowably the same person is a product question no app answers.
4. **Empty is the normal state, and the cure is physical.** In a game queue the system ends the wait. Here only people moving ends it, nobody can say when, and widening the search would break the promise. Honest waiting with no estimate, that still keeps a person, is not something any app studied has solved.
5. **The room's size is a place, not a number.** Apps show a pin, a distance to a post, or a radius. None says "this is how spread out the people you are talking to are".
6. **The strangers can see each other.** Yik Yak's anonymity rested on thousands of people in five miles. In a room of four in one classroom a person can look up and guess. That makes this app's anonymity thinner than any app studied, and it raises the stakes of every lesson about place and identity. Rooms this small and this close were not found in any app here.
7. **One design for ages 14 to 22.** NN/g says a tone pitched at teenagers misses young adults. The apps this audience shares (Snapchat, Instagram, Discord) solve it by not pitching at an age at all.
8. **A phone's browser as an equal.** None of the apps studied treats the mobile web as a first-class place to chat; I did not research this further.

---

## 5. What I could not find or confirm

- **I used none of the apps.** Layout details marked [recalled] are from memory and should be checked on a phone: the two layouts in 2.3, most of 2.7, the absence of timestamps and arrivals in live chats, and the signature sounds.
- **Pages that would not load**: Twitch's "Chat Basics" help page, Discord's "New Member Messages" help page and the Clubhouse teardown were read only as search excerpts.
- **First-join lines**: I could not confirm what Twitch or YouTube live chat shows a person the moment they enter.
- **Sidechat and Fizz**: nothing from either maker on design; how each shows a person within a thread is unconfirmed.
- **Jodel**: the distance bands come from one 2017 article; the "OJ" mark on a thread's starter, the current colours and the current look are unconfirmed.
- **Yik Yak**: whether the emoji is per thread or per person; its state after Sidechat bought it in 2023.
- **Zenly**: nothing on its haptics or animation timing; its ghost modes come from third-party guides. The Bump article covers the feel of gestures, not how presence is shown.
- **Telegram "People Nearby"**: no official statement of the reason for removal was reachable.
- **Snapchat group chat today**: the coloured names come from a 2016 observer.
- **The conversation's fine detail**: no maker states its grouping gap, its timestamp policy (Apple's swipe apart), its truncation of long messages, or when it fires a haptic or a sound.
- **Instagram direct messages**: I found that teens spend more time there than in the feed (reported remarks by Instagram's head: https://www.yahoo.com/news/instagram-head-adam-mosseri-paradigm-100002931.html) and nothing on their design.
- **iMessage group layout, Find My, Clubhouse and Spaces**: thin; one source each at most.
- **Game lobby chat**: nothing from a maker on its design; only the Among Us wheel and the Rocket League queue.
- **Typography and colour preferences of this age group**: no sound evidence found.
- **BeReal's** "no likes, no follower counts": not confirmed.
- **Who uses what.** Pew (autumn 2025, 1,458 US teens aged 13 to 17) reports daily use of YouTube by about three quarters, TikTok 61%, Instagram 55%, Snapchat 46%; WhatsApp is used at all by about a quarter; Discord is not in its list. [research] (https://www.pewresearch.org/internet/2025/12/09/teens-social-media-and-ai-chatbots-2025/) Piper Sandler's autumn 2026 survey of about 9,000 US teens is reported as TikTok the favourite app of 48% and Roblox used by 49%. [research, read only through a press summary] (https://www.investing.com/news/analyst-ratings/piper-sandler-teen-survey-shows-beauty-spending-rises-tiktok-gains-93CH-4947072 ; https://www.pipersandler.com/teens) Both are US only and stop at 17; I found nothing comparable for ages 18 to 22 or for other countries, where the mix of messaging apps differs.

### Apps I added, and why (my choice)

- **TikTok**: the most-named favourite app of US teens in 2026, and the clearest case of showing value before asking for anything.
- **Roblox**: used by about half of US teens, and its 2026 age checks are what this audience now expects of a chat with strangers.
- **Life360**: the clearest record of teens rejecting a location app and of what won them back.
- **Kahoot**: the nearest precedent for two-word generated names, and it is used in schools.
- **NGL**: the regulator's own account of faked activity in an anonymous app for teens.
- **Slack and Google Docs**: one fact each, on join lines and on anonymous animals.

---

## 6. Sources

90 sources: 20 read, 70 excerpt. "Read" means the page was fetched and summarised; "excerpt" means it was seen only through a search result.

**Makers (read)**
1. https://discord.com/blog/improving-our-mobile-experience
2. https://blog.twitch.tv/en/2014/02/28/some-chat-updates-now-more-on-the-way-8251c655c86f
3. https://blog.twitch.tv/en/2021/11/30/using-algorithms-to-meet-accessibility-requirements-for-color-contrast/
4. https://dev.twitch.tv/docs/chat/irc/
5. https://www.meta.com/design-at-meta/blog/whatsapp-user-interface-update/
6. https://values.snap.com/privacy/privacy-by-product
7. https://values.snap.com/news/snapchat-privacy-and-safety-the-basics
8. https://core.telegram.org/api/colors
9. https://engineering.fb.com/2020/03/02/data-infrastructure/messenger/
10. https://blog.whatsapp.com/why-we-don-t-sell-ads
11. https://cyrilmottier.com/posts/2025/bumps-journey-into-delightful-experiences-on-android/

**Makers (excerpt)**
12. https://help.twitch.tv/s/article/chat-basics?language=en_US
13. https://faq.whatsapp.com/665923838265756/
14. https://support.apple.com/en-us/118433
15. https://support.apple.com/guide/iphone/send-and-reply-to-messages-iph82fb73ba3/ios
16. https://telegram.org/blog/reply-revolution
17. https://telegram.org/blog/edit
18. https://telegram.org/blog/animated-backgrounds
19. https://newsroom.snap.com/happy-holidays-2016
20. https://support.discord.com/hc/en-us/articles/115001156852-New-Member-Messages
21. https://slack.com/help/articles/115002695043
22. https://support.google.com/youtube/answer/15268877?hl=en
23. https://support.google.com/youtube/answer/9826490?hl=en
24. https://help.x.com/en/using-twitter/spaces
25. https://kahoot.com/blog/2017/11/09/generate-funny-nicknames-players-live-kahoots/
26. https://support.kahoot.com/hc/en-us/articles/115002201267
27. https://support.google.com/docs/answer/2494888
28. https://www.rocketleague.com/news/patch-notes-v2-26/
29. https://www.epicgames.com/help/rocket-league-c-202300000001622/gameplay-c-202300000001682/what-is-the-average-wait-time-counter-in-rocket-league-a202300000014527
30. https://www.life360.com/press/tiktok-teens-partner-with-life360-to-launch-new-bubbles-feature
31. https://www.life360.com/blog/gen-z-location-sharing-study
32. https://about.roblox.com/newsroom/2026/01/roblox-age-checks-required-to-chat

**Regulators (excerpt)**
33. https://www.ftc.gov/news-events/news/press-releases/2024/07/ftc-order-will-ban-ngl-labs-its-founders-offering-anonymous-messaging-apps-kids-under-18-halt
34. https://ico.org.uk/media/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services-2-1.pdf

**Research (read)**
35. https://www.pewresearch.org/internet/2025/12/09/teens-social-media-and-ai-chatbots-2025/
36. https://www.nngroup.com/articles/usability-of-websites-for-teenagers/
37. https://www.nngroup.com/articles/young-adults-ux/
38. https://arxiv.org/pdf/2205.04544 (read at https://ar5iv.arxiv.org/html/2205.04544)
39. https://davidmaister.com/articles/the-psychology-of-waiting-lines/

**Research (excerpt)**
40. https://faculty.cc.gatech.edu/~keith/pubs/chi2017-yikyak.pdf
41. https://5rightsfoundation.com/uploads/Disrupted-Childhood-2023-v2.pdf
42. https://phys.org/news/2015-12-text-messages-period-sincere.html
43. https://blog.adobe.com/en/publish/2022/09/13/emoji-trend-report-2022
44. https://www.pipersandler.com/teens
45. https://www.investing.com/news/analyst-ratings/piper-sandler-teen-survey-shows-beauty-spending-rises-tiktok-gains-93CH-4947072

**Observers (read)**
46. https://techcrunch.com/2022/04/22/how-zenly-made-social-maps-cool-again-and-whats-next
47. https://techcrunch.com/2020/10/12/family-tracking-app-life360-launches-bubbles-a-location-sharing-feature-inspired-by-teens-on-tiktok
48. https://en.wikipedia.org/wiki/Yik_Yak
49. https://www.dailydot.com/news/what-is-jodel-app/

**Observers (excerpt)**
50. https://www.businessinsider.in/tech/news/the-controversial-app-yik-yak-is-officially-back-4-years-after-shutting-down/articleshow/85379929.cms
51. https://www.vice.com/en/article/anonymous-social-media-app-yik-yak-exposed-users-precise-locations
52. https://portswigger.net/daily-swig/yik-yak-fixes-information-disclosure-bug-that-leaked-users-gps-location
53. https://techcrunch.com/2024/07/31/bumble-and-hinge-allowed-stalkers-to-pinpoint-users-locations-down-to-2-meters-researchers-say
54. https://bugs.telegram.org/c/43188/134
55. https://www.engadget.com/social-media/adam-mosseri-says-people-are-confused-about-how-the-instagram-map-works-184736070.html
56. https://petapixel.com/2025/08/07/psa-youre-visible-on-instagrams-new-friend-map-without-sharing-your-location
57. https://www.irishtimes.com/business/technology/is-the-fear-of-snap-map-justified-1.3187605
58. https://www.foxnews.com/tech/snapchat-moves-to-allay-privacy-concerns-over-new-snap-map-feature
59. https://www.aol.com/teens-location-tracking-friends-honestly-110034458.html
60. https://www.imobie.com/location-change/blurred-location-zenly.htm
61. https://www.pmg.com/blog/snapchat-announces-group-chat
62. https://www.expressandstar.com/news/science-and-technology/2018/11/30/snapchat-avoids-popularity-content-pressure-of-social-media-founder-argues
63. https://protectyoungeyes.com/apps/fizz-app-review
64. https://tech.caltech.edu/2023/04/fizz-asserts-control/
65. https://www.middleburycampus.com/article/2023/01/new-anonymous-social-media-platform-pays-students-to-promote-moderate-and-create-content-for-their-peers
66. https://thebatesstudent.com/25408/features/whats-fizzin-the-bubblings-beneath-the-new-social-media-app-on-campus/
67. https://www.tuftsdaily.com/article/2022/04/the-sidechat-storm-an-anonymous-social-media-application-takes-over-tufts-campus
68. https://www.cornellsun.com/article/2025/04/sidechat-and-the-rising-stakes-of-anonymity
69. https://uxdesign.cc/clubhouse-ux-breakdown-48ca4bf51c56
70. https://support.discord.com/hc/en-us/community/posts/4410297586711-Wave-Hello-in-Discord-for-new-members
71. https://support.discord.com/hc/en-us/community/posts/360032437011-Jump-to-present
72. https://www.pcgamer.com/among-us-releases-a-slightly-sus-quick-chat-update
73. https://www.internetmatters.org/hub/news-blogs/is-among-us-multiplayer-game-safe-for-children/
74. https://www.change.org/p/add-live-queue-statistics-to-the-finals-to-help-small-regions
75. https://www.huntonprivacyblog.com/2022/09/27/ftc-releases-report-on-dark-patterns/
76. https://www.shropshirestar.com/news/science-and-technology/2018/06/14/childrens-online-time-should-be-public-health-issue-says-report
77. https://www.mentalfloss.com/article/545860/wild-things-why-google-docs-feature-anonymous-animals
78. https://en.wikipedia.org/wiki/BeReal
79. https://petapixel.com/bereal-guide/
80. https://tearthemdown.substack.com/p/bereal-product-case-study
81. https://techcrunch.com/2024/01/24/bereal-which-now-has-23m-daus-is-onboarding-brands-and-celebs (headline only)
82. https://goodux.appcues.com/blog/tiktok-user-onboarding
83. https://uxplanet.org/how-tiktok-design-hooks-you-up-6c889522c7ed
84. https://mui.com/x/react-chat/material/message-list/
85. https://getstream.io/chat/docs/sdk/react/guides/theming/message-ui/
86. https://blog.ericgoldman.org/archives/2022/09/comments-on-adobes-2022-emoji-usage-trends-survey.htm
87. https://www.slideshare.net/slideshow/discord-brand-guidelines-pdf-roblox-amongus/276320064
88. https://www.yahoo.com/news/instagram-head-adam-mosseri-paradigm-100002931.html
89. https://www.appcues.com/product-adoption-academy/mobile-app-onboarding-101/priming-users-to-grant-mobile-apps-permission
90. https://www.pressreader.com/usa/chicago-tribune-sunday/20220612/283609583848704
