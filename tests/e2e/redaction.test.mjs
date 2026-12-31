// Tests for the screenshot privacy step. Run from src/frontend with: npm test
// Everything here uses made-up screenshots. Nothing is sent anywhere real.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { detect, detectInPicture, findPersonalDetails, layoutWords } from "../../src/frontend/src/redaction/detect.js";
import { SAMPLE_SCREENSHOTS } from "../../src/frontend/src/redaction/fixtures.js";
import { boostContrast, combineReadings, findUnread, flipColors, isPhoto, toWords } from "../../src/frontend/src/redaction/readPicture.js";
import { COVER, checkRegion, pad, redactPixels } from "../../src/frontend/src/redaction/redact.js";
import { createFakeReceiver, createSendGate, fingerprint } from "../../src/frontend/src/redaction/sendGate.js";

const LAYOUT = { left: 16, top: 16, charWidth: 10, lineHeight: 24 };

// A small image where every pixel has its own color, so any change shows up.
function testImage(width, height) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) data.set([i % 251, (i * 7) % 251, (i * 13) % 251, 255], i * 4);
  return { width, height, data };
}
const pixel = (img, x, y) => Array.from(img.data.slice((y * img.width + x) * 4, (y * img.width + x) * 4 + 4));
const sample = (id) => SAMPLE_SCREENSHOTS.find((s) => s.id === id);

describe("redactPixels (white-box)", () => {
  it("fills every pixel inside a region with the solid cover color", () => {
    const out = redactPixels(testImage(20, 10), [{ x: 2, y: 3, w: 4, h: 2 }]);
    for (let y = 3; y < 5; y++) for (let x = 2; x < 6; x++) assert.deepEqual(pixel(out, x, y), [...COVER]);
  });

  it("leaves every pixel outside the regions exactly as it was", () => {
    const img = testImage(20, 10);
    const out = redactPixels(img, [{ x: 2, y: 3, w: 4, h: 2 }]);
    for (let y = 0; y < 10; y++)
      for (let x = 0; x < 20; x++) {
        const inside = x >= 2 && x < 6 && y >= 3 && y < 5;
        if (!inside) assert.deepEqual(pixel(out, x, y), pixel(img, x, y));
      }
  });

  it("never changes the original image", () => {
    const img = testImage(8, 8);
    const before = new Uint8ClampedArray(img.data);
    const out = redactPixels(img, [{ x: 0, y: 0, w: 8, h: 8 }]);
    assert.deepEqual(img.data, before);
    assert.notEqual(out.data, img.data);
  });

  it("rejects a region that doesn't fit inside the image", () => {
    const img = testImage(10, 10);
    for (const bad of [{ x: 8, y: 0, w: 5, h: 2 }, { x: -1, y: 0, w: 2, h: 2 }, { x: 0, y: 0, w: 0, h: 2 }, { x: 1.5, y: 0, w: 2, h: 2 }, null]) {
      assert.throws(() => redactPixels(img, [bad]), RangeError);
    }
    assert.doesNotThrow(() => checkRegion({ x: 0, y: 0, w: 10, h: 10 }, 10, 10));
  });

  it("rejects pixel data that doesn't match the size", () => {
    assert.throws(() => redactPixels({ width: 4, height: 4, data: new Uint8ClampedArray(10) }, []), TypeError);
  });

  it("pads a box without going past the edges", () => {
    assert.deepEqual(pad({ x: 1, y: 1, w: 5, h: 5 }, 3, 8, 8), { x: 0, y: 0, w: 8, h: 8 });
    assert.deepEqual(pad({ x: 4, y: 4, w: 2, h: 2 }, 1, 20, 20), { x: 3, y: 3, w: 4, h: 4 });
  });
});

describe("detect (black-box, on the made-up package text)", () => {
  const words = layoutWords(sample("parcel").lines, LAYOUT);
  const result = detect(words);
  const covered = result.regions?.map((r) => r.text) ?? [];

  it("finds the name, phone number, sign-in code and email", () => {
    assert.equal(result.ok, true);
    assert.deepEqual(new Set(result.regions.map((r) => r.kind)), new Set(["name", "phone", "code", "email"]));
    assert.ok(covered.includes("Maria Lopez,"));
    assert.ok(covered.includes("(555) 010-4477"));
    assert.ok(covered.includes("482913."));
    assert.ok(covered.includes("maria.lopez@example.com"));
  });

  it("keeps the scam clues readable: the sender, the request and the link", () => {
    const all = covered.join(" ");
    for (const clue of ["ParcelPoint", "fee", "https://parcelpoint.example.invalid/hold"]) assert.ok(!all.includes(clue), clue);
  });

  it("puts every suggested cover inside the screenshot it came from", () => {
    const width = 16 + 48 * 10 + 16;
    const height = 16 + sample("parcel").lines.length * 24 + 16;
    for (const r of result.regions) assert.doesNotThrow(() => checkRegion(pad(r, 2, width, height), width, height));
  });

  it("stops instead of guessing when part of the screenshot can't be read", () => {
    assert.deepEqual(detect(layoutWords(sample("blurry").lines, LAYOUT)), { ok: false, reason: "unreadable" });
  });

  it("stops when there is no text at all", () => {
    assert.deepEqual(detect([]), { ok: false, reason: "no-text" });
  });
});

describe("send gate with a fake helper (integration)", () => {
  const reviewed = Uint8Array.from([137, 80, 78, 71, 1, 2, 3, 4]);

  it("sends the exact reviewed image once, and the helper can confirm it", () => {
    const helper = createFakeReceiver();
    const gate = createSendGate(helper);
    gate.approve(reviewed);
    assert.deepEqual(gate.send(reviewed), { sent: true });
    assert.equal(helper.count, 1);
    assert.equal(helper.matches(reviewed), true);
    assert.deepEqual(gate.send(reviewed), { sent: false, reason: "sent" }); // no second copy
    assert.equal(helper.count, 1);
  });

  it("sends nothing before the learner approves", () => {
    const helper = createFakeReceiver();
    assert.deepEqual(createSendGate(helper).send(reviewed), { sent: false, reason: "not-approved" });
    assert.equal(helper.count, 0);
  });

  it("throws out the approval when a cover is changed after approving", () => {
    const helper = createFakeReceiver();
    const gate = createSendGate(helper);
    gate.approve(reviewed);
    gate.edit();
    assert.deepEqual(gate.send(reviewed), { sent: false, reason: "not-approved" });
    assert.equal(helper.count, 0);
  });

  it("refuses a different image from the one that was approved", () => {
    const helper = createFakeReceiver();
    const gate = createSendGate(helper);
    gate.approve(reviewed);
    assert.deepEqual(gate.send(Uint8Array.from([137, 80, 78, 71, 9, 9, 9, 9])), { sent: false, reason: "changed-since-review" });
    assert.equal(helper.count, 0);
  });

  it("sends nothing after cancel, even if approved first", () => {
    const helper = createFakeReceiver();
    const gate = createSendGate(helper);
    gate.approve(reviewed);
    gate.cancel();
    assert.equal(gate.approve(reviewed), false);
    assert.deepEqual(gate.send(reviewed), { sent: false, reason: "canceled" });
    assert.equal(helper.count, 0);
  });

  it("sends nothing when the screenshot couldn't be read", () => {
    const helper = createFakeReceiver();
    const gate = createSendGate(helper);
    gate.fail("unreadable");
    gate.edit();
    assert.equal(gate.approve(reviewed), false);
    assert.deepEqual(gate.send(reviewed), { sent: false, reason: "failed" });
    assert.equal(helper.count, 0);
  });

  it("the helper keeps a fingerprint, not the image", () => {
    const helper = createFakeReceiver();
    helper.receive(reviewed);
    assert.deepEqual(Object.keys(helper), ["receive", "count", "matches"]);
    assert.equal(fingerprint(reviewed).length, 8);
  });
});

describe("end to end on the made-up package text", () => {
  it("covers the personal details in the actual pixels and sends only that copy", () => {
    const shot = sample("parcel");
    const width = 16 + 48 * 10 + 16;
    const height = 16 + shot.lines.length * 24 + 16;
    const original = testImage(width, height);
    const before = new Uint8ClampedArray(original.data);
    const found = detect(layoutWords(shot.lines, LAYOUT));
    const covers = found.regions.map((r) => pad(r, 2, width, height));
    const redacted = redactPixels(original, covers);

    for (const c of covers) assert.deepEqual(pixel(redacted, c.x + 1, c.y + 1), [...COVER]);
    assert.deepEqual(original.data, before);

    const bytes = new Uint8Array(redacted.data.buffer);
    const helper = createFakeReceiver();
    const gate = createSendGate(helper);
    gate.approve(bytes);
    assert.equal(gate.send(bytes).sent, true);
    assert.equal(helper.matches(bytes), true);
    assert.equal(helper.matches(new Uint8Array(original.data.buffer)), false);
  });
});

// What a real picture adds: more kinds of details, and words the reader got wrong or missed.
describe("personal details in a real picture", () => {
  const coveredIn = (...lines) => findPersonalDetails(layoutWords(lines.map((text) => ({ text })), LAYOUT)).map((r) => `${r.kind}: ${r.text}`);

  for (const [line, expected] of [
    ["Dear Mrs. Lopez, you owe a fee", ["name: Lopez,"]],
    ["hi maria, your parcel is late", ["name: maria,"]],
    ["My name is Robert Hale and I need help", ["name: Robert Hale"]],
    ["Your card ending in 4821 was charged $940.00", ["number: 4821"]],
    ["Account number: 0048-2291-7736.", ["number: 0048-2291-7736."]],
    ["call 555-010-9999", ["phone: 555-010-9999"]],
    ["SSN 123-45-6789", ["number: 123-45-6789"]],
    ["730 118 is your Harbor Bank code.", ["code: 730 118"]],
    ["G-482913 is your verification code", ["code: G-482913"]],
    ["Ship to 48 Maple Grove Street, Dayton, OH 45402", ["address: 48 Maple Grove Street,", "address: Dayton, OH 45402"]],
    ["Date of birth: 04/12/1957", ["birthday: 04/12/1957"]],
    ["Call +44 20 7946 0958 today", ["phone: +44 20 7946 0958"]],
    ["maria.lopez©example.com", ["email: maria.lopez©example.com"]],
    ["https://pay.example.invalid/?to=maria@example.com", ["email: https://pay.example.invalid/?to=maria@example.com"]],
  ]) it(`covers: ${line}`, () => assert.deepEqual(coveredIn(line), expected));

  for (const line of ["Dear Customer, act now", "Hi Grandma, it's me. I need $800 before 5 PM", "Pay $1.99 at https://parcelpoint.example.invalid/hold", "Ref: today"])
    it(`leaves the clues in: ${line}`, () => assert.deepEqual(coveredIn(line), []));

  it("covers a name everywhere once it knows it", () => {
    assert.deepEqual(coveredIn("Hi Maria, pay now", "Thanks for confirming, Maria."), ["name: Maria,", "name: Maria."]);
  });

  it("covers both halves of a phone number that wraps, but not a stray digit above one", () => {
    assert.deepEqual(coveredIn("Call (555) 010-", "4477 today"), ["phone: (555) 010-", "phone: 4477"]);
    assert.deepEqual(coveredIn("5G 1", "(555) 010-2231"), ["phone: (555) 010-2231"]);
  });

  it("keeps the company part of a sender's address, and none of the learner's", () => {
    const from = { text: "<billing@help.example>", line: 0, x: 100, y: 10, w: 220, h: 20, at: 180 };
    const [region] = findPersonalDetails([from]);
    assert.deepEqual([region.x, region.w], [100, 80]);
    const to = { text: "to:", line: 0, x: 10, y: 10, w: 30, h: 20 };
    assert.equal(findPersonalDetails([to, from])[0].w, 220);
  });
});

describe("a picture the reader had trouble with", () => {
  const word = (text, x, unreadable = false, line = 0) => ({ text, line, x, y: 10, w: 40, h: 20, unreadable });

  const clear = [word("Pay", 0), word("the", 50), word("fee", 100), word("today", 150), word("at", 200), word("home", 250), word("now", 300)];
  const startsCovered = (words, unread) => detectInPicture(words, unread).regions.filter((r) => !r.optional).map((r) => r.text || r.kind);

  it("leaves icons, blurry words and blurry links alone, but keeps them one tap away", () => {
    const icon = { x: 0, y: 100, w: 50, h: 50 };
    const blurry = [word("q%7", 350, true), word("https://shop.example/s/2027", 400, true), word("12/31/2026", 450, true)];
    assert.deepEqual(startsCovered([...clear, ...blurry], [icon]), []);
    assert.deepEqual(detectInPicture([...clear, ...blurry], [icon]).regions.map((r) => r.kind), ["unclear", "unclear", "unclear", "unread"]);
  });

  it("still covers a photo, and blurry writing that could be personal", () => {
    const photo = { x: 0, y: 100, w: 50, h: 50, photo: true };
    assert.deepEqual(startsCovered([...clear, word("0l0-7781", 350, true), word("maria@exam", 400, true)], [photo]), ["maria@exam", "0l0-7781", "photo"]);
  });

  it("covers a last name that wraps onto the next line", () => {
    const reply = [word("My", 0), word("name", 50), word("is", 100), word("Carol", 150), word("Whitman.", 0, false, 1), word("My", 50, false, 1), word("Harbor", 100, false, 1)];
    assert.deepEqual(startsCovered(reply), ["Carol", "Whitman."]);
  });

  it("knows a photo from gray blur, an icon and a link", () => {
    const image = { width: 200, height: 200, data: new Uint8ClampedArray(200 * 200 * 4).fill(255) };
    const box = { x: 20, y: 20, w: 80, h: 80 };
    const paint = (color) => {
      for (let y = 20; y < 100; y++) for (let x = 20; x < 100; x++) image.data.set([...color(x, y), 255], (y * 200 + x) * 4);
    };
    paint((x, y) => [x * 2, 120, y * 2]);
    assert.equal(isPhoto(image, box), true);
    assert.equal(isPhoto(image, { ...box, w: 10 }), false);
    paint((x, y) => [x + y, x + y, x + y]);
    assert.equal(isPhoto(image, box), false);
    paint((x) => (x % 4 ? [38, 38, 40] : [59, 130, 246]));
    assert.equal(isPhoto(image, box), false);
  });

  it("stops when too much is unclear, or there's hardly any writing", () => {
    const mostly = [word("Pay", 0), word("the", 50), word("fee", 100), word("xx", 150, true), word("yy", 200, true)];
    assert.deepEqual(detectInPicture(mostly), { ok: false, reason: "unreadable" });
    assert.deepEqual(detectInPicture([word("Pay", 0)]), { ok: false, reason: "no-text" });
  });

  it("adds words only the second reading found, without repeating the rest", () => {
    const both = combineReadings([word("Pay", 0), word("~~", 50, true)], [word("Pay", 0), word("now", 50), word("Maria", 200)]);
    assert.deepEqual(both.map((w) => w.text), ["Pay", "now", "Maria"]);
  });

  it("keeps every word box inside the picture", () => {
    const row = { words: [{ text: "hi", confidence: 90, bbox: { x0: -2, y0: 1, x1: 30, y1: 12 } }, { text: " ", confidence: 9, bbox: { x0: 0, y0: 0, x1: 5, y1: 5 } }] };
    const words = toWords([{ paragraphs: [{ lines: [row] }] }], 20, 10);
    assert.deepEqual(words.map(({ x, y, w, h }) => ({ x, y, w, h })), [{ x: 0, y: 1, w: 20, h: 9 }]);
  });

  it("finds a busy spot with no words, and ignores plain color and a straight line", () => {
    const image = { width: 200, height: 200, data: new Uint8ClampedArray(200 * 200 * 4).fill(255) };
    const paint = (x, y, v) => image.data.set([v, v, v, 255], (y * 200 + x) * 4);
    for (let x = 0; x < 200; x++) for (let y = 20; y < 22; y++) paint(x, y, 0);
    assert.deepEqual(findUnread(image, []), []);
    for (let y = 100; y < 150; y++) for (let x = 60; x < 140; x++) paint(x, y, ((x >> 1) + (y >> 1)) % 2 ? 200 : 255);
    const [spot, ...more] = findUnread(image, []);
    assert.equal(more.length, 0);
    assert.ok(spot.x <= 64 && spot.y <= 104 && spot.x + spot.w >= 136 && spot.y + spot.h >= 144);
    assert.deepEqual(findUnread(image, [{ x: 60, y: 100, w: 80, h: 50 }]), []);
  });

  it("flips white writing on a colored bubble to black on white", () => {
    assert.deepEqual([...flipColors([255, 255, 255, 255, 52, 199, 89, 255])], [0, 0, 0, 255, 255, 255, 255, 255]);
  });
});

describe("pale writing", () => {
  const gray = (...values) => values.flatMap((v) => [v, v, v, 255]);

  it("turns pale gray on white, and white on a dark button, into dark on white", () => {
    assert.deepEqual([...boostContrast(gray(255, 255, 255, 200, 255))], gray(255, 255, 255, 0, 255));
    assert.deepEqual([...boostContrast(gray(100, 100, 100, 255, 100))], gray(255, 255, 255, 0, 255));
  });

  it("covers an unread spot that looked like a number up close, and leaves the others optional", () => {
    const words = ["Pay", "the", "fee"].map((text, i) => ({ text, line: 0, x: i * 50, y: 10, w: 40, h: 20 }));
    const spots = [{ x: 0, y: 50, w: 90, h: 20, personal: true }, { x: 0, y: 90, w: 90, h: 20 }];
    assert.deepEqual(detectInPicture(words, spots).regions.map((r) => r.optional), [false, true]);
  });
});
