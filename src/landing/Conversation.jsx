import { Fragment, useEffect, useRef, useState } from "react";
import { CHAT_OPENER, INTRO } from "./landingData";
import { usePrefersReducedMotion } from "./useMediaQuery";

/**
 * The conversation, as a message thread.
 *
 * She opens with a line. Tapping a suggestion sends it as your bubble; she
 * "types" for a moment and the answer arrives as a few short bubbles, one
 * paragraph each, the way a person would actually text it. Everything you
 * have asked stays in the thread above, so it reads back like a chat.
 */
export default function Conversation({ chat, variant = "desk", onClose, onLeave, first = null }) {
  const reduced = usePrefersReducedMotion();
  const { questions, onAsk, answerFor, linksFor } = chat;

  // Opened from a question on the home page: it arrives already asked.
  const [asked, setAsked] = useState(() =>
    first ? [{ q: first, id: `${first}-0`, shown: reduced }] : []
  );
  const [typing, setTyping] = useState(() => !!first && !reduced);
  const scroller = useRef(null);
  const timer = useRef(0);

  useEffect(() => {
    if (first) {
      onAsk?.(first);
      if (!reduced) {
        timer.current = setTimeout(() => {
          setTyping(false);
          setAsked((a) => a.map((m) => ({ ...m, shown: true })));
        }, 900);
      }
    }
    return () => clearTimeout(timer.current);
    // Once, for the question it was opened with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the newest message in view.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: reduced ? "auto" : "smooth" });
  }, [asked, typing, reduced]);

  const ask = (q) => {
    if (typing) return;
    onAsk?.(q);
    setAsked((a) => [...a, { q, id: `${q}-${a.length}`, shown: reduced }]);
    if (reduced) return;
    setTyping(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setTyping(false);
      setAsked((a) => a.map((m, i) => (i === a.length - 1 ? { ...m, shown: true } : m)));
    }, 900);
  };

  const askedSet = new Set(asked.map((m) => m.q));
  const suggestions = [
    ...questions.filter((q) => !askedSet.has(q)),
    ...questions.filter((q) => askedSet.has(q)),
  ];

  return (
    <div className={`cv is-${variant}`}>
      <header className="cv-head">
        <img className="cv-avatar" src={INTRO.portrait} alt="" decoding="async" />
        <div className="cv-who">
          <h2 className="cv-name">{INTRO.name}</h2>
          <p className="cv-status">{typing ? "typing…" : "Ask me anything"}</p>
        </div>
        {onClose && (
          <button type="button" className="cv-x" onClick={onClose} aria-label="Close">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        )}
      </header>

      <div className="cv-thread" ref={scroller} aria-live="polite">
        <div className="cv-group is-her">
          <p className="cv-b">Hi, I'm {INTRO.name}.</p>
          <p className="cv-b">{CHAT_OPENER}</p>
        </div>

        {asked.map((m) => (
          <Fragment key={m.id}>
            <div className="cv-group is-me">
              <p className="cv-b">{m.q}</p>
            </div>
            {m.shown && <Answer text={answerFor(m.q)} links={linksFor(m.q)} onLeave={onLeave} />}
          </Fragment>
        ))}

        {typing && (
          <div className="cv-group is-her">
            <p className="cv-b cv-typing" aria-label="Typing">
              <i />
              <i />
              <i />
            </p>
          </div>
        )}
      </div>

      <div className="cv-pills" role="group" aria-label="Questions you can ask">
        {suggestions.map((q) => (
          <button
            key={q}
            type="button"
            className={`cv-pill${askedSet.has(q) ? " is-asked" : ""}`}
            onClick={() => ask(q)}
            disabled={typing}
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}

/** One answer, as a run of her bubbles: a paragraph or a list each. */
function Answer({ text, links = [], onLeave }) {
  const lines = (ls) =>
    ls.map((line, j) => (
      <Fragment key={j}>
        {j > 0 && <br />}
        {line}
      </Fragment>
    ));

  const blocks = typeset(text);
  return (
    <div className="cv-group is-her">
      {blocks.map((b, i) =>
        b.quote ? (
          <blockquote key={i} className="cv-b cv-quote" style={{ "--k": i }}>
            {b.quote.map((q, k) => (
              <p key={k}>&ldquo;{q}&rdquo;</p>
            ))}
          </blockquote>
        ) : b.list ? (
          <ul key={i} className="cv-b cv-list" style={{ "--k": i }}>
            {b.list.map((item, k) => (
              <li key={k}>
                {item.length > 1 ? (
                  <>
                    <strong>{item[0]}</strong>
                    <br />
                    {lines(item.slice(1))}
                  </>
                ) : (
                  lines(item)
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p key={i} className="cv-b" style={{ "--k": i }}>
            {lines(b.lines)}
          </p>
        )
      )}
      {links.map((link, i) => (
        <button
          key={link.label}
          type="button"
          className="cv-b cv-link"
          style={{ "--k": blocks.length + i }}
          onClick={() => {
            link.onSelect();
            onLeave?.();
          }}
        >
          {link.label}
          <span aria-hidden="true"> →</span>
        </button>
      ))}
    </div>
  );
}

/**
 * Turn an answer's plain text into blocks. Paragraphs are separated by blank
 * lines. Lines starting with "•" become list items, and an indented line
 * under one continues that item. Lines starting with ">" are things someone
 * said, set together in italics. Anything else stays a paragraph line.
 */
function typeset(text = "") {
  const blocks = [];
  text
    .trim()
    .split(/\n\s*\n/)
    .forEach((para) => {
      let lines = [];
      let list = null;
      let quote = null;
      const flushQuote = () => {
        if (quote) blocks.push({ quote });
        quote = null;
      };
      const flushLines = () => {
        if (lines.length) blocks.push({ lines });
        lines = [];
      };
      const flushList = () => {
        if (list) blocks.push({ list });
        list = null;
      };
      para.split("\n").forEach((raw) => {
        const line = raw.replace(/\s+$/, "");
        if (/^\s*>/.test(line)) {
          flushLines();
          flushList();
          quote = quote || [];
          quote.push(line.replace(/^\s*>\s*/, ""));
        } else if (/^\s*•/.test(line)) {
          flushLines();
          flushQuote();
          list = list || [];
          list.push([line.replace(/^\s*•\s*/, "")]);
        } else if (list && /^\s+\S/.test(line)) {
          list[list.length - 1].push(line.trim());
        } else if (line.trim()) {
          flushList();
          flushQuote();
          lines.push(line.trim());
        }
      });
      flushLines();
      flushList();
      flushQuote();
    });
  return blocks;
}
