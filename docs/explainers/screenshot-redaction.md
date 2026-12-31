# Explainer: covering a screenshot before Porter sees it

**What it is:** when a text worries someone, a screenshot is the easiest way to show Porter what they're looking at. But a screenshot can also show things he doesn't need, like the person's name, a sign-in code or their address. PDL's learners are exactly who scammers go after, so those details get covered on the person's own device first. They check the covered copy, and only that copy can be sent.

**Where it lives:** in Ask Porter, under "Add a screenshot" (pasting one into the message box works too). The screen is `src/frontend/src/components/ScreenshotReview.jsx`. The logic is in `src/frontend/src/redaction/`:

1. **`readPicture.js`** opens the picture and reads the words in it. The reader is Tesseract, a free text-recognition program that runs inside the browser. It reads every picture twice, once with the colors flipped, because it missed white writing on a blue bubble the first way. Small writing on a colored button gets one more try up close, and if any of it is still unclear, it counts as something it couldn't read.
2. **`detect.js`** suggests what to cover: names after a greeting, email addresses, phone numbers, sign-in codes, account and ID numbers, street addresses (with the city and ZIP code) and birthdays. It leaves the scam clues alone on purpose: who the message claims to be from, what it asks for, and the link. If an email shows who sent it, only the part before the @ gets covered, because the rest says where it really came from.
3. **`redact.js`** does the covering. It works on the actual pixels and returns a brand-new copy with the covered pixels replaced by solid color. Nothing is just drawn on top where it could be peeled off.
4. **`sendGate.js`** decides what's allowed out. Only the exact picture the person approved can go.

**How it goes:**
1. The person picks a picture. It's drawn onto a fresh canvas, which leaves behind hidden details like where a photo was taken.
2. The app reads it and suggests covers.
3. The person checks. Tapping a word covers it, tapping a cover takes it off, and "Cover another spot" adds a box anywhere. All of it works with a keyboard too.
4. "Use this covered copy" puts it in the message box. Nothing goes anywhere until they press Send.
5. The server checks that it's a real PNG, drops anything else in the file, and passes it to OpenAI with the question.

**What if it can't read something?** At first it covered all of it. Then I tried an ordinary restaurant promotion, and it hid the signal bars, the link and half the header when nothing in there was personal. Personal details mostly show up in emails and in the person's own replies, so now it covers what it recognizes, photos, and blurry writing that could be an email address or a long number. Everything else stays visible, and one tap covers it. Pale or small writing gets a second look up close with stronger contrast first, because a phone number in light gray slipped through without it. If too much is unclear, it stops, sends nothing and suggests typing the message instead.

**What it can miss:** a name with no greeting in front of it, like a contact's name at the top of the screen, blurry writing it can't make out, and a face in a small or very smooth photo. A cover on a photo can also leave some of it showing. That's why the person always checks, and why the screen names those things. The covers are suggestions, not a guarantee.

**Who sees what:** the original stays in the browser and is let go as soon as it's been read. PDL doesn't save either copy, on the server or in the browser. The covered copy goes to OpenAI, which may use it to improve its AI, so I only test with made-up screenshots. The reader's own files come from PDL too (see `vite.config.js`), because by default Tesseract downloads them from another company's server.

**The first version** is still at `#/redact`. It uses two made-up practice screenshots (`fixtures.js`) and a pretend helper that lives in the page, so it's a safe way to see the idea without Porter.

**Tests:** `npm test` from `src/frontend` runs the ones for reading, detecting, covering and sending, in `tests/e2e/redaction.test.mjs`. The server's side is under `test_chat_05` in `tests/backend/test_porter_api.py`: the covered copy gets through, hidden extras don't, and anything that isn't a good PNG is turned away. CI runs all of them on every pull request.

**If the instructor asks** "how do you know the private details are really gone?": the covered copy is made from new pixels, not a box on top of the old ones, and a test checks every pixel inside each cover is solid and every pixel outside is unchanged. What I can't promise is that the app finds every private detail by itself. That's the part the person checks.
