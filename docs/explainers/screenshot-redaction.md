# Explainer: the screenshot privacy step

**What it is:** when a text worries someone, a screenshot is the easiest way to show the AI help bot what they're looking at. But a screenshot can also show things the help bot doesn't need, like the person's name, a sign-in code or a missed call from a family member. This step covers those details on the person's own device first. They check the covered copy, and only that copy can be sent.

**Where it lives:** the page is `#/redact` (`src/frontend/src/components/RedactionPreview.jsx`). The logic is in three small files in `src/frontend/src/redaction/`:

1. **`detect.js`** suggests what to cover. It looks for a name after a greeting ("Hi Maria Lopez,"), an email address, a phone number and a one-time code. It leaves the scam clues readable on purpose: who the message claims to be from, what it asks for, and the link. Those are what the help bot needs to see.
2. **`redact.js`** does the covering. It works on the actual pixels and returns a brand-new copy with the covered pixels replaced by solid color. The original pixels are never changed, and nothing is just drawn on top where it could be peeled off.
3. **`sendGate.js`** decides what's allowed to leave. Only the exact image the person approved can go. If they change a cover after approving, they have to approve again. Canceling, or a screenshot that couldn't be read, sends nothing.

**What it deliberately doesn't do (yet):** this is a prototype. It only uses two made-up practice screenshots (`fixtures.js`), and the "helper" it sends to is pretend and lives in the page. It keeps only a count and a fingerprint, never the picture. Real screenshots need text recognition, which isn't built, and nothing goes to a real server until I can show the whole route keeps no screenshots.

**When it can't read something,** it stops instead of guessing. A wrong "all clear" is worse than no answer, so it tells the person nothing was sent and suggests typing the message instead.

**Nothing is saved:** no browser storage, no logs, no server. Canceling wipes both images off the page.

**Tests:** `npm test` from `src/frontend` runs 19 tests in `tests/e2e/redaction.test.mjs` with Node's built-in test runner (`npm run test:coverage` adds a coverage report, Node 22 or newer). They check the solid fill, the untouched pixels outside each cover, the untouched original, bad cover boxes, what the detector finds and leaves alone, the stop on an unreadable screenshot, and every send case (approved, not approved, changed after approving, different image, canceled, failed). CI runs them on every pull request.

**If the instructor asks** "how do you know the private details are really gone?": the covered copy is made from new pixels, not a box on top of the old ones, and a test checks every pixel inside each cover is solid and every pixel outside is unchanged. The pretend helper confirms it received the exact copy the person checked.
