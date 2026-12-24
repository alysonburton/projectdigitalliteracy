import { useEffect, useId, useRef, useState } from "react";

const actionDetails = {
  "Block sender": { icon: "block" },
  Delete: { icon: "delete", destructive: true },
  "Report junk": { icon: "junk" },
};

function Icon({ type }) {
  const shapes = {
    person: <><circle cx="12" cy="8" r="3.3" /><path d="M4.2 21c.6-4.4 3.4-6.5 7.8-6.5s7.2 2.1 7.8 6.5" /></>,
    back: <path d="m15 5-7 7 7 7" />,
    menu: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    block: <><circle cx="12" cy="12" r="8.5" /><path d="m6 6 12 12" /></>,
    delete: <path d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13m-8 3v6m4-6v6" />,
    junk: <path d="M9 3h6l6 6v6l-6 6H9l-6-6V9Zm3 5v5m0 3h.01" />,
    send: <path d="M12 19V5m-6 6 6-6 6 6" />,
    reply: <path d="M9 9H5l5-5M5 9l5 5m-5-5h7a7 7 0 0 1 7 7v2" />,
  };
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {shapes[type]}
    </svg>
  );
}

// These are visual tokens, never anchors. The simulator handles the attempted
// action without navigating, texting, or passing data out of the game.
function MessageBody({ body, allowTap, disabled, act }) {
  const description = useId();
  const pieces = body.split(/(https?:\/\/[^\s<>"']+)/gu);
  return (
    <p className="incoming-copy">
      {pieces.map((piece, index) => {
        if (index % 2 === 0) return piece;
        const address = piece.replace(/[.,;!?]+$/u, "");
        const punctuation = piece.slice(address.length);
        if (!allowTap) return piece;
        return (
          <span key={index}>
            <button className="incoming-link" type="button" disabled={disabled} aria-label="Tap the link"
              aria-describedby={`${description}-${index}`} onClick={() => act("Tap the link")}>
              <span id={`${description}-${index}`}>{address}</span>
            </button>{punctuation}
          </span>
        );
      })}
    </p>
  );
}

export default function IncomingMessage({ event, onAction, disabled = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [locked, setLocked] = useState(false);
  const fired = useRef(false);
  const options = useRef(null);
  const firstOption = useRef(null);
  const menuId = useId();
  const { sender, body, subject, channel, actions = [] } = event;
  const isMail = channel === "email";
  const isDisabled = disabled || locked;
  const menuActions = actions.filter((action) => Object.hasOwn(actionDetails, action));

  useEffect(() => {
    if (menuOpen) firstOption.current?.focus();
  }, [menuOpen]);

  function closeMenu(event) {
    if (event.key !== "Escape" || !menuOpen) return;
    event.preventDefault();
    event.stopPropagation();
    setMenuOpen(false);
    options.current?.focus();
  }

  async function act(action) {
    if (disabled || fired.current || !actions.includes(action)) return;
    fired.current = true;
    setLocked(true);
    try {
      const accepted = await onAction(action);
      if (accepted === false) {
        fired.current = false;
        setLocked(false);
      }
    } catch {
      fired.current = false;
      setLocked(false);
      // The parent owns the request and any error/status message.
    }
  }

  return (
    <section className={`incoming-window ${isMail ? "incoming-mail" : "incoming-sms"}`}
      aria-label={isMail ? "Email message" : "Text conversation"} onKeyDown={closeMenu}>
      <header className="incoming-toolbar">
        <span className="incoming-back" aria-hidden="true"><Icon type="back" />{isMail ? "Inbox" : "Messages"}</span>
        {menuActions.length > 0 && (
          <button ref={options} type="button" className="incoming-more" aria-label="Message options"
            aria-expanded={menuOpen} aria-controls={menuOpen ? menuId : undefined} disabled={isDisabled}
            onClick={() => setMenuOpen((open) => !open)}>
            <Icon type="menu" />
          </button>
        )}
        {menuOpen && (
          <div id={menuId} className="incoming-options" role="group" aria-label="Message actions">
            {menuActions.map((action, index) => (
              <button key={action} ref={index === 0 ? firstOption : undefined} type="button"
                disabled={isDisabled} className={actionDetails[action].destructive ? "incoming-destructive" : undefined}
                onClick={() => act(action)}>
                <span>{action}</span><Icon type={actionDetails[action].icon} />
              </button>
            ))}
          </div>
        )}
      </header>
      <div className="incoming-contact">
        <span className="incoming-avatar" aria-hidden="true"><Icon type="person" /></span>
        <strong>{sender}</strong>
      </div>
      <div className="incoming-thread">
        {isMail ? subject && <h3 className="incoming-subject">{subject}</h3> : <p className="incoming-timestamp">Text Message · SMS</p>}
        <div className="incoming-bubble">
          <MessageBody body={body} allowTap={actions.includes("Tap the link")} disabled={isDisabled} act={act} />
        </div>
      </div>
      {actions.includes("Reply") && (
        <div className="incoming-compose">
          <button type="button" aria-label="Reply" className="incoming-reply" disabled={isDisabled}
            onClick={() => act("Reply")}>
            <span>{isMail ? "Reply" : "Text Message"}</span><span className="incoming-reply-arrow"><Icon type={isMail ? "reply" : "send"} /></span>
          </button>
        </div>
      )}
    </section>
  );
}
