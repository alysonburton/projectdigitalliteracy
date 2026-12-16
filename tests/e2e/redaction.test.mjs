// Tests for the screenshot privacy step. Run from src/frontend with: npm test
// Everything here uses made-up screenshots. Nothing is sent anywhere real.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { detect, layoutWords } from "../../src/frontend/src/redaction/detect.js";
import { SAMPLE_SCREENSHOTS } from "../../src/frontend/src/redaction/fixtures.js";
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
