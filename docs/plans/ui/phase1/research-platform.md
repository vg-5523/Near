# Platform, usability, accessibility and performance research for the design brief

Written by the platform researcher (an agent) on 2026-11-14, for the lead's design brief. It designs nothing and recommends no look. Where a number is my own pick or my own inference, it says so; nothing here is a decision.

## How to read this

Every claim carries the page it came from. Three marks say how far to trust a claim:

- No mark: I fetched the page today and the claim was extracted from it. The fetch tool reads a page through a small extraction model, so long quotations are paraphrased; numbers were asked for explicitly. Two numbers that surprised me were re-read word for word (Apple's hitch thresholds) or read directly as page images (the touch-latency paper).
- **[summary]**: the page could not be fetched directly, and the claim comes from a search tool's summary of that page, made today. Every `m3.material.io` page is in this class (the site renders in the browser and a fetch returns only its title), and so are several long `developer.android.com` pages. Open the page before fixing a number from it.
- **[memory]** or **[inference]**: my own knowledge or reasoning, not confirmed on a page today.

Apple's Human Interface Guidelines (HIG) pages also render in the browser; I read each through the data file that backs it (`developer.apple.com/tutorials/data/design/human-interface-guidelines/<page>.json`) and cite the page's normal address.

The installed stack, read from the repository's `apps/mobile/package.json`: Expo SDK 58, React Native 0.88.1, React 19.3, Reanimated 4.7.1, react-native-safe-area-context 5.11, react-native-web 0.21. Expo's site lists SDK 58 as the latest, with React Native 0.88, React 19.3.0, Android 7 and iOS 16.4 as minimums ([Expo versions](https://docs.expo.dev/versions/latest/)).

---

## Summary: the twelve findings that should most shape the brief

1. **Neither platform publishes a pattern for a conversation screen.** I found no messaging page in the HIG and none in Material 3. The screen has to be assembled from the guidance on bars, lists, text fields, insets and the keyboard, so the brief must state the screen's own rules (for example, what the message list does when the keyboard opens), because no platform page does.
2. **One touch number satisfies everything: targets at least 48 units square, at least 8 apart.** Android asks 48×48 dp with 8 dp between ([Google accessibility help](https://support.google.com/accessibility/android/answer/7101858)); Apple asks 44×44 pt ([HIG Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)); WCAG 2.2 AA asks 24×24 CSS px and AAA 44×44 ([WCAG 2.2](https://www.w3.org/TR/WCAG22/)). React Native's layout unit is dp on Android, pt on iOS and CSS px on the web **[memory]**, so 48 covers all of them.
3. **Contrast floor: 4.5:1 for text, 3:1 for large text and for non-text parts, checked in each appearance separately.** That is WCAG 2.2 AA, and Apple and Google repeat it. Apple adds "strive for 7:1" for custom colours, especially small text ([HIG Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode)). APCA is in no standard: the WCAG 3 draft of 10 September 2026 says its contrast measure is "to be determined" ([WCAG 3.0 draft](https://www.w3.org/TR/wcag-3.0/)).
4. **Text must survive 200 %.** WCAG 1.4.4, Android's maximum font scale and Apple's "at least 200 percent" all land on the same number; iOS accessibility sizes go further, to about 3.1 times the default body size. The web build does not receive the phone's text-size setting by default.
5. **100 ms is the budget for feedback to a tap, from three independent sources** (Nielsen, Google's RAIL, Apple), and a controlled study found people notice tap-latency differences of about 69 ms on direct touch. A sent message therefore has to appear before the server answers; the network cannot be inside that 100 ms.
6. **Sources disagree on when a wait needs an indicator.** Material 3: nothing under 200 ms, a loading indicator from 200 ms to 5 s, a progress indicator beyond **[summary]**. Nielsen Norman Group: nothing under 1 s, a looped animation for 2 to 10 s, an estimate beyond 10 s. Apple gives no numbers. The brief has to pick one.
7. **Frame budget: 16.7 ms at 60 Hz, 8.3 ms at 120 Hz.** Android counts a frame over 16 ms as slow and says none should ever exceed 700 ms; Apple rates animation by hitch rate, good at 10 ms/s or less. React Native's own page speaks only of 60 fps, and I could not confirm that an iPhone runs Expo Go above 60 Hz.
8. **The keyboard is the hardest part on this stack.** Android apps are edge-to-edge and the window no longer resizes for the keyboard; on iOS the keyboard covers the app; in a phone browser the keyboard shrinks only the visual viewport. The library Expo recommends for a chat screen that moves with the keyboard frame by frame is not in Expo Go ([Expo keyboard guide](https://docs.expo.dev/guides/keyboard-handling/)). A budget that can be kept is "the composer is never covered and never double-padded", not "moves in step with the keyboard".
9. **Location permission is close to one-shot.** iOS shows its prompt once; Android stops showing it after the second refusal. Both let the person give only approximate location. So "refused" and "approximate only" are ordinary states of this screen, each needing an explanation and a way to Settings. The two platforms conflict on whether the explanation screen may have a cancel button. Inside Expo Go the system prompt is Expo Go's, not ours **[inference]**.
10. **Visibility of system status is the heuristic this app lives or dies by.** Connecting, connected, waiting with nobody near, sending, sent, failed, offline and permission refused must each look different, read differently and be announced to a screen reader (WCAG 4.1.3), and none may be told apart by colour alone (WCAG 1.4.1). A blank area leaves people unable to tell loading from failure from "nobody here" ([NN/g empty states](https://www.nngroup.com/articles/empty-state-interface-design/)).
11. **Screen-reader announcements of new messages need three mechanisms:** a live region on Android, an explicit announcement call on iOS (React Native has no live region there), and `role="log"` on the web, which W3C's own technique illustrates with a chat.
12. **Most of the numbers can be measured today only on the web build and from JavaScript marks.** React Native 0.83 and later has User Timing, Event Timing and long-task observers that work inside Expo Go. Android frame statistics need `adb`, which is not installed. iOS native measurements need a Mac and our own build. The cold start of our app cannot be measured in Expo Go at all. Budgets should be written against what can be measured, and the rest named as "checked by a person on a phone".

---

## 1. Platform guidance for this kind of screen

### 1.1 Structure of a conversation screen

- I found no HIG page and no Material 3 page describing a messaging or conversation screen. A search limited to `m3.material.io` and `developer.android.com` returned nothing on conversation layout, and the HIG pages I read cover components only. This is an absence I observed, not a statement by either platform.
- Apple on how an iPhone is used: people hold it "in one or both hands"; it is "easier and more comfortable for people to reach a control when it's located in the middle or bottom area of the display"; sessions are often "a minute or two"; "limit onscreen controls so people can focus on primary content" ([HIG Designing for iOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-ios)).
- Apple on what a view may emphasise: "Keep the number of prominent buttons to one or two per view" ([HIG Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)).

### 1.2 Top bars and what belongs in them

iOS ([HIG Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars), last changed 2025-12-16):

- A toolbar holds three kinds of content: the view's title, navigation controls, and actions.
- Leading edge: navigation controls, then the title. Trailing edge: the items that must stay visible, and at most one primary action. The title may also sit in the centre.
- "Keep the title under 15 characters long." Do not title a view with the app's name.
- Aim for at most three groups of items; "choose items deliberately to avoid overcrowding".
- Use the standard Back and Close symbols, without the words "Back" or "Close".
- Reduce custom toolbar backgrounds and tinted controls, because they interfere with the system's material (Liquid Glass). A bar drawn by our own React Native code does not adopt that material by itself **[inference]**.

Android ([Material 3 app bars](https://m3.material.io/components/app-bars/guidelines)) **[summary]**:

- A headline that names the page, short enough to fit; a leading button for navigation (menu or back); up to two icon buttons at the trailing edge; avoid an overflow menu in the bar where possible.
- Variants now recommended: search, small, medium flexible, large flexible. The older medium and large variants are no longer recommended.
- The title is left-aligned by default on Android ([Material blog, 2021](https://m3.material.io/blog/ten-steps-ios-android-design)) **[summary]**.

What this means for one screen with no parent: there is no back control to show at the root; the bar carries the room's identity and at most one or two actions.

### 1.3 Lists of people

- iOS: keep row text succinct to limit truncation and wrapping; in a narrow table a middle ellipsis keeps both ends of a name; an info button reveals more about a row and does not navigate ([HIG Lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables)). The page says nothing about an empty list.
- Android: a list item needs label text; supporting text is limited to one to three lines; a person is shown with a circular avatar at the leading edge, in the same position on every row, never centred ([Material 3 lists](https://m3.material.io/components/lists/guidelines)) **[summary]**.

### 1.4 The text composer

- iOS: show a hint in the field; because placeholder text "disappears when people start typing, it can also be useful to include a separate label"; for larger amounts of text use a text view (multi-line) and not a text field; match the keyboard type to the content ([HIG Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields)). The Return key's label can be customised to fit the action ([HIG Virtual keyboards](https://developer.apple.com/design/human-interface-guidelines/virtual-keyboards)).
- iOS: "Use the keyboard layout guide to make the keyboard feel like an integrated part of your interface"; controls placed above the keyboard must be relevant to the task ([HIG Virtual keyboards](https://developer.apple.com/design/human-interface-guidelines/virtual-keyboards)).
- iOS: give a custom button a pressed state, or it "can feel unresponsive"; a button can show an activity indicator for an action "that doesn't instantly complete" ([HIG Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)).
- Android: every text field has a label that stays visible; a field with a length limit shows a counter; error text replaces the supporting text so the layout does not jump; an error icon is "strongly recommended" as a second signal ([Material 3 text fields](https://m3.material.io/components/text-fields/guidelines)) **[summary]**.
- A chat composer by convention shows only a placeholder. Both platforms lean toward a label. The accessible name is not optional either way (WCAG 4.1.2, [WCAG 2.2](https://www.w3.org/TR/WCAG22/)).

### 1.5 The keyboard, and what happens to the list

Android:

- Once an app targets SDK 35, on Android 15 and later it draws under the system bars and cutouts ([edge-to-edge](https://developer.android.com/develop/ui/views/layout/edge-to-edge)) **[summary]**. For apps targeting API 36 the opt-out attribute is "deprecated and disabled" ([Android 16 behaviour changes](https://developer.android.com/about/versions/16/behavior-changes-16)) **[summary]**. Expo SDK 58 targets API 36 ([Expo versions](https://docs.expo.dev/versions/latest/)).
- The app receives the keyboard as an inset and must pad for it. A view's movement can be tied to the keyboard's slide frame by frame with the insets animation callback, on Android 11 and later ([software keyboard](https://developer.android.com/develop/ui/views/layout/sw-keyboard)) **[summary]**. The same summary mentions system-driven frame-by-frame animation "from API 37.2"; I did not confirm that.

iOS:

- The keyboard covers the app; the app moves its own content ([Expo keyboard guide](https://docs.expo.dev/guides/keyboard-handling/)).

Expo and React Native ([Expo keyboard guide](https://docs.expo.dev/guides/keyboard-handling/), modified 2026-11-03; [KeyboardAvoidingView](https://reactnative.dev/docs/keyboardavoidingview)):

- "Expo apps are edge-to-edge", so on Android the window does not resize; a `KeyboardAvoidingView` with no `behavior` stays under the keyboard. Set `behavior` on both platforms; `padding` usually works best on iOS.
- Do not combine the Android layout mode `pan` with `behavior="padding"`: the field moves up twice.
- For a chat screen that animates in step with the keyboard, Expo recommends `react-native-keyboard-controller`. **It is not included in Expo Go and needs a development build.**

Web:

- By default the on-screen keyboard shrinks only the visual viewport; the layout viewport, and anything pinned to its bottom, stays where it was ([Visual Viewport API](https://developer.mozilla.org/en-US/docs/Web/API/Visual_Viewport_API)). The viewport meta key `interactive-widget` can ask for `resizes-content` instead ([viewport meta](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport)); I could not confirm which phone browsers honour it.
- A bar can be held above the keyboard from `window.visualViewport`'s `height` and `offsetTop`; MDN warns it can flicker while scrolling ([Visual Viewport API](https://developer.mozilla.org/en-US/docs/Web/API/Visual_Viewport_API)).
- The repository's own `docs/PLATFORM.md` already records that react-native-web's keyboard handling does nothing in a phone browser.

What happens to the list: no platform page I read says that the newest message should stay in view when the keyboard opens. It is a convention, not a cited rule. The nearest rule is WCAG 2.4.11 (AA): a focused component must not be entirely hidden by content the author placed, which a sticky composer or bar can do ([WCAG 2.2](https://www.w3.org/TR/WCAG22/)).

### 1.6 Safe areas, notches and the home indicator

- iOS: the safe area is the part of a window not covered by a bar or a hardware feature; "respecting the safe area is essential" so the Dynamic Island and system UI do not obstruct content; full-screen backgrounds extend under bars to the edges ([HIG Layout](https://developer.apple.com/design/human-interface-guidelines/layout), last changed 2026-09-09). The page gives no numeric margins and does not mention the home indicator by name.
- Android: use system-bar insets and display-cutout insets to keep controls clear; scrolling content draws behind the bars and is padded ([edge-to-edge](https://developer.android.com/develop/ui/views/layout/edge-to-edge)) **[summary]**.
- Android: inside the system-gesture insets a swipe may be taken by the system before the app sees it, while a simple tap still reaches the app ([WindowInsets reference](https://developer.android.com/reference/android/view/WindowInsets)) **[summary]**.
- Expo: use `react-native-safe-area-context` on Android and iOS. In SDK 58, Expo Router no longer supplies safe-area insets on the web; use CSS `env(safe-area-inset-*)` there ([Expo safe areas](https://docs.expo.dev/develop/user-interface/safe-areas/), [SDK 58 changelog](https://expo.dev/changelog/sdk-58)). Those CSS values need `viewport-fit=cover` ([viewport meta](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport)).
- For the composer: with the keyboard closed it must clear the bottom inset; with the keyboard open it must not add the bottom inset on top of the keyboard's height **[inference]**.

### 1.7 System back and gestures

Android:

- For apps targeting API 36, predictive back is on by default at the system level and calls to the old back handler are ignored; at the root destination the system runs its own back-to-home animation; Android 16 extends predictive back to three-button navigation ([predictive back](https://developer.android.com/guide/navigation/custom-back/predictive-back-gesture), [Android 16 behaviour changes](https://developer.android.com/about/versions/16/behavior-changes-16)) **[summary]**.
- An app that intercepts back at its root loses the back-to-home animation ([predictive back codelab](https://developer.android.com/codelabs/predictive-back)) **[summary]**.
- Since Android 12, back on a root launcher activity moves the app to the background instead of ending it ([Android 12 behaviour changes](https://developer.android.com/about/versions/12/behavior-changes-all)) **[summary]**.
- Expo's app config has `android.predictiveBackGestureEnabled`, documented as defaulting to false ([Expo app config](https://docs.expo.dev/versions/latest/config/app/)) **[summary]**. Whether it applies inside Expo Go is not confirmed.

iOS:

- There is no system back control. Apple asks apps to let people swipe to go back, and to keep a visible control as well: "Use shortcut gestures to supplement standard gestures, not replace them" ([HIG Gestures](https://developer.apple.com/design/human-interface-guidelines/gestures), last changed 2026-10-28; [HIG Designing for iOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-ios)).
- "Avoid conflicting with gestures that access system UI"; "indicate when a gesture isn't available" ([HIG Gestures](https://developer.apple.com/design/human-interface-guidelines/gestures)).

For a single screen: on Android, back at the root should leave the app and must not be intercepted; anything that opens over the screen (a member list, a dialog) closes on back first, and on iOS has a visible close control **[inference from the above]**. WCAG 2.5.7 (AA) adds that anything done by dragging must also be possible with a single tap ([WCAG 2.2](https://www.w3.org/TR/WCAG22/)).

### 1.8 Asking for location, and what to show when it is refused

iOS:

- "Request permission only when your app clearly needs access"; "avoid requesting permission at launch unless the data or resource is required for your app to function" ([HIG Privacy](https://developer.apple.com/design/human-interface-guidelines/privacy)). This app cannot place anyone without location, so the exception plausibly applies; that reading is mine.
- An explanation screen before the system alert is allowed. It has "only one button", which makes clear it opens the system alert, titled like "Continue", not "Allow". No cancel or close option ([HIG Privacy](https://developer.apple.com/design/human-interface-guidelines/privacy)).
- The purpose text is "a brief, complete sentence that's straightforward, specific, and easy to understand" ([HIG Privacy](https://developer.apple.com/design/human-interface-guidelines/privacy)).
- The system shows the alert the first time only, stores the answer and does not prompt again; people change it in Settings; the app handles "denied" and "restricted" by disabling the location feature. Request "immediately before it's needed"; asking where the use is not obvious makes refusal more likely ([Apple: requesting location authorization](https://developer.apple.com/documentation/corelocation/requesting-authorization-to-use-location-services)).
- The person may grant reduced accuracy, "which generally means approximate location" ([CLAccuracyAuthorization](https://developer.apple.com/documentation/corelocation/claccuracyauthorization)).

Android:

- Ask in context. Check whether it is granted; if the system says a rationale should be shown, show an explanation, and "always provide the option to cancel" it; then request ([request runtime permissions](https://developer.android.com/training/permissions/requesting)) **[summary]**.
- From Android 11, after the person taps Deny more than once the system dialog is no longer shown ([request runtime permissions](https://developer.android.com/training/permissions/requesting)) **[summary]**.
- On refusal, "gracefully degrade your app so that the user can continue using your app" ([request runtime permissions](https://developer.android.com/training/permissions/requesting)) **[summary]**.
- From Android 12 the dialog offers Precise or Approximate; request fine and coarse together; the app must work, or ask for an upgrade, when only approximate is given ([request location permissions](https://developer.android.com/develop/sensors-and-location/location/permissions)) **[summary]**.

Expo ([expo-location, SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/location/)):

- Included in Expo Go on Android and iOS, and supported on the web. The answer carries `status` (granted, denied, undetermined), `canAskAgain`, `ios.accuracy` (full or reduced) and `android.accuracy` (fine, coarse, none).
- When `canAskAgain` is false the app cannot prompt again and should send the person to Settings.
- The iOS purpose texts are build-time settings that need a new app binary. Inside Expo Go the system alert therefore carries Expo Go's name and text, not ours **[inference]**, which makes our own explanation screen the only place our reason appears.
- The page does not describe how the browser's permission behaves. The repository's `docs/PLATFORM.md` records that Safari gives a real position only to a secure page.

### 1.9 Empty states

- Apple: I found no HIG page on empty states. SwiftUI's `ContentUnavailableView` (iOS 17) is the platform's shape for one: a label, a description and optional actions, for "a network error, a list without items, a search that returns no results" ([ContentUnavailableView](https://developer.apple.com/documentation/swiftui/contentunavailableview)).
- Material: I found no Material 3 page. The Material 2 page asks for an image and a tagline that conveys the screen's purpose without looking actionable, and says an offline or failed load should use an empty state while the rest of the app stays usable ([Material 2 empty states](https://m2.material.io/design/communication/empty-states.html)) **[summary]**.
- Nielsen Norman Group: "Do not default to totally empty states"; say what the state is; use it to teach; give a direct way to the key task. It cites a screen that briefly showed "No records" before its data arrived, and says such a message erodes trust ([NN/g empty states](https://www.nngroup.com/articles/empty-state-interface-design/)).
- For this app, "nobody is near" is the main empty state and it is a waiting state, so it has to be visibly different from loading, from no connection and from permission refused **[inference]**.

### 1.10 Waiting and progress

- Material 3: under 200 ms show no indicator; 200 ms to 5 s a loading indicator; over 5 s a progress indicator; do not turn a loading indicator into a progress indicator ([Material 3 loading indicator](https://m3.material.io/components/loading-indicator/guidelines), [progress indicators](https://m3.material.io/components/progress-indicators/guidelines)) **[summary]**.
- Apple: "Show something as soon as possible", with placeholders replaced as content arrives; prefer a determinate indicator when the duration is known; keep an indicator moving, because a still one reads as frozen; show it "in a consistent location"; avoid vague words like "loading" ([HIG Loading](https://developer.apple.com/design/human-interface-guidelines/loading), [HIG Progress indicators](https://developer.apple.com/design/human-interface-guidelines/progress-indicators)). No time thresholds.
- Apple on feedback: build status into the interface; use alerts only for critical information; "show people when a command can't be carried out and help them understand why" ([HIG Feedback](https://developer.apple.com/design/human-interface-guidelines/feedback)).

---

## 2. Usability

### 2.1 The heuristics

Nielsen's ten, published 1994 and last reviewed 2024-01-30 ([NN/g ten heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)). The right-hand column is my reading for this app.

| # | Heuristic | What it asks of a one-screen chat app |
|---|---|---|
| 1 | Visibility of system status | Always show which of these is true: connecting, in a room, waiting with nobody near, offline, permission refused. Each message shows sending, sent or failed. Feedback arrives "within a reasonable time" (section 4). |
| 2 | Match between the system and the real world | Words the audience uses for the people around them; no internal terms such as cluster or socket. |
| 3 | User control and freedom | A clearly marked way out of anything opened by mistake; a failed message can be retried or removed. |
| 4 | Consistency and standards | "Follow platform and industry conventions": system back on Android, safe areas, platform keyboard behaviour. |
| 5 | Error prevention | Prevent before reporting: no sending of an empty message, no silent loss of typed text when the room changes or the connection drops. |
| 6 | Recognition rather than recall | Who is in the room is visible or one tap away; nobody has to remember who said what from another view. |
| 7 | Flexibility and efficiency of use | The frequent action (type, send) takes the fewest steps; the Return key and the send button both work. |
| 8 | Aesthetic and minimalist design | Every extra element "competes with the relevant units of information": the messages and the composer. |
| 9 | Help users recognise, diagnose and recover from errors | Plain language, no codes, the problem stated precisely, a fix offered. |
| 10 | Help and documentation | Best if none is needed; the waiting and refused states carry the explanation themselves. |

Other sets:

- Shneiderman's Eight Golden Rules (6th edition, 2016): strive for consistency; seek universal usability; offer informative feedback; design dialogs to yield closure; prevent errors; permit easy reversal of actions; keep users in control; reduce short-term memory load ([Shneiderman](https://www.cs.umd.edu/users/ben/goldenrules.html)). "Yield closure" adds something Nielsen's list does not say outright: a sent message should visibly finish.
- ISO 9241-110:2020, "Interaction principles", second edition, confirmed current in 2025. Its catalogue page refused the fetch, and a search confirmed only its status and its first principle, suitability for the user's tasks ([ISO catalogue](https://www.iso.org/standard/75258.html)) **[summary]**. Its other six principles, as I remember them, are self-descriptiveness, conformity with user expectations, learnability, controllability, use error robustness and user engagement **[memory]**.

On evidence: I did not find a successor set that is better evidenced than Nielsen's. All three are expert or committee consensus. NN/g itself says a heuristic evaluation "cannot replace user research", should be done by three to five people independently, and that breaking a heuristic is not always a problem to fix ([NN/g heuristic evaluation](https://www.nngroup.com/articles/how-to-conduct-a-heuristic-evaluation/)). The heuristics are a checklist for reviewing a design, not a measure of one.

### 2.2 Errors, next actions and dead ends

- Error messages: show them next to their cause; use more than colour; plain words, no codes unless needed for diagnosis; say what happened and how to fix it; never blame; keep what the person typed; offer a way forward ([NN/g error messages](https://www.nngroup.com/articles/error-message-guidelines/)).
- A state with nothing in it still says what it is and offers the next step ([NN/g empty states](https://www.nngroup.com/articles/empty-state-interface-design/)).
- Android: after a refusal the person "can continue using your app" ([request runtime permissions](https://developer.android.com/training/permissions/requesting)) **[summary]**; Apple: disable the feature and explain ([Apple: requesting location authorization](https://developer.apple.com/documentation/corelocation/requesting-authorization-to-use-location-services)). For an app whose only function needs location, "no dead end" means the refused state names the reason and leads to Settings **[inference]**.
- WCAG 3.3.1 (A): an input error detected automatically is identified and described in text. WCAG 3.3.3 (AA): suggest the correction when one is known ([WCAG 2.2](https://www.w3.org/TR/WCAG22/)).

### 2.3 Thumb reach and one-handed use

- Hoober, 2013: 1,333 observations of people using phones in public; of the 780 touching the screen, 49 % held the phone in one hand, 36 % cradled it in one hand and touched with the other, 15 % used two hands. People changed grip often, sometimes every few seconds. No ages were recorded; the largest phone seen was a Galaxy Note 2 ([Hoober 2013](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php)).
- Hoober, 2017, with a further 651 observations: 75 % of touches are by one thumb, yet fewer than half of people hold the phone in one hand. People prefer to view and touch the centre of the screen. A target at the centre can be as small as 7 mm; at the corners it needs about 12 mm. He calls the familiar thumb-sweep chart "incorrect" and proposes instead: primary content in the centre, secondary actions along the top and bottom edges, the rest in menus ([Hoober 2017](https://www.uxmatters.com/mt/archives/2017/03/design-for-fingers-touch-and-people-part-1.php)).
- Apple: controls are easier to reach "in the middle or bottom area of the display" ([HIG Designing for iOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-ios)).
- Physical size: Nielsen Norman Group recommends at least 1 cm × 1 cm, citing Parhi, Karlson and Bederson on one-handed thumb use, with about 2 mm between targets as a commonly cited minimum that cannot make up for a target that is too small ([NN/g touch targets](https://www.nngroup.com/articles/touch-target-size/)). Google states 48 dp is about 9 mm, in a recommended range of 7 to 10 mm ([Google accessibility help](https://support.google.com/accessibility/android/answer/7101858)).
- These sources agree on one thing that matters here: the composer and send control at the bottom, and content in the middle, sit where reach is best. I found no data specific to people of 14 to 22, and none for phones as large as today's.

---

## 3. Accessibility, with numbers

WCAG 2.2 is a W3C Recommendation, published 12 December 2024 ([WCAG 2.2](https://www.w3.org/TR/WCAG22/)). It is written for web content. W3C's guidance for applying it to native apps is a non-normative Group Draft Note dated 6 May 2025 ([WCAG2Mobile](https://www.w3.org/TR/wcag2mobile-22/)). The table of numbers is in section 7.

### 3.1 Contrast

- WCAG 1.4.3 (AA): text at least 4.5:1; large text at least 3:1. Large means at least 18 pt, or 14 pt bold. WCAG 1.4.6 (AAA): 7:1 and 4.5:1. WCAG 1.4.11 (AA): 3:1 for the visual information needed to identify a control and its states, against adjacent colours; inactive controls are exempt ([WCAG 2.2](https://www.w3.org/TR/WCAG22/)).
- Contrast ratio is (L1 + 0.05) / (L2 + 0.05), from 1:1 to 21:1 ([WCAG 2.2](https://www.w3.org/TR/WCAG22/)).
- Apple's table: 4.5:1 up to 17 pt, 3:1 at 18 pt, and 3:1 for bold at any size. If the default scheme misses this, the app must at least meet it when Increase Contrast is on ([HIG Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)). Apple's "bold at any size" is looser than WCAG, which needs 14 pt for bold to count as large.
- Apple in dark mode: no lower than 4.5:1, and "strive for a contrast ratio of 7:1, especially in small text" for custom colours ([HIG Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode)).
- Google: 4.5:1 for small text, 3.0:1 for large text ([Google accessibility help](https://support.google.com/accessibility/android/answer/7158390)).
- Material 3: its colour roles come in pairs built for at least 3:1; text follows 4.5:1 and 3:1; a tone difference of 40 guarantees at least 3:1 and of 50 at least 4.5:1; it offers standard, medium and high contrast levels, and notes that very high contrast can cause discomfort for some people ([Material 3 colour roles](https://m3.material.io/styles/color/roles)) **[summary]**.
- APCA: its author's site says WCAG 2 "overstates contrast for dark colors", so 4.5:1 can be unreadable when one colour is near black, and proposes levels: Lc 90 preferred for body text, Lc 75 minimum for body text, Lc 60 for other text meant to be read, Lc 45 for large or heavy text, Lc 30 for placeholder and disabled text, Lc 15 for non-text ([APCA in a nutshell](https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell)). The current WCAG 3 draft does not name APCA and marks the measure "to be determined"; it also says "WCAG 3 does not replace WCAG 2" ([WCAG 3.0 draft](https://www.w3.org/TR/wcag-3.0/)). So AA ratios are the standard; APCA is argued for as an extra check, mostly for the dark appearance.

### 3.2 Touch targets and spacing

- iOS: 44×44 pt by default, 28×28 pt as the minimum; a button "needs a hit region of at least 44x44 pt"; about 12 pt of padding around a control with a bezel and about 24 pt around one without ([HIG Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility), [HIG Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)).
- Android and Material: at least 48×48 dp, with 8 dp or more between targets; the visible icon may be 24 dp with padding making up the rest ([Google accessibility help](https://support.google.com/accessibility/android/answer/7101858); [Material 3 accessibility](https://m3.material.io/foundations/designing/structure) **[summary]**).
- WCAG 2.5.8 (AA): at least 24×24 CSS px, or, if smaller, a 24 px circle centred on it must not touch another target or another such circle. Exceptions for inline links and essential presentations. WCAG 2.5.5 (AAA): 44×44 CSS px ([WCAG 2.2](https://www.w3.org/TR/WCAG22/)).

### 3.3 Text scaling

- WCAG 1.4.4 (AA): text can be resized to 200 % without losing content or function. WCAG 1.4.10 (AA): content works at 320 CSS px wide without scrolling in two directions. WCAG 1.4.12 (AA): no loss when line height is 1.5, paragraph spacing 2, letter spacing 0.12 and word spacing 0.16 times the font size ([WCAG 2.2](https://www.w3.org/TR/WCAG22/)).
- iOS: default body size 17 pt, minimum 11 pt; "ideally, give people the option to enlarge text by at least 200 percent". Body runs from 14 pt (xSmall) through 17 (default) to 23 (xxxLarge), then 28, 33, 40, 47 and 53 pt at the five accessibility sizes. Layouts adapt, truncation is minimised, and at large sizes side-by-side items stack ([HIG Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility), [HIG Typography](https://developer.apple.com/design/human-interface-guidelines/typography)).
- Android: since Android 14 the font scale goes to 200 % on a non-linear curve; test at 200 % even when sizes are in scalable units ([Android 14 features](https://developer.android.com/about/versions/14/features)) **[summary]**. Material asks that a button label still fit in two lines at 200 % ([Material 3 buttons](https://m3.material.io/components/buttons/accessibility)) **[summary]**.
- React Native: `allowFontScaling` is on by default; `maxFontSizeMultiplier` caps the scale for a text node; `useWindowDimensions().fontScale` reports the current scale and updates when it changes ([RN Text](https://reactnative.dev/docs/text), [RN useWindowDimensions](https://reactnative.dev/docs/usewindowdimensions)).
- Web: a new opt-in, `<meta name="text-scale">`, makes a page follow the phone's text-size setting; MDN lists it as not Baseline, and it is reported to work in Chromium on mobile only ([MDN text-scale](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/text-scale)) **[summary]**. Without it, enlargement on the web build is the browser's zoom, which must not be disabled: `user-scalable=no` shuts out low-vision users ([viewport meta](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport)).

### 3.4 Screen readers: labels, the message list, live updates

- Apple: give every key element a label; keep labels current as content changes; describe grouping and order where they are only visual; "inform VoiceOver when visible content or layout changes occur"; hide decoration; VoiceOver reads in the reading order of the language ([HIG VoiceOver](https://developer.apple.com/design/human-interface-guidelines/voiceover)).
- WCAG 4.1.2 (A): every control has a name and role available to assistive technology. WCAG 4.1.3 (AA): a status message (a result, a waiting state, progress, an error) is announced without taking focus ([WCAG 2.2](https://www.w3.org/TR/WCAG22/)).
- React Native ([RN Accessibility](https://reactnative.dev/docs/accessibility), [RN AccessibilityInfo](https://reactnative.dev/docs/accessibilityinfo)):
  - `accessibilityLabel` or `aria-label`, `role` (including `list`, `listitem`, `alert`, `button`, `header`), and state props such as `aria-busy` work on both platforms.
  - `accessibilityLiveRegion` or `aria-live` (`polite`, `assertive`) is **Android only**.
  - On iOS the way to announce a change is `AccessibilityInfo.announceForAccessibility`, with a `queue` option on iOS.
  - `accessibilityActions` exposes custom actions (for example retry on a failed message) to the screen reader on both platforms.
- Web: W3C's technique for sequential updates is `role="log"`, which implies polite announcements of additions only; its first example is a chat ([ARIA23](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA23)). react-native-web passes `aria-*` and `role` through to the page ([RNW accessibility](https://necolas.github.io/react-native-web/docs/accessibility/)).
- I found no platform statement on whether every incoming message in a busy room should be announced. That is a design question the sources leave open.

### 3.5 Focus order

- WCAG 2.4.3 (A): focus moves in an order that preserves meaning. WCAG 2.4.7 (AA): keyboard focus is visible. WCAG 2.4.11 (AA): the focused item is not entirely hidden by author content ([WCAG 2.2](https://www.w3.org/TR/WCAG22/)).
- React Native's prop for setting focus order across platforms is experimental and its page says not to use it in production; order otherwise follows layout order ([RN Accessibility](https://reactnative.dev/docs/accessibility)).
- On the web, react-native-web uses `tabIndex`; React Native's `accessible` and `focusable` props are not implemented there ([RNW accessibility](https://necolas.github.io/react-native-web/docs/accessibility/)).

### 3.6 Reduced motion

- WCAG 2.3.3 (AAA): motion triggered by interaction can be turned off unless essential ([WCAG 2.2](https://www.w3.org/TR/WCAG22/)).
- Apple: with Reduce Motion on, reduce automatic and repetitive animation; replace slides with fades; tighten springs; avoid animating depth and blur ([HIG Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)). "Make motion optional"; never the only carrier of information ([HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion)).
- React Native: `AccessibilityInfo.isReduceMotionEnabled()` and a `reduceMotionChanged` event on both platforms; iOS also has `prefersCrossFadeTransitions()` ([RN AccessibilityInfo](https://reactnative.dev/docs/accessibilityinfo)).
- Reanimated 4: animations follow the system setting by default; with reduced motion on, timing and spring animations jump to their end value and entering animations finish at once; `useReducedMotion` returns the setting as it was when the app started ([Reanimated accessibility](https://docs.swmansion.com/react-native-reanimated/docs/guides/accessibility/)).
- Web: the `prefers-reduced-motion: reduce` media query, set by iOS's Reduce Motion and Android's Remove animations ([MDN prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion)).

### 3.7 Colour not carrying meaning alone

- WCAG 1.4.1 (A): colour is not the only way information is conveyed ([WCAG 2.2](https://www.w3.org/TR/WCAG22/)).
- Apple: "Convey information with more than color alone", with shapes or icons; "avoid using the same color to mean different things" ([HIG Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility), [HIG Color](https://developer.apple.com/design/human-interface-guidelines/color)).
- For this app: my message versus theirs, a failed message, online versus offline each need a second signal such as position, an icon or words **[inference]**.

### 3.8 Light and dark appearance

- Apple: "Avoid offering an app-specific appearance setting"; follow the system, including the automatic switch while the app runs. Dark colours are not an inversion of light ones. Test both, and test dark with Increase Contrast and Reduce Transparency on. Prefer the system's background levels (a dimmer base and a brighter raised level). Check contrast in both appearances ([HIG Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode)).
- Apple: every custom colour needs a light, a dark and an increased-contrast variant; test in bright and dim surroundings ([HIG Color](https://developer.apple.com/design/human-interface-guidelines/color)).
- Material 3: one set of colour roles produces both themes ([Material 3 colour roles](https://m3.material.io/styles/color/roles)) **[summary]**.
- React Native: `useColorScheme()` returns `light`, `dark` or `null` and updates when the system changes ([RN useColorScheme](https://reactnative.dev/docs/usecolorscheme)); `isHighTextContrastEnabled()` exists on Android and `isDarkerSystemColorsEnabled()` on iOS ([RN AccessibilityInfo](https://reactnative.dev/docs/accessibilityinfo)).

### 3.9 Three more criteria that bite here

- WCAG 1.3.4 (AA): do not lock the display to portrait unless that is essential ([WCAG 2.2](https://www.w3.org/TR/WCAG22/)). A phone chat app locked to portrait fails this unless the brief argues it is essential.
- WCAG 2.5.7 (AA): anything done by dragging has a single-tap alternative ([WCAG 2.2](https://www.w3.org/TR/WCAG22/)).
- WCAG 2.2.1 (A): a time limit the app sets can be turned off, adjusted or extended; real-time events are exempt ([WCAG 2.2](https://www.w3.org/TR/WCAG22/)). A message that disappears on a timer, or a room that expires, would fall under it.

---

## 4. Perceived performance, with numbers

### 4.1 How fast feedback must come

- Nielsen, 1993, from Miller 1968 and Card and others 1991: 0.1 s feels instantaneous and needs no feedback beyond the result; 1.0 s is the limit for an unbroken flow of thought, noticed but tolerated; 10 s is the limit of attention ([NN/g response times](https://www.nngroup.com/articles/response-times-3-important-limits/)).
- Google's RAIL model: respond to a user action within 100 ms, which means handling the input event within 50 ms; from 100 to 1000 ms things feel like a natural continuation; beyond 1 s people lose focus; beyond 10 s they are likely to abandon ([web.dev RAIL](https://web.dev/articles/rail)).
- Apple: "A delay of less than 100 ms in a discrete user interaction is rarely noticeable, but even a few hundred milliseconds can make people feel that an app is unresponsive." Apple's tools report a hang when the main run loop is unresponsive for more than 250 ms. Event delivery and rendering add 10 to 50 ms that the tools do not measure ([Apple: understanding hangs](https://developer.apple.com/documentation/xcode/understanding-hangs-in-your-app)). Keep main-thread work for a discrete interaction under 100 ms ([Apple: improving app responsiveness](https://developer.apple.com/documentation/xcode/improving-app-responsiveness)).
- Controlled study, Deber, Jota, Forlines and Wigdor, CHI 2015, 14 participants: the smallest latency people could tell apart was 69 ms for tapping and 11 ms for dragging on direct touch, 96 ms and 55 ms on indirect touch. The authors conclude the textbook 100 ms and the far lower figures in other studies are both right, for tapping and dragging respectively ([Deber and others 2015](https://www.tactuallabs.com/papers/howMuchFasterIsFastEnoughCHI15.pdf); read directly, pages 1, 4 and 5).
- The web's field metric, Interaction to Next Paint: good at 200 ms or less, poor above 500 ms, at the 75th percentile. It covers taps, clicks and key presses, not scrolling, and its clock runs from the interaction to the next painted frame ([web.dev INP](https://web.dev/articles/inp)). This is a threshold for the worst interactions in the field, not a perception limit; 200 ms is not "instant".
- Android declares an app not responding when it has not answered an input event within 5 s ([Android: slow rendering](https://developer.android.com/topic/performance/vitals/render)).

Reading these together: a tap's first visible response belongs inside 100 ms, and anything that follows a finger (scrolling, dragging) belongs inside one frame.

### 4.2 When a wait needs an indicator, and what kind

| Wait | Material 3 **[summary]** | Nielsen Norman Group | Apple |
|---|---|---|---|
| Very short | Under 200 ms: no indicator | Under 1 s: none; a flash of animation distracts | "Show something as soon as possible" |
| Short | 200 ms to 5 s: loading indicator | 2 to 10 s: looped animation; a skeleton for a whole page or a spinner for one part | Indeterminate indicator when duration is unknown |
| Long | Over 5 s: progress indicator | 10 s or more: percent-done or an explicit estimate | Determinate when possible; if stalled, say why and what to do |

Sources: [Material 3 loading indicator](https://m3.material.io/components/loading-indicator/guidelines); [NN/g progress indicators](https://www.nngroup.com/articles/progress-indicators/); [NN/g skeleton screens](https://www.nngroup.com/articles/skeleton-screens/); [HIG Loading](https://developer.apple.com/design/human-interface-guidelines/loading); [HIG Progress indicators](https://developer.apple.com/design/human-interface-guidelines/progress-indicators).

- The disagreement: Material starts the indicator at 200 ms, Nielsen Norman Group at about 1 s.
- NN/g on skeletons: only for full-page loads; one supporting study; "do not replace performance-optimization efforts"; animated ones can distract ([NN/g skeleton screens](https://www.nngroup.com/articles/skeleton-screens/)).
- NN/g: a static indicator that never moves should be replaced by another kind ([NN/g progress indicators](https://www.nngroup.com/articles/progress-indicators/)).

### 4.3 Frames while scrolling and during motion

- One frame lasts 16.7 ms at 60 Hz, about 11 ms at 90 Hz and 8.3 ms at 120 Hz ([Android: slow rendering](https://developer.android.com/topic/performance/vitals/render); [Apple: understanding hitches](https://developer.apple.com/documentation/xcode/understanding-hitches-in-your-app)).
- Android: a frame over 16 ms is slow; over 700 ms is frozen, and "no frames in your app should ever take longer than 700ms to render". Missing the window by 1 ms drops the whole frame ([Android: slow rendering](https://developer.android.com/topic/performance/vitals/render); [Android vitals: rendering](https://developer.android.com/google/play/vitals/render)).
- Apple: "A hitch rate at or below 10 ms/s is good; at or below 25 ms/s is a warning; at or below 50 ms/s is critical; and above 50 ms/s warrants immediate attention." A hitch of "even a couple of milliseconds can be noticeable" ([Apple: understanding hitches](https://developer.apple.com/documentation/xcode/understanding-hitches-in-your-app); re-read word for word). For continuous interaction, main-thread work should take less than one refresh interval, with 5 ms suggested as a test limit ([Apple: improving app responsiveness](https://developer.apple.com/documentation/xcode/improving-app-responsiveness)).
- Google RAIL: produce each frame in 10 ms or less, because the browser needs the rest of the 16 ms ([web.dev RAIL](https://web.dev/articles/rail)).
- React Native: at least 60 frames a second, 16.67 ms each. It has two frame rates. Scrolling a native list and native transitions run on the main thread and continue when JavaScript is busy; animations driven from JavaScript and the response to touches stop. The page does not mention 120 Hz ([RN Performance](https://reactnative.dev/docs/performance)).
- Web: `requestAnimationFrame` generally matches the display's refresh rate ([MDN requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame)).
- 120 Hz on iPhone: a search reports that an app must set an Info.plist key to get the full range of refresh rates for its own animations ([Reanimated commit](https://github.com/software-mansion/react-native-reanimated/commit/1036d81f825c6553bc4a69bc82398b28b4b3a146)) **[summary]**. Whether Expo Go sets it is not confirmed.

### 4.4 Showing a sent message before the server answers

- No platform maker publishes a guideline or a number for this that I could find. The basis is the 0.1 s limit in 4.1: a round trip to a server cannot be promised inside 100 ms, so the message is shown at once and its state shown honestly.
- React's own API for the pattern: `useOptimistic` renders the optimistic value immediately while the action runs, and the screen returns to the real value if the action fails; its example labels the pending item "(Adding...)" ([React useOptimistic](https://react.dev/reference/react/useOptimistic)).
- What the optimistic state owes the person, from the heuristics: a visible sending state, a visible failed state with a reason and a retry, and no silent loss ([NN/g ten heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/); [HIG Feedback](https://developer.apple.com/design/human-interface-guidelines/feedback)).

### 4.5 Cold start to the first useful screen

- Android calls a start excessive when the first frame takes 5 s or longer from cold, 2 s from warm, 1.5 s from hot. The clock is time to initial display: from launch to the first frame drawn. Time to full display runs to the moment the app says its content is usable ([Android vitals: launch time](https://developer.android.com/google/play/vitals/launch-time); [Android: app startup time](https://developer.android.com/topic/performance/vitals/launch-time)). These are alarm levels, not targets.
- Apple's target: "render our first frame within 400 milliseconds", so that pixels are on screen during the launch animation ([WWDC 2019, Optimizing App Launch](https://developer.apple.com/videos/play/wwdc2019/423/)). Apple's clock runs from the tap on the icon to the app's first frame, and the launch screen does not stop it ([Apple: reducing launch time](https://developer.apple.com/documentation/xcode/reducing-your-app-s-launch-time)).
- Apple's design guidance: people "sometimes don't want to wait more than a couple of seconds"; the launch screen should be "nearly identical to the first screen"; no splash, no logo; restore the previous state ([HIG Launching](https://developer.apple.com/design/human-interface-guidelines/launching)).
- Web: Largest Contentful Paint 2.5 s or less, and layout shift 0.1 or less, at the 75th percentile ([web.dev vitals](https://web.dev/articles/vitals)). RAIL: interactive within 5 s on a first load, 2 s on later ones ([web.dev RAIL](https://web.dev/articles/rail)).

### 4.6 How long animations should last

Android, Material:

- Duration tokens: short 50, 100, 150, 200 ms; medium 250, 300, 350, 400 ms; long 450, 500, 550, 600 ms; extra long 700, 800, 900, 1000 ms ([Material Components for Android, Motion](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md)).
- Short durations are for small, utility transitions; medium for those crossing a medium area; long for large, expressive ones. Examples: a selection control, 200 ms; a button expanding into a sheet, 400 ms ([Material 3 easing and duration](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs)) **[summary]**.
- Material 3 now prefers springs to easing and duration. Spatial springs (position, size) may overshoot; effects springs (colour, opacity) must not; each comes in fast, default and slow, with default for most motion. One Material page calls the duration tokens legacy that "can be ignored", another says they remain a fallback still used for transitions ([Material 3 motion](https://m3.material.io/styles/motion/overview/how-it-works), [specs](https://m3.material.io/styles/motion/overview/specs)) **[summary]**.
- Spring tokens: fast spatial, damping 0.9 and stiffness 1400, for small components; default spatial, 0.9 and 700, for partial-screen movement; slow spatial, 0.9 and 300, for full-screen movement; effects springs have damping 1 with stiffness 3800, 1600 and 800 ([Material Components for Android, Motion](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md)).

iOS:

- The HIG gives no durations. It asks for "brevity and precision in feedback animations", no motion on interactions that happen often, and never making people wait for an animation to finish ([HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion)).
- SwiftUI's animation reference lists its built-in springs (smooth, snappy, bouncy) and curves without numbers on the page I read ([SwiftUI Animation](https://developer.apple.com/documentation/swiftui/animation)).

Independent of platform:

- Nielsen Norman Group: most interface animation between 100 and 500 ms, as short as possible without jarring; about 100 ms for simple feedback such as a toggle; 200 to 300 ms for larger changes such as a sheet; leaving faster than entering, for example 300 ms in and 200 to 250 ms out; near 500 ms "feels like a drag" ([NN/g animation duration](https://www.nngroup.com/articles/animation-duration/)).
- The default screen transitions differ: Android fades while sliding a short way; iOS slides the full width with parallax ([Material blog, 2021](https://m3.material.io/blog/ten-steps-ios-android-design)) **[summary]**.

---

## 5. What can be measured on this stack

### 5.1 From JavaScript, inside Expo Go on both platforms and on the web

- `performance.now()`, `performance.mark` and `performance.measure` are stable in React Native since 0.83 and appear in React Native DevTools' Performance panel; `PerformanceObserver` works in production builds too ([RN 0.83 release notes](https://reactnative.dev/blog/2025/12/10/react-native-0.83)) **[summary]**.
- `PerformanceObserver` in React Native supports `mark`, `measure`, `event`, `longtask` and `resource` entries; long-task attribution is always empty ([RN PerformanceObserver](https://reactnative.dev/docs/global-PerformanceObserver)) **[summary]**. Since 0.86, `event` entries default to the standard 104 ms threshold ([RN 0.86 release notes](https://reactnative.dev/blog/2026/06/11/react-native-0.86)) **[summary]**.
- React Native's Event Timing page is marked "partial support" and does not say where an entry's `duration` ends ([RN PerformanceEventTiming](https://reactnative.dev/docs/global-PerformanceEventTiming)). On the web it ends at the next paint, rounded to 8 ms, with a minimum threshold of 16 ms ([MDN PerformanceEventTiming](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceEventTiming)). Not confirmed for React Native.
- So these are measurable everywhere with marks: tap on send to the message row being committed; send to server acknowledgement; app code start to the first room or waiting state; count and length of long tasks during an interaction. A mark measures up to React's commit, not to light leaving the screen **[inference]**.
- React Native DevTools works with Expo Go and needs Hermes. Its Performance panel records JavaScript execution, React tracks, network events and user timings, not frames; its Profiler works only in debug builds ([RN DevTools](https://reactnative.dev/docs/react-native-devtools); [Expo debugging tools](https://docs.expo.dev/debugging/tools/)). SDK 58 adds experimental performance screenshots to it ([SDK 58 changelog](https://expo.dev/changelog/sdk-58)).
- Expo Go's developer menu has a performance monitor showing the UI and JavaScript frame rates, memory and view counts ([Expo debugging tools](https://docs.expo.dev/debugging/tools/)). It is read by eye, not logged.
- Development mode "slows your app considerably". `npx expo start --no-dev --minify` runs the JavaScript in production mode for performance testing ([Expo development mode](https://docs.expo.dev/workflow/development-mode/)); React Native says always to measure in release builds ([RN Performance](https://reactnative.dev/docs/performance)). The native side is still Expo Go's own build, so a number from Expo Go is an indication, not the number of a shipped app **[inference]**.
- Accessibility state can be read at run time: `fontScale`, colour scheme, reduce motion, screen reader on ([RN useWindowDimensions](https://reactnative.dev/docs/usewindowdimensions), [RN AccessibilityInfo](https://reactnative.dev/docs/accessibilityinfo)).

### 5.2 The web build in a browser

- Chrome DevTools' Performance panel shows Largest Contentful Paint and layout shift at once and Interaction to Next Paint after an interaction, each scored good, needs improvement or bad, and can slow the processor to approximate a low or mid-tier phone ([Chrome DevTools performance](https://developer.chrome.com/docs/devtools/performance/overview)).
- Lighthouse measures in the lab but cannot measure Interaction to Next Paint; it uses Total Blocking Time as a stand-in ([web.dev vitals](https://web.dev/articles/vitals)). The `web-vitals` library's `onINP` measures it in the page ([web.dev INP](https://web.dev/articles/inp)).
- Event Timing is "Baseline 2025", available across current browsers since December 2025, so older iPhones' Safari lacks it ([MDN PerformanceEventTiming](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceEventTiming)). Long Animation Frames (a frame held up for more than 50 ms) shipped in Chrome 123 and is listed as unsupported in Firefox and Safari ([Chrome: long animation frames](https://developer.chrome.com/docs/web-platform/long-animation-frames)).
- A real Android phone's Chrome can be inspected from a desktop Chrome over USB with USB debugging on; turn off the screencast while measuring scrolling ([Chrome remote debugging](https://developer.chrome.com/docs/devtools/remote-debugging)). The page does not say outright that Performance traces can be recorded that way.
- An iPhone's Safari can be inspected only from Safari on a Mac ([Apple: inspecting iOS](https://developer.apple.com/documentation/safari-developer-tools/inspecting-ios)). From Windows, the web build on an iPhone can be measured only by code inside the page.
- Accessibility: the axe rule `target-size` checks 24×24 CSS px with the spacing exception, mapped to WCAG 2.5.8 ([axe target-size](https://dequeuniversity.com/rules/axe/4.10/target-size)).
- The web build proves layout logic and the web's own numbers. It is not proof of native behaviour, as the repository's `docs/PLATFORM.md` already says.

### 5.3 An Android phone or emulator through `adb`

`adb` and the Android SDK are not installed on this machine today (repository's `docs/PLATFORM.md`).

- `adb shell dumpsys gfxinfo <package>` prints total frames, janky frames and the 50th, 90th, 95th and 99th percentile frame times; `reset` clears the counters before an interaction; `framestats` gives per-frame timing for the last 120 frames ([Android: test UI performance](https://developer.android.com/training/testing/performance), [dumpsys](https://developer.android.com/tools/dumpsys)) **[summary]**. Inside Expo Go the package is Expo Go's, so the figures are the native frames of Expo Go showing our screen: usable for the smoothness of a native list, blind to a stalled JavaScript thread **[inference]**.
- `adb shell am start -S -W` and the `Displayed` line in the system log give time to initial display ([Android: app startup time](https://developer.android.com/topic/performance/vitals/launch-time)). In Expo Go that is Expo Go's start, not ours **[inference]**.
- Flashlight is a command-line tool, installable on Windows, that scores an Android app's performance on a connected device ([Flashlight](https://docs.flashlight.dev/)). Its front page did not say which metrics, or whether any installed app can be measured.
- Accessibility Scanner flags touch targets under 48 dp and low contrast ([Google accessibility help](https://support.google.com/accessibility/android/answer/7101858)). Whether it reports usefully on a screen inside Expo Go is not confirmed.
- Text scale, dark theme, TalkBack and "Remove animations" can all be switched on an emulator **[memory]**.

### 5.4 An iPhone

- Apple's tools for hangs, hitches and launch time are Instruments, the Xcode Organizer and MetricKit; Instruments needs a Mac and a build of the app; on-device hang detection needs a development-signed or TestFlight build ([Apple: improving app responsiveness](https://developer.apple.com/documentation/xcode/improving-app-responsiveness); [Apple: reducing launch time](https://developer.apple.com/documentation/xcode/reducing-your-app-s-launch-time)). None of this is available from Windows with Expo Go.
- Apple's contrast table is the one "used by Accessibility Inspector", a Mac tool ([HIG Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)).
- What remains on an iPhone: JavaScript marks sent to the dev machine, the performance monitor read by eye, and a person checking VoiceOver, text sizes, Reduce Motion, dark appearance and the keyboard by hand.

### 5.5 With no device at all

- The contrast ratio of every text and background pair in `apps/mobile/src/theme/tokens.ts`, for each appearance, from the WCAG formula. A unit test can hold it **[inference]**.
- Minimum target size, spacing and animation durations, if they are tokens, as plain assertions on the token values **[inference]**.
- The indicator thresholds and the optimistic-send behaviour, against a server that answers late or not at all, in the existing test harness **[inference]**.

### 5.6 What cannot be measured without a native build or a physical phone

| What | Why not |
|---|---|
| True delay from finger to light on the screen | Needs a high-speed camera; even Apple's tools measure only the main thread and leave out 10 to 50 ms of delivery and display ([Apple: understanding hangs](https://developer.apple.com/documentation/xcode/understanding-hangs-in-your-app)) |
| Cold start of our app, on either platform | In Expo Go the start measured is Expo Go's plus a bundle download from the dev machine |
| iOS hitch rate, hangs, launch time | Mac, Instruments and our own build |
| Behaviour at 120 Hz | Needs a 120 Hz phone; on iPhone possibly also our own build (not confirmed) |
| The composer moving in step with the keyboard | The recommended library is outside Expo Go; what Expo Go can do is seen only on a phone, by eye or screen recording |
| The system permission prompt with our own wording on iOS | Purpose text is fixed at build time |
| VoiceOver behaviour | A person with an iPhone |
| Release-build performance of the native side | Expo Go's native build is not ours |

---

## 6. Candidate budgets

Candidates only. The numbers are the sources'; where I derived one, the row says so (the researcher, 2026-11-14). "JS marks" means `performance.mark` and `performance.measure`, which work in Expo Go on both platforms and on the web.

| What is measured | Number | Clock starts | Clock stops | Source | Measurable here, and how |
|---|---|---|---|---|---|
| First visible response to a tap (pressed state) | 100 ms or less | Finger down | Pressed state painted | [NN/g](https://www.nngroup.com/articles/response-times-3-important-limits/), [RAIL](https://web.dev/articles/rail), [Apple](https://developer.apple.com/documentation/xcode/understanding-hangs-in-your-app) | Web: Event Timing, to the next paint. Native: JS marks to commit only. Finger-to-light: no |
| Sent message appears in the list | 100 ms or less (derived from the same limit) | Tap on send | The new row committed | Same, with [React useOptimistic](https://react.dev/reference/react/useOptimistic) | Yes, JS marks everywhere; on the web also Interaction to Next Paint for that tap |
| Key press to character shown | 100 ms or less | Key down | Character painted | [NN/g](https://www.nngroup.com/articles/response-times-3-important-limits/); [INP](https://web.dev/articles/inp) counts key presses | Web: Interaction to Next Paint. Native: not from JavaScript |
| Worst interactions on the web build | Good at 200 ms or less; poor above 500 ms (75th percentile) | Interaction | Next paint | [web.dev INP](https://web.dev/articles/inp) | Yes: Chrome DevTools, `web-vitals`; Safari only on recent versions |
| JavaScript work blocking an interaction | Handle input within 50 ms; no task over 50 ms | Task start | Task end | [RAIL](https://web.dev/articles/rail); [Chrome](https://developer.chrome.com/docs/web-platform/long-animation-frames) | Yes: `longtask` observer in React Native and on the web |
| Wait before any indicator | None under 200 ms (Material) or under 1 s (NN/g): sources disagree | Request begins | Result shown | [Material 3](https://m3.material.io/components/loading-indicator/guidelines) **[summary]**; [NN/g](https://www.nngroup.com/articles/progress-indicators/) | Yes: tests against a delayed server; JS marks |
| Wait before an explanation or estimate | Beyond 5 s (Material) or 10 s (NN/g) | Request begins | Result shown | Same | Yes, same way |
| Send to "sent" state | No source gives a number; 1 s is the limit of unbroken thought | Tap on send | Acknowledgement shown | [NN/g](https://www.nngroup.com/articles/response-times-3-important-limits/) | Yes: JS marks; the server test harness |
| Frame time while scrolling or animating | 16.7 ms at 60 Hz; 8.3 ms at 120 Hz | Frame start | Frame presented | [Android](https://developer.android.com/topic/performance/vitals/render); [Apple](https://developer.apple.com/documentation/xcode/understanding-hitches-in-your-app) | Android: `dumpsys gfxinfo`, once `adb` exists. Web: DevTools. iPhone: by eye only |
| Frozen frames | None over 700 ms | Frame start | Frame presented | [Android](https://developer.android.com/topic/performance/vitals/render) | Android, same tool. Elsewhere: long-task counts as a stand-in |
| iOS animation smoothness | Hitch rate 10 ms/s or less | Per second of animation | | [Apple](https://developer.apple.com/documentation/xcode/understanding-hitches-in-your-app) | No: Mac and our own build |
| Cold start to first frame | Android alarm at 5 s; Apple target 400 ms | Launch | First frame | [Android vitals](https://developer.android.com/google/play/vitals/launch-time); [WWDC 2019](https://developer.apple.com/videos/play/wwdc2019/423/) | No, in Expo Go |
| App code start to room or waiting state | "A couple of seconds" at most (Apple's wording); 1 s and 10 s limits apply to what is shown meanwhile | First line of app code | Room or waiting state rendered | [HIG Launching](https://developer.apple.com/design/human-interface-guidelines/launching); [NN/g](https://www.nngroup.com/articles/response-times-3-important-limits/) | Yes: JS marks. Includes the wait for location and the server |
| Web build first load | Largest Contentful Paint 2.5 s or less | Navigation | Largest content painted | [web.dev vitals](https://web.dev/articles/vitals) | Yes: Lighthouse, DevTools, with phone throttling |
| Web build layout stability | Layout shift 0.1 or less | Page life | | [web.dev vitals](https://web.dev/articles/vitals) | Yes: DevTools. No native equivalent |
| Animation length, small feedback | About 100 ms; Material short tokens 50 to 200 ms | Animation start | End | [NN/g](https://www.nngroup.com/articles/animation-duration/); [Material](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md) | As token values in a test; on screen by eye |
| Animation length, larger change | 200 to 300 ms in, 200 to 250 ms out; nothing ordinary near 500 ms; Material medium 250 to 400 ms | Animation start | End | Same | Same |
| Text enlargement survived | 200 % with nothing lost or cut | | | [WCAG 1.4.4](https://www.w3.org/TR/WCAG22/); [Apple](https://developer.apple.com/design/human-interface-guidelines/accessibility); [Android](https://developer.android.com/about/versions/14/features) **[summary]** | Emulator or phone setting, by eye; web zoom at 200 % |
| Touch target | At least 48 units square, 8 apart | | | Section 3.2 | Web: axe, or measured rectangles. Native: layout sizes logged in development; Accessibility Scanner (not confirmed in Expo Go) |
| Contrast | 4.5:1 text, 3:1 large text and non-text, each appearance | | | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | Yes: unit test over token pairs |

---

## 7. Accessibility numbers

| Rule | Number | Source |
|---|---|---|
| Text contrast, AA | 4.5:1; large text 3:1 | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) 1.4.3 |
| Large text | 18 pt, or 14 pt bold | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) |
| Text contrast, AAA | 7:1; large text 4.5:1 | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) 1.4.6 |
| Non-text contrast (controls, states, needed graphics), AA | 3:1 against adjacent colours | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) 1.4.11 |
| Apple's text contrast | 4.5:1 to 17 pt; 3:1 at 18 pt; 3:1 bold at any size | [HIG Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) |
| Apple, custom colours | At least 4.5:1; strive for 7:1 in small text | [HIG Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode) |
| Android text contrast | 4.5:1 small; 3.0:1 large | [Google accessibility help](https://support.google.com/accessibility/android/answer/7158390) |
| Material tone difference | 40 gives at least 3:1; 50 gives at least 4.5:1 | [Material 3 colour](https://m3.material.io/styles/color/roles) **[summary]** |
| APCA levels (not a standard) | Lc 90 preferred body; 75 minimum body; 60 other text; 45 large text; 30 placeholder and disabled; 15 non-text | [APCA](https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell) |
| Touch target, iOS | 44×44 pt default; 28×28 pt minimum | [HIG Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) |
| Touch target, Android | 48×48 dp, about 9 mm | [Google accessibility help](https://support.google.com/accessibility/android/answer/7101858) |
| Touch target, WCAG AA | 24×24 CSS px, or a clear 24 px circle | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) 2.5.8 |
| Touch target, WCAG AAA | 44×44 CSS px | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) 2.5.5 |
| Touch target, physical | 1 cm × 1 cm; 7 mm at screen centre to 12 mm at corners | [NN/g](https://www.nngroup.com/articles/touch-target-size/); [Hoober 2017](https://www.uxmatters.com/mt/archives/2017/03/design-for-fingers-touch-and-people-part-1.php) |
| Space between targets, Android | 8 dp or more | [Google accessibility help](https://support.google.com/accessibility/android/answer/7101858) |
| Padding around controls, iOS | About 12 pt with a bezel; about 24 pt without | [HIG Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) |
| Text resize, AA | 200 % without loss | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) 1.4.4 |
| iOS text size | Default 17 pt; minimum 11 pt; body 14 to 23 pt, then 28 to 53 pt at accessibility sizes | [HIG Typography](https://developer.apple.com/design/human-interface-guidelines/typography) |
| Android font scale | Up to 200 %, non-linear | [Android 14 features](https://developer.android.com/about/versions/14/features) **[summary]** |
| Reflow, AA | 320 CSS px wide, no two-way scrolling | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) 1.4.10 |
| Text spacing, AA | Line 1.5, paragraph 2, letter 0.12, word 0.16 times font size | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) 1.4.12 |
| Focus indicator, AAA | 2 CSS px perimeter; 3:1 between focused and unfocused | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) 2.4.13 |
| Time limits, A | Off, adjustable to 10 times, or extendable with 20 s warning | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) 2.2.1 |
| Zoom on the web | Never disabled; at least 2 times | [MDN viewport](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport) |
| Status messages, AA | Announced without moving focus | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) 4.1.3 |
| Colour, A | Never the only signal | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) 1.4.1 |
| Orientation, AA | Not locked unless essential | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) 1.3.4 |

---

## 8. Where Android and iOS guidance conflict for one shared screen

The "usual resolution" column is my reading of common practice (the researcher, 2026-11-14), not something a source prescribes.

| Conflict | Android | iOS | Usual resolution |
|---|---|---|---|
| Touch target | 48 dp | 44 pt | Use 48 on both; it satisfies each |
| Title in the top bar | Left-aligned by default | Centre or leading; the current HIG allows the title on the leading edge | A leading title is now acceptable on both; keep it under 15 characters |
| Going back | System back by gesture or button; root exits to home; do not intercept at root | No system back; swipe plus a visible control | Everything that opens closes on Android back and also has a visible close control |
| Edge swipes | The system owns swipes at the side edges and the bottom | The system owns the bottom edge | No custom swipe that starts at a screen edge; bottom controls sit above the inset |
| Explanation before the permission prompt | Must be cancellable; shown when the system says a rationale is due | One button only, no cancel | One explanation screen with one primary button; Android's back acts as the cancel |
| Asking again after a refusal | Dialog stops after the second Deny | Prompt shown once, ever | Treat "cannot ask again" as the normal case; lead to Settings |
| Keyboard | Edge-to-edge; the app pads for the keyboard inset | The keyboard covers the app; the app moves its content | A per-platform `behavior`; checked on a phone of each kind |
| Text scale ceiling | 200 % | About 310 % at the largest accessibility size | 200 % is the requirement; larger iOS sizes must still be usable, by stacking and wrapping |
| Announcing new content | Live regions | No live region in React Native; explicit announcement | Live region on Android, announcement call on iOS, `role="log"` on the web |
| Motion | Named duration and spring tokens | No numbers; "brief" | One duration scale inside both Material's ranges and NN/g's 100 to 500 ms; system transitions left as each platform makes them |
| Empty state | Material 2: not actionable | Label, description and optional action | Offer an action only where a real one exists |
| Light and dark | No rule found against an in-app switch | "Avoid offering an app-specific appearance setting" | Follow the system on both |
| Text field label | A visible label on every field | A hint, and a label is "useful" | Placeholder as the hint, with an accessible name always present |

Disagreements between sources that are not about the two platforms:

- When an indicator starts: 200 ms (Material) against about 1 s (NN/g).
- Small bold text: Apple's 3:1 at any size against WCAG's 14 pt threshold.
- The "thumb zone": Hoober's observations call the popular chart incorrect; Apple still says middle and bottom are easier to reach. They agree on the bottom and centre, and disagree on whether the top is out of reach.
- Material's duration tokens: "can be ignored" on one Material page, "still used for transitions" on another.
- Launch time: Apple's 400 ms is a target for a native app's first frame; Android's 5 s is an alarm level. They are not the same kind of number.
- Apple's hitch thresholds on the page today are 10, 25 and 50 ms/s. I remembered 5 and 10 ms/s from older Apple material **[memory]**; the page read today is what the table uses.

---

## 9. What I could not find or could not confirm

Not found:

- Any platform guidance for a conversation or messaging screen, including what the message list should do when the keyboard opens.
- An empty-state page in the HIG or in Material 3.
- A platform maker's guideline or number for showing a sent message optimistically.
- A set of usability heuristics better evidenced than Nielsen's.
- Thumb-reach or grip data for people of 14 to 22, or for current phone sizes.
- Animation durations from Apple, or indicator thresholds from Apple.
- Guidance on whether each incoming message should be announced to a screen reader in a busy room.

Not confirmed:

- Every `m3.material.io` claim was read through a search summary, not the page.
- The text of ISO 9241-110:2020 beyond its status; six of its seven principle names are from memory.
- How WCAG2Mobile maps CSS pixels to dp and pt, and what it says on status messages; those parts of the note were not reached.
- The per-pattern default durations in Material's Android motion document; the extraction paired 300 ms with a token whose value is 450 ms, so I report only the token scale.
- The Android summary's "API 37.2" keyboard animation behaviour.
- The width and side of Android's back-gesture edge zones.
- Which phone browsers honour `interactive-widget`, whether Safari on iPhone caps animation callbacks at 60 a second, and whether Safari honours `<meta name="text-scale">`.
- Whether Expo Go on an iPhone runs above 60 Hz.
- Whether predictive back works inside Expo Go, and whether Expo still defaults it to off in SDK 58 (the default I read comes from the SDK 54 notes).
- Whether the performance monitor is available in Expo Go when the project runs with `--no-dev`.
- Whether `dumpsys gfxinfo`, Flashlight, a system trace or Accessibility Scanner give useful results against the store copy of Expo Go.
- Where an Event Timing entry's `duration` ends in React Native 0.88.
- What the iOS location prompt says inside Expo Go; that it shows Expo Go's text is my inference.
- How a phone browser behaves after location is refused on the web build.
- The 2013 touch-latency study by Jota and others was not read directly; only the 2015 paper was. Nielsen's 1994 derivation of the ten heuristics was not read.
- Two items in the SDK 58 changelog were not looked into: `expo-device-hub` and Expo Observe.

---

## 10. Sources

88 pages read directly today, and about 30 more through search summaries (marked **[summary]** where used).

W3C: [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [Technique ARIA23](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA23) · [WCAG2Mobile](https://www.w3.org/TR/wcag2mobile-22/) · [WCAG 3.0 draft](https://www.w3.org/TR/wcag-3.0/)

Apple, Human Interface Guidelines: [Layout](https://developer.apple.com/design/human-interface-guidelines/layout) · [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) · [Privacy](https://developer.apple.com/design/human-interface-guidelines/privacy) · [Typography](https://developer.apple.com/design/human-interface-guidelines/typography) · [Motion](https://developer.apple.com/design/human-interface-guidelines/motion) · [Loading](https://developer.apple.com/design/human-interface-guidelines/loading) · [Launching](https://developer.apple.com/design/human-interface-guidelines/launching) · [Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode) · [Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars) · [Virtual keyboards](https://developer.apple.com/design/human-interface-guidelines/virtual-keyboards) · [Lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables) · [Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields) · [Feedback](https://developer.apple.com/design/human-interface-guidelines/feedback) · [VoiceOver](https://developer.apple.com/design/human-interface-guidelines/voiceover) · [Gestures](https://developer.apple.com/design/human-interface-guidelines/gestures) · [Progress indicators](https://developer.apple.com/design/human-interface-guidelines/progress-indicators) · [Color](https://developer.apple.com/design/human-interface-guidelines/color) · [Designing for iOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-ios) · [Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)

Apple, developer documentation: [Understanding hangs](https://developer.apple.com/documentation/xcode/understanding-hangs-in-your-app) · [Understanding hitches](https://developer.apple.com/documentation/xcode/understanding-hitches-in-your-app) · [Reducing launch time](https://developer.apple.com/documentation/xcode/reducing-your-app-s-launch-time) · [Improving app responsiveness](https://developer.apple.com/documentation/xcode/improving-app-responsiveness) · [WWDC 2019 session 423](https://developer.apple.com/videos/play/wwdc2019/423/) · [Requesting location authorization](https://developer.apple.com/documentation/corelocation/requesting-authorization-to-use-location-services) · [CLAccuracyAuthorization](https://developer.apple.com/documentation/corelocation/claccuracyauthorization) · [ContentUnavailableView](https://developer.apple.com/documentation/swiftui/contentunavailableview) · [SwiftUI Animation](https://developer.apple.com/documentation/swiftui/animation) · [Inspecting iOS](https://developer.apple.com/documentation/safari-developer-tools/inspecting-ios)

Google, read directly: [App startup time](https://developer.android.com/topic/performance/vitals/launch-time) · [Android vitals: launch time](https://developer.android.com/google/play/vitals/launch-time) · [Slow rendering](https://developer.android.com/topic/performance/vitals/render) · [Android vitals: rendering](https://developer.android.com/google/play/vitals/render) · [Touch target size](https://support.google.com/accessibility/android/answer/7101858) · [Colour contrast](https://support.google.com/accessibility/android/answer/7158390) · [Material Components for Android, Motion](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md) · [RAIL](https://web.dev/articles/rail) · [INP](https://web.dev/articles/inp) · [Web Vitals](https://web.dev/articles/vitals) · [Long animation frames](https://developer.chrome.com/docs/web-platform/long-animation-frames) · [Remote debugging](https://developer.chrome.com/docs/devtools/remote-debugging) · [DevTools performance](https://developer.chrome.com/docs/devtools/performance/overview)

Google, through search summaries: [Request runtime permissions](https://developer.android.com/training/permissions/requesting) · [Request location permissions](https://developer.android.com/develop/sensors-and-location/location/permissions) · [Edge-to-edge](https://developer.android.com/develop/ui/views/layout/edge-to-edge) · [Android 16 behaviour changes](https://developer.android.com/about/versions/16/behavior-changes-16) · [Software keyboard](https://developer.android.com/develop/ui/views/layout/sw-keyboard) · [Predictive back](https://developer.android.com/guide/navigation/custom-back/predictive-back-gesture) · [Predictive back codelab](https://developer.android.com/codelabs/predictive-back) · [Android 12 behaviour changes](https://developer.android.com/about/versions/12/behavior-changes-all) · [WindowInsets](https://developer.android.com/reference/android/view/WindowInsets) · [Android 14 features](https://developer.android.com/about/versions/14/features) · [Test UI performance](https://developer.android.com/training/testing/performance) · [dumpsys](https://developer.android.com/tools/dumpsys) · Material 3: [app bars](https://m3.material.io/components/app-bars/guidelines), [lists](https://m3.material.io/components/lists/guidelines), [text fields](https://m3.material.io/components/text-fields/guidelines), [buttons accessibility](https://m3.material.io/components/buttons/accessibility), [accessibility structure](https://m3.material.io/foundations/designing/structure), [loading indicator](https://m3.material.io/components/loading-indicator/guidelines), [progress indicators](https://m3.material.io/components/progress-indicators/guidelines), [colour roles](https://m3.material.io/styles/color/roles), [easing and duration](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs), [motion](https://m3.material.io/styles/motion/overview/how-it-works), [motion specs](https://m3.material.io/styles/motion/overview/specs), [iOS to Android blog](https://m3.material.io/blog/ten-steps-ios-android-design) · [Material 2 empty states](https://m2.material.io/design/communication/empty-states.html)

MDN: [PerformanceEventTiming](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceEventTiming) · [Long animation frame timing](https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/Long_animation_frame_timing) · [viewport meta](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport) · [Visual Viewport API](https://developer.mozilla.org/en-US/docs/Web/API/Visual_Viewport_API) · [prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion) · [requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) · [text-scale meta](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/text-scale) (summary)

React Native, React, Expo and libraries: [Performance](https://reactnative.dev/docs/performance) · [Accessibility](https://reactnative.dev/docs/accessibility) · [AccessibilityInfo](https://reactnative.dev/docs/accessibilityinfo) · [React Native DevTools](https://reactnative.dev/docs/react-native-devtools) · [PerformanceEventTiming](https://reactnative.dev/docs/global-PerformanceEventTiming) · [Text](https://reactnative.dev/docs/text) · [KeyboardAvoidingView](https://reactnative.dev/docs/keyboardavoidingview) · [useWindowDimensions](https://reactnative.dev/docs/usewindowdimensions) · [useColorScheme](https://reactnative.dev/docs/usecolorscheme) · [PerformanceObserver](https://reactnative.dev/docs/global-PerformanceObserver) (summary) · [0.83 notes](https://reactnative.dev/blog/2025/12/10/react-native-0.83) (summary) · [0.86 notes](https://reactnative.dev/blog/2026/06/11/react-native-0.86) (summary) · [react-native-web accessibility](https://necolas.github.io/react-native-web/docs/accessibility/) · [useOptimistic](https://react.dev/reference/react/useOptimistic) · [Expo versions](https://docs.expo.dev/versions/latest/) · [Expo keyboard handling](https://docs.expo.dev/guides/keyboard-handling/) · [Expo safe areas](https://docs.expo.dev/develop/user-interface/safe-areas/) · [Expo system bars](https://docs.expo.dev/develop/user-interface/system-bars/) · [expo-location, SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/location/) · [Expo debugging tools](https://docs.expo.dev/debugging/tools/) · [Expo development mode](https://docs.expo.dev/workflow/development-mode/) · [SDK 58 changelog](https://expo.dev/changelog/sdk-58) · [Expo app config](https://docs.expo.dev/versions/latest/config/app/) (summary) · [Reanimated accessibility](https://docs.swmansion.com/react-native-reanimated/docs/guides/accessibility/) · [Reanimated 120 fps commit](https://github.com/software-mansion/react-native-reanimated/commit/1036d81f825c6553bc4a69bc82398b28b4b3a146) (summary) · [Flashlight](https://docs.flashlight.dev/)

Usability and research: NN/g on [response times](https://www.nngroup.com/articles/response-times-3-important-limits/), [the ten heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/), [heuristic evaluation](https://www.nngroup.com/articles/how-to-conduct-a-heuristic-evaluation/), [progress indicators](https://www.nngroup.com/articles/progress-indicators/), [skeleton screens](https://www.nngroup.com/articles/skeleton-screens/), [touch targets](https://www.nngroup.com/articles/touch-target-size/), [empty states](https://www.nngroup.com/articles/empty-state-interface-design/), [error messages](https://www.nngroup.com/articles/error-message-guidelines/), [animation duration](https://www.nngroup.com/articles/animation-duration/) · [Hoober 2013](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php) · [Hoober 2017](https://www.uxmatters.com/mt/archives/2017/03/design-for-fingers-touch-and-people-part-1.php) · [Deber and others 2015](https://www.tactuallabs.com/papers/howMuchFasterIsFastEnoughCHI15.pdf) · [Shneiderman's golden rules](https://www.cs.umd.edu/users/ben/goldenrules.html) · [ISO 9241-110:2020](https://www.iso.org/standard/75258.html) (not readable; summary) · [APCA in a nutshell](https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell) · [axe target-size](https://dequeuniversity.com/rules/axe/4.10/target-size)
