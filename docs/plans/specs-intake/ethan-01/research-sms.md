# Sending sign-up codes by text: what can work today

Research read on 2026-11-14 from the providers' own pages unless marked. Nothing was signed up for or tested. The recommendations are the researcher's, made on that date for this one event. Prices and rules change; each source and its date is listed at the end.

## The answer first

**Use a prepaid text key from Textbelt for the event, and in the same half hour file the identity check at Twilio so it is ready as the better home.** (Researcher's recommendation.)

Why not Twilio alone, the usual answer: Twilio's own pages now say an account can text only phones it has verified by hand, five at most, until Twilio approves an identity profile (photo ID and a selfie). Twilio says approval comes "within two days". That may not arrive during the event. Textbelt's pages describe no approval step: you pay by card, get a key, and it sends.

| | 50 codes | 500 codes | From sign-up to the first real code |
|---|---|---|---|
| Textbelt (first choice) | about $3 | about $25 to $30 | minutes, by its documents |
| Twilio Verify (second) | $2.92 | $29.15 | minutes to 5 hand-verified phones; any US phone only after approval, up to two days |

Textbelt's figures come from third-party pages (5 to 6 cents a text; "$3 for 50"). Its own purchase page shows prices only after you pick a region, which my reader could not do. Twilio's are from its pricing page: $0.05 per successful verification plus $0.0083 per text.

**What the account holder does**

1. Open `https://textbelt.com/purchase/`, choose "US/Canada", and read the price it shows. Buy the smallest pack with a card (payment goes through Stripe; no account is made).
2. Click "generate a new API key". The page shows "Your new API key. Save it!" Copy it at once.
3. Give the developer that **API key**, privately, not in a chat or in the code.
4. The developer sends one code to your phone. If it arrives within a minute on phones from each big carrier in the room (AT&T, T-Mobile, Verizon), buy the next pack. Keep the total under $30.
5. The spending cap is the pack itself: when the texts run out, it stops. There is nothing to switch on. Do not ask for auto-refill (it exists only on request).
6. Now start Twilio, because its wait is the long one. Sign up for the free trial at `https://www.twilio.com` (no card). In the console go to Account, Trust Hub, Customer Profile, choose Individual, upload a photo ID, take the selfie, submit. Upgrade when it asks: an address, a card and a starting balance (reported as $20). Leave auto-recharge **disabled**.

If Twilio is used, hand the developer three things from its console: the **Account SID**, an **API key** (its SID and its secret) or the **Auth Token**, and the **Verify Service SID** from Verify, Services. Switch on **Fraud Guard** (Verify, Services, the service, SMS tab) and set **Verify Geo Permissions** to the United States only.

Either service is called from the team's own server, so it works the same in the ready-made host app and in the web build. No native code is needed.

## The second choice, and when to fall back

**Twilio Verify.** It is the better home once approved: Twilio sends from its own approved senders ("rather than registering for A2P 10DLC"), has a fraud filter, and its free trial lets the developer build straight away against five verified phones with 40 free verifications. Switch to it when the profile is approved, or if Textbelt's texts fail to arrive on any one carrier.

**Third, if both fail: Google's Firebase phone sign-in.** No approval step, 1 cent a text to US numbers (50 codes $0.50, 500 codes $5). It needs a Google account and a card (the "Blaze" plan), and the US must be allowed under "SMS region policy", which for new projects "allows no regions". The catch is in the app: Google requires a browser check (reCAPTCHA) on a real web address, and "localhost is not allowed". That is natural in the web build and awkward in the host app, where the code box would have to be a web page shown inside the app.

## What not to try today, and why

- **Texting from your own rented number.** US carriers require registration first. An ordinary number needs "A2P 10DLC": a brand (approved in minutes) and a campaign ("up to 5 business days" by Twilio's figure); trial accounts cannot register, and unregistered texts draw extra carrier fees and filtering. A toll-free number "can't send SMS messages to the United States" until verified, which Twilio puts at 3 to 5 business days and which since early 2026 needs a business registration number. A short code takes 4 to 10 weeks. No sender type works without one of these.
- **Plivo Verify:** a $1,000 monthly minimum. **Amazon's text service:** new accounts are in a sandbox (10 verified numbers, $1 a month) and need a registered US number and a support request. **Clerk:** 20 texts a month in development; production needs the $25 plan.
- **Ways around a text** (next table): none both proves a phone number and can be set up today.

| Way | Works in a day | Cost | Without native code |
|---|---|---|---|
| Code by voice call (Twilio Verify) | Only after the same Twilio approval | $0.05 plus the call | Yes |
| Missed call or "flash call" | No | about 3 cents plus the call (Telnyx) | No: the app must read the caller's number (from memory, docs not readable) |
| Code through WhatsApp | No: needs your own WhatsApp business sender | $0.05 plus about a cent or less (Twilio's page gives two figures) | Yes |
| Code through Telegram | Maybe; reaches only people who have Telegram | $0.01 | Yes |
| Carrier check with no text ("silent network auth") | No: "2-4 week approval" | $0.05 plus a carrier fee | Not confirmed |
| Google's carrier check (Firebase Phone Number Verification) | No | not stated | No: Android library |
| Sign in with Apple | Yes, iPhone only | free | Yes, for testing; it gives a name and email, never a phone number |
| Google sign-in | No | free | No: "can't be used in Expo Go" |

## The options side by side

| Option | Works on day one | Cost per code | Set-up time | What could go wrong |
|---|---|---|---|---|
| Textbelt prepaid key | Yes by its documents; untested | 5 to 6 cents (third party) | minutes | Price and delivery unconfirmed; first text gains "Reply STOP to unsubscribe"; no internet-phone numbers; a small firm |
| Twilio Verify | Only to 5 verified numbers until approved | 5.8 cents | 30 minutes, then up to two days | Approval late or refused |
| Firebase phone sign-in | Yes | 1 cent | 30 minutes, plus app work | Needs a web page on a real address |
| Vonage Verify | Trial: verified test numbers only. Paid: not confirmed | not confirmed | not confirmed | US sender rules unclear |
| Telnyx Verify | Not confirmed | 3 cents plus the text | not confirmed | May need your own registered number |
| Own number, registered | No | about 1 cent plus fees | 5 business days or more | Rejection restarts the wait |

## What a bill can do, and the cap

Anyone who finds the "send me a code" button can script it for thousands of numbers, often costly foreign ones they profit from. Each text is billed whether or not a person is there.

- **Textbelt:** the prepaid pack is a hard stop.
- **Twilio:** the balance is prepaid; with auto-recharge off the account is suspended at $0 (it can dip slightly below). Add Fraud Guard, US-only Geo Permissions, a usage trigger for an alert, and rate limits.
- **Firebase:** US-only region policy; Google stops at 3,000 texts a day and 500 an hour per address, so the worst day is about $30.
- **In the team's own server, whichever is used:** US numbers only, one code per number per minute, five per number per day, and a ceiling for the whole event.

**A prudent cap for $80** (researcher's suggestion): put no more than $30 into any one provider, never with automatic top-up, and stop the server at 200 codes a day. That is about ten times what a few dozen phones need and leaves $50 untouched.

## Phone numbers of people as young as 14

This is not legal advice.

- **Apple:** "If your app supports account creation, you must also offer account deletion within the app." A privacy policy must be linked in the app, and the app should collect only what its task needs.
- **Google Play:** an in-app way and a web link to delete the account and its data. Data may be kept "for legitimate reasons such as security, fraud prevention or regulatory compliance" if users are told.
- **US children's law (COPPA):** covers under 13 and "does not apply to teenagers". A phone number counts as personal information. An app that learns a user is under 13 is covered, so ask the age and turn away under-13s.
- **California (CCPA):** applies only above size thresholds a one-day project will not meet. Its rule is the good practice anyway: delete on request within 45 days, and never sell the data of someone under 16 without their opt-in.
- **In practice:** use the number only to prove it, show it to no one, delete it with the account. The provider keeps its own records (Textbelt says 60 days).

## What I could not confirm

1. Textbelt's exact prices, whether its texts reach every US carrier, and whether new keys get any unpublished check. A $3 test settles all three.
2. How long Twilio's profile approval really takes. Its figure is two days; third parties report hours to weeks. Also whether the profile can be filed before paying, and the $20 starting balance (Twilio's help pages refused my reader).
3. Whether Twilio's Fraud Guard is on by default.
4. Vonage, Telnyx and Sinch: whether a paid account can text any US number on day one. Vonage's and Sinch's pages refused my reader.
5. The dollar amounts of carrier registration fees (third parties say about $4.50 for a brand and $2 a month).
6. Firebase's 1 cent came from a search excerpt of Google's pricing page, which was too long for my reader.
7. Other states' laws on minors' data, the consent rules for texting, and each provider's own terms about minors. Apple's page showed no date.

## Sources (read 2026-11-14)

Twilio: `twilio.com/en-us/verify/pricing` ("current as of October 2026"); `twilio.com/docs/usage/trials` (2026-11-13); `twilio.com/docs/usage/trials/try-out-verify` (2026-09-25); `twilio.com/docs/trust-hub/profiles` (2026-09-25); `twilio.com/docs/trust-hub/trusthub-rest-api/console-create-a-primary-customer-profile` (2026-07-06); `twilio.com/docs/api/errors/21608` (2026-08-17); `twilio.com/docs/messaging/compliance/a2p-10dlc` and `.../direct-sole-proprietor-registration-overview` (2026-10-30); `.../a2p-10dlc/quickstart` (2026-10-27); `twilio.com/docs/messaging/compliance/toll-free/console-onboarding` (2026-09-25); `twilio.com/docs/verify/preventing-toll-fraud` (2025-09-25) and `.../sms-fraud-guard` (2026-10-08); `twilio.com/docs/verify/api/service-rate-limits` (2026-07-20); `twilio.com/docs/verify/whatsapp` (2026-03-09); `twilio.com/docs/verify/sna` (2026-09-22). From search excerpts only: Twilio support articles 223183248 (zero balance), 223134647 and `twilio.com/en-us/guidelines/us/short-code` (short codes), 5377174717595 (toll-free timing), 38266268244507 (toll-free business registration number).

Textbelt: `textbelt.com`, `textbelt.com/purchase/`, `textbelt.com/otp-sms-verification-api/`, `docs.textbelt.com/llms-full.txt`, `docs.textbelt.com/compliance` (undated). Prices: third-party pages `sourceforge.net/software/product/Textbelt/` and `unlimitedmessaging.app/articles/cheap-sms-api`.

Google: `firebase.google.com/docs/auth/limits`, `firebase.google.com/docs/auth/web/phone-auth`, `firebase.google.com/docs/phone-number-verification`, `developers.google.com/identity/sms-retriever/overview` (undated); `cloud.google.com/identity-platform/pricing` (search excerpt); `support.google.com/googleplay/android-developer/answer/13327111`.

Others: `telnyx.com/pricing/verify-api`; `docs.plivo.com/docs/programmable-api/verify/availability`; `clerk.com/pricing.md` and `clerk.com/docs/guides/development/testing/test-emails-and-phones` (search excerpt); `docs.aws.amazon.com/sms-voice/latest/userguide/sandbox.html`; `core.telegram.org/gateway`; `docs.expo.dev/versions/latest/sdk/apple-authentication/` (v58); `docs.expo.dev/guides/google-authentication/` and `docs.expo.dev/guides/using-firebase/` (2026-11-02); `developer.apple.com/app-store/review/guidelines/`; `ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions` (rule amended 2025-04-22); `oag.ca.gov/privacy/ccpa` (updated 2026-08-28). Vonage and Sinch support pages: search excerpts only.
