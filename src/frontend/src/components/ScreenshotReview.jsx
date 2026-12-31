import { useEffect, useRef, useState } from "react";
import { detectInPicture } from "../redaction/detect.js";
import { openPicture, readPicture } from "../redaction/readPicture.js";
import { pad, redactPixels } from "../redaction/redact.js";
import { createSendGate } from "../redaction/sendGate.js";

// The step between picking a screenshot and showing it to Porter. The picture is
// opened, read and covered right here in the browser. The learner checks it, and
// the only thing that comes out of this screen is the covered copy.

const KIND = {
  name: "Name", phone: "Phone number", code: "Sign-in code", email: "Email address", number: "Account or ID number",
  address: "Address", birthday: "Birthday", unclear: "Hard to read", photo: "Photo", unread: "Something I couldn’t read", word: "You covered",
};
const NO_WORDS = ["unclear", "unread", "photo"]; // a bad guess at the words would only confuse people
const COVER = [142, 92, 196, 255]; // purple, because a black cover disappears on a dark screenshot
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const inside = (a, b) => a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h;

const toBytes = (canvas) =>
  new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? blob.arrayBuffer().then((b) => resolve(new Uint8Array(b))) : reject(new Error("export"))), "image/png"),
  );
const toDataUrl = (bytes) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(new Blob([bytes], { type: "image/png" }));
  });

export default function ScreenshotReview({ file, onDone }) {
  const [step, setStep] = useState("reading"); // "reading", "checking" or "stopped"
  const [problem, setProblem] = useState("");
  const [items, setItems] = useState([]); // everything on the picture that can be covered with one tap
  const [covered, setCovered] = useState(new Set());
  const [spots, setSpots] = useState([]); // boxes the learner adds anywhere they like
  const [activeSpot, setActiveSpot] = useState(null);
  const [current, setCurrent] = useState(0); // which word the arrow keys are on
  const [finishing, setFinishing] = useState(false);
  const pixels = useRef(null);
  const preview = useRef(null);
  const stage = useRef(null);
  const heading = useRef(null);
  const addSpotButton = useRef(null);
  const spotCount = useRef(0);

  useEffect(() => {
    let left = false;
    heading.current?.focus();
    (async () => {
      let canvas;
      try {
        canvas = await openPicture(file);
      } catch (error) {
        if (!left) stop(error.message);
        return;
      }
      try {
        const { words, unread } = await readPicture(canvas);
        if (left) return;
        const found = detectInPicture(words, unread);
        if (!found.ok) {
          stop("I couldn’t read enough of that picture to know what to cover.");
          return;
        }
        const suggested = found.regions.map((region, i) => ({ ...region, id: `found-${i}` }));
        const others = words
          .filter((word) => !suggested.some((region) => inside(word, region)))
          .map((word, i) => ({ ...word, kind: "word", id: `word-${i}` }));
        pixels.current = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
        // Top to bottom, then left to right, so the arrow keys follow the page.
        setItems([...others, ...suggested].sort((a, b) => (Math.abs(a.y - b.y) > Math.min(a.h, b.h) / 2 ? a.y - b.y : a.x - b.x)));
        setCovered(new Set(suggested.filter((region) => !region.optional).map((region) => region.id)));
        setStep("checking");
      } catch {
        if (!left) stop("The part that reads pictures didn’t start.");
      } finally {
        canvas.width = 0; // let go of the original
      }
    })();
    function stop(message) {
      setProblem(message);
      setStep("stopped");
    }
    return () => {
      left = true;
      pixels.current = null;
    };
  }, [file]);

  // Redraw the covered copy whenever a cover changes.
  useEffect(() => {
    const image = pixels.current;
    if (step !== "checking" || !image) return;
    const boxes = [...items.filter((item) => covered.has(item.id)).map((item) => pad(item, 3, image.width, image.height)), ...spots];
    const { data } = redactPixels(image, boxes, COVER);
    preview.current.width = image.width;
    preview.current.height = image.height;
    preview.current.getContext("2d").putImageData(new ImageData(data, image.width, image.height), 0, 0);
  }, [step, items, covered, spots]);

  const toggle = (id) => {
    const next = new Set(covered);
    if (!next.delete(id)) next.add(id);
    setCovered(next);
  };

  function onWordKey(event) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = clamp(current + step, 0, items.length - 1);
    setCurrent(next);
    stage.current.querySelector(`[data-item="${next}"]`)?.focus();
  }

  // Everything below keeps an added box in whole pixels and inside the picture.
  const changeSpot = (change) => {
    const { width, height } = pixels.current;
    setSpots((all) => all.map((spot) => {
      if (spot.id !== activeSpot) return spot;
      const next = { ...spot, ...change(spot) };
      const w = Math.round(clamp(next.w, 16, width));
      const h = Math.round(clamp(next.h, 16, height));
      return { ...next, w, h, x: Math.round(clamp(next.x, 0, width - w)), y: Math.round(clamp(next.y, 0, height - h)) };
    }));
  };
  const resizeSpot = (dw, dh) => changeSpot((s) => ({ x: s.x - dw / 2, y: s.y - dh / 2, w: s.w + dw, h: s.h + dh }));

  function addSpot() {
    const { width, height } = pixels.current;
    const w = Math.min(width, Math.max(16, Math.round(width * 0.3)));
    const h = Math.min(height, Math.max(16, Math.round(width * 0.08)));
    const id = `spot-${spotCount.current++}`;
    setSpots([...spots, { id, w, h, x: Math.round((width - w) / 2), y: Math.round((height - h) / 2) }]);
    setActiveSpot(id);
    requestAnimationFrame(() => stage.current?.querySelector(".review-spot")?.focus());
  }

  function closeSpot(remove) {
    if (remove) setSpots(spots.filter((spot) => spot.id !== activeSpot));
    setActiveSpot(null);
    requestAnimationFrame(() => addSpotButton.current?.focus());
  }

  function onSpotKey(event) {
    const arrow = ARROWS[event.key];
    if (!arrow) return;
    event.preventDefault();
    const by = Math.max(4, Math.round(pixels.current.width / 60));
    if (event.shiftKey) changeSpot((s) => ({ w: s.w + arrow[0] * by, h: s.h + arrow[1] * by }));
    else changeSpot((s) => ({ x: s.x + arrow[0] * by, y: s.y + arrow[1] * by }));
  }

  function onStageClick(event) {
    if (!activeSpot) return;
    const box = stage.current.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * pixels.current.width;
    const y = ((event.clientY - box.top) / box.height) * pixels.current.height;
    changeSpot((s) => ({ x: x - s.w / 2, y: y - s.h / 2 }));
  }

  // Makes a new picture out of the covered pixels, and lets exactly that one through.
  async function finish() {
    setFinishing(true);
    try {
      const bytes = await toBytes(preview.current);
      let approved = null;
      const gate = createSendGate({ receive: (copy) => { approved = copy; } });
      gate.approve(bytes);
      if (!gate.send(bytes).sent) throw new Error("not approved");
      onDone(await toDataUrl(approved));
    } catch {
      setProblem("I couldn’t make the covered copy.");
      setStep("stopped");
    }
  }

  const { width = 1, height = 1 } = pixels.current ?? {};
  const place = (box) => ({
    left: `${(box.x / width) * 100}%`, top: `${(box.y / height) * 100}%`,
    width: `${(box.w / width) * 100}%`, height: `${(box.h / height) * 100}%`,
  });
  const label = (item) => (NO_WORDS.includes(item.kind) ? KIND[item.kind] : `${KIND[item.kind]}: ${item.text.replace(/^<|[,.;:>]+$/g, "")}`);
  const listed = items.filter((item) => (item.kind !== "word" && !item.optional) || covered.has(item.id));

  return (
    <section className="review" aria-labelledby="review-title">
      <h2 id="review-title" ref={heading} tabIndex={-1}>Check your screenshot</h2>
      {step === "reading" && <p role="status">Looking for personal details. Your picture is still only on this device.</p>}
      {step === "stopped" && (
        <>
          <p role="alert">{problem} Nothing was sent. You can type what the message says instead, or try another picture.</p>
          <button type="button" className="button" onClick={() => onDone(null)}>Back to the chat</button>
        </>
      )}
      {step === "checking" && (
        <>
          <p>
            This is what Porter would see. {listed.length ? "I covered what I found, but I can miss things" : "I didn’t find anything personal, but I can miss things"}, like a name at the top, blurry writing or a face in a photo.
            Tap a word to cover it, or tap a cover to take it off. Leave the link and what they’re asking for, because those are clues.
          </p>
          <div className="review-body">
            <div ref={stage} className={"review-stage" + (activeSpot ? " is-placing" : "")} style={{ "--shape": width / height }} onClick={onStageClick}>
              <canvas ref={preview} role="img" aria-label="Your screenshot with the covers on" />
              <div role="group" aria-label="Words in your screenshot. Use the arrow keys to move between them." inert={activeSpot ? "" : undefined}>
                {items.map((item, i) => (
                  <button key={item.id} type="button" className="review-word" style={place(item)} data-item={i} tabIndex={i === current ? 0 : -1}
                    aria-pressed={covered.has(item.id)} aria-label={item.kind === "word" ? item.text : label(item)}
                    onClick={() => { setCurrent(i); toggle(item.id); }} onKeyDown={onWordKey} />
                ))}
              </div>
              {spots.filter((spot) => spot.id === activeSpot).map((spot) => (
                <button key={spot.id} type="button" className="review-spot" style={place(spot)} onKeyDown={onSpotKey}
                  aria-label="Your cover. Arrow keys move it. Shift and an arrow key change its size." />
              ))}
            </div>
            <div className="review-side">
              {activeSpot ? (
                <div className="review-tools" role="group" aria-label="Your cover">
                  <p>Tap the picture where you want the cover, or move it with the arrow keys.</p>
                  <button type="button" className="button button-quiet" onClick={() => resizeSpot(width / 15, 0)}>Wider</button>
                  <button type="button" className="button button-quiet" onClick={() => resizeSpot(-width / 15, 0)}>Narrower</button>
                  <button type="button" className="button button-quiet" onClick={() => resizeSpot(0, width / 25)}>Taller</button>
                  <button type="button" className="button button-quiet" onClick={() => resizeSpot(0, -width / 25)}>Shorter</button>
                  <button type="button" className="button button-quiet" onClick={() => closeSpot(true)}>Remove it</button>
                  <button type="button" className="button" onClick={() => closeSpot(false)}>Done</button>
                </div>
              ) : (
                <>
                  <button ref={addSpotButton} type="button" className="button button-quiet" onClick={addSpot}>Cover another spot</button>
                  {listed.length + spots.length > 0 && (
                    <fieldset className="review-list">
                      <legend>What’s covered</legend>
                      {listed.map((item) => (
                        <label key={item.id}>
                          <input type="checkbox" checked={covered.has(item.id)} onChange={() => toggle(item.id)} />
                          <span>{label(item)}</span>
                        </label>
                      ))}
                      {spots.map((spot, i) => (
                        <label key={spot.id}>
                          <input type="checkbox" checked onChange={() => setSpots(spots.filter((s) => s.id !== spot.id))} />
                          <span>Spot you added{spots.length > 1 && ` (${i + 1})`}</span>
                        </label>
                      ))}
                    </fieldset>
                  )}
                  <div className="review-actions">
                    <button type="button" className="button" disabled={finishing} onClick={finish}>Use this covered copy</button>
                    <button type="button" className="button button-quiet" disabled={finishing} onClick={() => onDone(null)}>Cancel</button>
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}
      {step === "reading" && <button type="button" className="button button-quiet" onClick={() => onDone(null)}>Cancel</button>}
    </section>
  );
}
