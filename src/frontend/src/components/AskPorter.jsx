import { useEffect, useRef, useState } from "react";
import { askPorter, getPorterStatus } from "../api.js";
import { looksLikePicture } from "../redaction/readPicture.js";
import ScreenshotReview from "./ScreenshotReview.jsx";
import { useApi } from "./useApi.js";
import "../ask-porter.css";

const MAX_MESSAGE_LENGTH = 2000;
const WELCOME = "Got a message you’re unsure about? Tell me what it says and what it’s asking you to do, or add a screenshot of it.";
const PICTURE_ONLY = "Here’s a screenshot of a message. What do you think of it?";
const LESSONS = {
  1: "Lesson 1: Stop, Check, Verify",
  2: "Lesson 2: Twelve Red Flags",
  3: "Lesson 3: Why Scams Make Smart People Panic",
};
const AVATAR = import.meta.env.BASE_URL + "porter/porter-portrait.webp";

// The last few messages, without the backup answers (those are for the learner, and
// Porter doesn't need to read them back). Only the newest screenshot goes along.
function contextFor(messages) {
  const context = messages.filter((message) => message.source !== "fallback").slice(-10);
  if (context[0]?.role === "assistant") context.shift();
  const newest = context.findLastIndex((message) => message.image);
  return context.map(({ role, content, image }, i) => ({
    role,
    content: content.slice(0, MAX_MESSAGE_LENGTH),
    ...(image && i === newest ? { image } : {}),
  }));
}

function ChatMessage({ role, content, image, lessonId }) {
  const fromPorter = role === "assistant";
  return (
    <li className={"porter-message " + (fromPorter ? "porter-message-in" : "porter-message-out")}>
      {fromPorter && <img className="porter-avatar" src={AVATAR} alt="" width="48" height="48" />}
      <div className="porter-message-inner">
        <span className="porter-sender">{fromPorter ? "Porter" : "You"}</span>
        <div className="porter-bubble">
          {image && <img className="porter-picture" src={image} alt="The covered copy of your screenshot" />}
          <p>{content}</p>
          {fromPorter && LESSONS[lessonId] && <a href={`#/lessons/${lessonId}`}>{LESSONS[lessonId]}</a>}
        </div>
      </div>
    </li>
  );
}

export default function AskPorter() {
  const { data: status, error: statusError, loading } = useApi(getPorterStatus, []);
  const available = status?.available === true;
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [picked, setPicked] = useState(null); // the screenshot being covered, still only on this device
  const [picture, setPicture] = useState(""); // the covered copy, ready to send
  const composer = useRef(null);
  const chooser = useRef(null);
  const log = useRef(null);
  const followNewMessages = useRef(true);
  const sending = useRef(false);

  useEffect(() => {
    if (followNewMessages.current && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, busy]);

  function onLogScroll() {
    if (!log.current) return;
    const { clientHeight, scrollHeight, scrollTop } = log.current;
    followNewMessages.current = scrollHeight - clientHeight - scrollTop < 80;
  }

  function pick(file) {
    if (!file || busy) return;
    setError("");
    setPicked(file);
  }

  function onPaste(event) {
    const file = [...event.clipboardData.files].find(looksLikePicture);
    if (!file) return;
    event.preventDefault();
    pick(file);
  }

  function finishReview(covered) {
    setPicked(null);
    if (covered) setPicture(covered);
    requestAnimationFrame(() => composer.current?.focus());
  }

  async function submit(event) {
    event.preventDefault();
    const content = draft.trim() || (picture ? PICTURE_ONLY : "");
    if (!available || sending.current || !content || content.length > MAX_MESSAGE_LENGTH) return;
    const next = [...messages, { role: "user", content, image: picture || undefined }];
    sending.current = true;
    followNewMessages.current = true;
    setMessages(next);
    setBusy(true);
    setError("");
    setDraft("");
    setPicture("");
    composer.current?.focus({ preventScroll: true });
    try {
      const { reply, lesson_id, source } = await askPorter(contextFor(next));
      if (typeof reply !== "string" || !reply.trim()) throw new Error("Try sending it again.");
      setMessages([...next, { role: "assistant", content: reply, lessonId: lesson_id, source }]);
    } catch (problem) {
      setMessages(messages);
      setDraft(draft);
      setPicture(picture);
      setError(`Your message didn’t go through. ${problem.message}`);
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  function onComposerKey(event) {
    if (!available || event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }

  return (
    <section className="page porter-page" aria-labelledby="porter-title">
      <header className="porter-page-head">
        <p className="eyebrow">Digital Confidence Club / Help</p>
        <h1 id="porter-title" className="display">Ask Porter</h1>
        <p className="porter-notice">
          Porter is an AI, so he can get things wrong. What you send goes to OpenAI, which writes his replies
          and may use it to improve its AI. PDL doesn’t save your chat.
        </p>
      </header>
      <div className="porter-chat">
        <div className="porter-chat-bar">
          <div className="porter-chat-person">
            <img className="porter-avatar" src={AVATAR} alt="" width="48" height="48" />
            <strong>Porter</strong>
          </div>
          <span className="porter-chat-status" role="status">
            {loading ? "Connecting…" : available ? "Online" : "Chat preview"}
          </span>
        </div>
        <div className="porter-transcript" role="log" aria-label="Conversation with Porter" aria-live="polite"
          aria-relevant="additions" ref={log} tabIndex={0} onScroll={onLogScroll}>
          <ol className="porter-messages">
            <ChatMessage role="assistant" content={WELCOME} />
            {messages.map((message, i) => <ChatMessage key={i} {...message} />)}
          </ol>
        </div>
        <div className="porter-composer-pane">
          {busy && <p role="status" className="porter-progress">Porter is replying…</p>}
          {error && <p role="alert" className="porter-error">{error}</p>}
          {picked && <ScreenshotReview file={picked} onDone={finishReview} />}
          <form className="porter-composer" onSubmit={submit} hidden={Boolean(picked)}>
            <label htmlFor="porter-message">Your message</label>
            <p id="porter-privacy" className="porter-privacy">
              {available
                ? "Don’t include passwords, security codes, or account numbers."
                : loading
                  ? "Checking the connection. Nothing you type is sent yet."
                  : statusError
                    ? "The chat couldn’t connect. Nothing you type is sent."
                    : "Live replies are off in this preview. Nothing you type is sent."}
            </p>
            {picture && (
              <div className="porter-attached">
                <img src={picture} alt="The covered copy of your screenshot" />
                <p role="status">Your covered copy is ready. Porter gets this one, not the original.</p>
                <button type="button" className="button button-quiet" disabled={busy}
                  onClick={() => { setPicture(""); composer.current?.focus(); }}>Remove</button>
              </div>
            )}
            <div className="porter-compose-row">
              <textarea ref={composer} id="porter-message" rows={2} maxLength={MAX_MESSAGE_LENGTH} readOnly={busy}
                value={draft} placeholder="Type a message" aria-describedby="porter-privacy"
                onChange={(event) => setDraft(event.target.value)} onKeyDown={onComposerKey} onPaste={onPaste} />
              <button type="submit" className="button" disabled={!available || busy || (!draft.trim() && !picture)}>Send</button>
            </div>
            <div className="porter-add">
              <button type="button" className="button button-quiet" disabled={busy} onClick={() => chooser.current?.click()}>
                {picture ? "Choose a different screenshot" : "Add a screenshot"}
              </button>
              <p>You’ll cover personal details before Porter sees it.</p>
              <input ref={chooser} type="file" accept="image/png,image/jpeg,image/webp" hidden aria-label="Screenshot file"
                onChange={(event) => { pick(event.target.files[0]); event.target.value = ""; }} />
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
