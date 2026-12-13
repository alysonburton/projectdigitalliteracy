import { useEffect, useRef, useState } from "react";
import { detect, layoutWords } from "../redaction/detect.js";
import { SAMPLE_SCREENSHOTS } from "../redaction/fixtures.js";
import { pad, redactPixels } from "../redaction/redact.js";
import { createFakeReceiver, createSendGate } from "../redaction/sendGate.js";

// The privacy step before a screenshot goes to the AI help bot. This page is a
// prototype that only uses made-up screenshots and a pretend helper that lives
// in the page. Nothing here is saved, and nothing leaves the computer.

const FONT_SIZE = 18;
const MARGIN = 16;
const LINE = 28;
const KIND_LABEL = { name: "Name", phone: "Phone number", code: "Sign-in code", email: "Email address", added: "Something you covered" };

// Draws a practice screenshot the way a phone would show a text.
function drawScreenshot(canvas, shot) {
  const ctx = canvas.getContext("2d");
  ctx.font = `${FONT_SIZE}px ui-monospace, Menlo, Consolas, monospace`;
  const charWidth = ctx.measureText("M").width;
  const longest = Math.max(...shot.lines.map((l) => l.text.length));
  canvas.width = Math.ceil(MARGIN * 2 + longest * charWidth);
  canvas.height = MARGIN * 2 + shot.lines.length * LINE;
  ctx.fillStyle = "#f4f1ea";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.font = `${FONT_SIZE}px ui-monospace, Menlo, Consolas, monospace`;
  ctx.textBaseline = "top";
  shot.lines.forEach((line, i) => {
    ctx.fillStyle = "#1d1d1d";
    if (line.unreadable) ctx.filter = "blur(3px)";
    ctx.fillText(line.text, MARGIN, MARGIN + i * LINE + 4);
    ctx.filter = "none";
  });
  return layoutWords(shot.lines, { left: MARGIN, top: MARGIN, charWidth, lineHeight: LINE });
}

// Wipes the preview and shrinks it to nothing, so no old pixels linger.
function clearPreview(canvas) {
  if (!canvas) return;
  canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
  canvas.width = 0;
  canvas.height = 0;
}

const toBytes = (canvas) =>
  new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? blob.arrayBuffer().then((b) => resolve(new Uint8Array(b))) : reject(new Error("export"))), "image/png"),
  );

export default function RedactionPreview() {
  const [shotId, setShotId] = useState(SAMPLE_SCREENSHOTS[0].id);
  const [covers, setCovers] = useState([]);
  const [outcome, setOutcome] = useState(null); // null, "failed", "canceled", "sent", "send-error"
  const [received, setReceived] = useState({ count: 0, matches: false });
  const original = useRef(null);
  const preview = useRef(null);
  const words = useRef([]);
  const pixels = useRef(null);
  const gate = useRef(null);
  const helper = useRef(createFakeReceiver());

  // A new screenshot: draw it, read it, suggest covers.
  useEffect(() => {
    const shot = SAMPLE_SCREENSHOTS.find((s) => s.id === shotId);
    clearPreview(preview.current); // don't leave the last screenshot's covered copy on screen
    words.current = drawScreenshot(original.current, shot);
    const ctx = original.current.getContext("2d");
    pixels.current = ctx.getImageData(0, 0, original.current.width, original.current.height);
    gate.current = createSendGate(helper.current);
    setOutcome(null);
    const found = detect(words.current);
    if (!found.ok) {
      gate.current.fail(found.reason);
      setCovers([]);
      setOutcome("failed");
      return undefined;
    }
    setCovers(found.regions.map((r, i) => ({ ...r, id: `auto-${i}`, on: true })));
    // Let go of the pixels when leaving the page or switching screenshots.
    return () => {
      pixels.current = null;
      words.current = [];
    };
  }, [shotId]);

  // Redraw the covered copy whenever the covers change.
  useEffect(() => {
    const img = pixels.current;
    if (!img || outcome === "failed" || outcome === "canceled") return;
    const regions = covers.filter((c) => c.on).map((c) => pad(c, 2, img.width, img.height));
    const out = redactPixels(img, regions);
    preview.current.width = img.width;
    preview.current.height = img.height;
    preview.current.getContext("2d").putImageData(new ImageData(out.data, img.width, img.height), 0, 0);
  }, [covers, outcome]);

  const changeCovers = (next) => {
    gate.current?.edit(); // any change means the learner has to look again
    setOutcome(null);
    setCovers(next);
  };

  const toggle = (id) => changeCovers(covers.map((c) => (c.id === id ? { ...c, on: !c.on } : c)));

  // Clicking a word on the preview covers it (or uncovers something you added).
  const clickPreview = (event) => {
    if (outcome === "failed" || outcome === "canceled") return;
    const rect = preview.current.getBoundingClientRect();
    const x = ((event.clientX - rect.left) * preview.current.width) / rect.width;
    const y = ((event.clientY - rect.top) * preview.current.height) / rect.height;
    const word = words.current.find((w) => x >= w.x && x <= w.x + w.w && y >= w.y && y <= w.y + w.h);
    if (!word) return;
    const id = `added-${word.line}-${word.x}`;
    const existing = covers.find((c) => c.id === id);
    if (existing) changeCovers(covers.filter((c) => c.id !== id));
    else changeCovers([...covers, { kind: "added", id, on: true, text: word.text, x: word.x, y: word.y, w: word.w, h: word.h }]);
  };

  const send = async () => {
    try {
      const bytes = await toBytes(preview.current); // a brand-new PNG made from the covered pixels
      gate.current.approve(bytes);
      const result = gate.current.send(bytes);
      setReceived({ count: helper.current.count, matches: helper.current.matches(bytes) });
      setOutcome(result.sent ? "sent" : "send-error");
    } catch {
      gate.current.fail("export");
      setOutcome("send-error");
    }
  };

  const cancel = () => {
    gate.current.cancel();
    clearPreview(preview.current);
    clearPreview(original.current);
    pixels.current = null;
    setOutcome("canceled");
  };

  const locked = outcome === "failed" || outcome === "canceled" || outcome === "sent";

  return (
    <div className="page page-wide">
      <h1 className="display">Before a screenshot leaves your device</h1>
      <p className="lede">
        When a text worries you, a screenshot can help the AI help bot see what you see. First, PDL covers your personal
        details right here on your device. You check the result, and only the covered copy can be sent.
      </p>
      <p className="redact-note">Prototype: these are made-up screenshots, and the helper below is pretend. Nothing is saved or sent anywhere.</p>

      <label className="redact-pick">
        Practice screenshot{" "}
        <select value={shotId} onChange={(e) => setShotId(e.target.value)}>
          {SAMPLE_SCREENSHOTS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </label>

      <div className="redact-grid">
        <figure>
          <figcaption>Your screenshot (stays on your device)</figcaption>
          <canvas ref={original} className="redact-canvas" aria-label="The original practice screenshot" hidden={outcome === "canceled"} />
        </figure>
        <figure>
          <figcaption>What would be sent</figcaption>
          <canvas
            ref={preview}
            className="redact-canvas redact-preview"
            onClick={clickPreview}
            aria-label="The covered copy. Click a word to cover or uncover it."
            hidden={outcome === "failed" || outcome === "canceled"}
          />
          {outcome === "failed" && (
            <p className="redact-stop" role="status">
              I couldn't read part of this screenshot clearly, so I won't guess what to cover and nothing will be sent. You
              can type what the message says instead.
            </p>
          )}
          {outcome === "canceled" && (
            <p className="redact-stop" role="status">
              Canceled. Nothing was sent, and the screenshot is gone from this page.
            </p>
          )}
        </figure>
      </div>

      {covers.length > 0 && !locked && (
        <fieldset className="redact-covers">
          <legend>What's covered (click a word in the preview to cover more)</legend>
          {covers.map((c) => (
            <label key={c.id}>
              <input type="checkbox" checked={c.on} onChange={() => toggle(c.id)} /> {KIND_LABEL[c.kind]}
            </label>
          ))}
        </fieldset>
      )}

      {!locked && (
        <div className="redact-actions">
          <button type="button" className="choice" onClick={send}>
            Looks right, send the covered copy
          </button>
          <button type="button" className="choice" onClick={cancel}>
            Cancel
          </button>
        </div>
      )}

      {outcome === "send-error" && <p role="status">That didn't go through, so nothing was sent. Check the preview and try again.</p>}

      <section className="redact-helper" aria-live="polite">
        <h2>Pretend helper</h2>
        <p>
          Images received: <strong>{received.count}</strong>
          {received.count > 0 && (
            <>
              {" "}
              · Matches the copy you checked: <strong>{received.matches ? "yes" : "no"}</strong>
            </>
          )}
        </p>
        <p className="redact-note">It keeps only a count and a fingerprint, never the picture or its words.</p>
      </section>
    </div>
  );
}
