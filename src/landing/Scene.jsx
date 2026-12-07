import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Conversation from "./Conversation";
import KolamMark from "./KolamMark";
import "./conversation.css";
import { Statements, Story } from "./sections";
import { AWARD, FEATURED, INTRO, MORE_WORK, STATEMENTS, STORY_MOMENTS, TOOLKIT } from "./landingData";
import medalSvg from "./medal.svg?raw";
import { useMediaQuery, usePrefersReducedMotion } from "./useMediaQuery";
import "./landing.css";
import "./room.css";
import "./phoneroom.css";
import "./floorplan.css";
import "./turnroom.css";

/**
 * The homepage is a room.
 *
 * A miniature of her room, on phone and desktop alike: a short film of it
 * turning, cut into stills that follow your drag (TurnRoom). On it, the
 * frames open the case studies, the medal opens Mindspace, the photographs
 * open her story one at a time, the letter box opens what people wrote, the
 * radio opens her toolkit, and she opens the conversation.
 *
 * The floor plan is the same room from above, for anyone who would rather
 * read a map. The toggle at the top right switches between them.
 */


const SETTLE_KEY = "sv-room-settled";

/* How long the arrival takes from first frame to last object resting. After
   it, the arrival classes come off so hover motion owns the objects again. */
const ARRIVAL_MS = 1400;

/* Sheets that open over the room. They animate out as well as in, so closing
   one is kept on screen for the length of its exit. */
const SHEETS = new Set(["story", "statements", "award"]);
const SHEET_EXIT_MS = 260;

/** Read once, before first paint, so the room never flashes in and then
    blinks out to start its arrival. */
function shouldArrive() {
  try {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
    return window.sessionStorage?.getItem(SETTLE_KEY) !== "1";
  } catch {
    return false;
  }
}

/* The conversation and the medal each have their own URL, so they are
   somewhere you can go back from. */
const HASH_SECTIONS = { "#chat": "chat", "#mindspace": "award" };
const SECTION_HASHES = { chat: "#chat", award: "#mindspace" };

const BOARD_PHOTOS = STORY_MOMENTS.filter((m) =>
  ["childhood", "utd", "chetna", "uxclub", "jpmc", "bay"].includes(m.id)
);

export default function Scene({ chat, onOpenProject }) {
  const [open, setOpen] = useState(
    () => HASH_SECTIONS[window.location.hash] || null
  ); // "story" | "statements" | "chat" | "award" | null
  const [focusId, setFocusId] = useState(null);
  const [, setNearHer] = useState(false);
  const isPhone = useMediaQuery("(max-width: 900px)");
  const reduced = usePrefersReducedMotion();

  // The one-time arrival: the wall fills in once per visit, left to right,
  // then never again until the next one.
  const [settled, setSettled] = useState(() => !shouldArrive());
  useEffect(() => {
    try {
      window.sessionStorage?.setItem(SETTLE_KEY, "1");
    } catch {
      /* private mode: the room simply arrives again next visit */
    }
    if (settled) return undefined;
    const t = setTimeout(() => setSettled(true), ARRIVAL_MS);
    return () => clearTimeout(t);
  }, [settled]);

  // Keep a closing sheet mounted just long enough to play its exit, whether
  // it was closed by the X, the scrim, Escape or the back button.
  const [leaving, setLeaving] = useState(null);
  const lastOpen = useRef(open);
  useEffect(() => {
    const was = lastOpen.current;
    lastOpen.current = open;
    if (!SHEETS.has(was) || open === was || reduced) return undefined;
    setLeaving(was);
    const t = setTimeout(() => setLeaving(null), SHEET_EXIT_MS);
    return () => clearTimeout(t);
  }, [open, reduced]);
  const sheet = SHEETS.has(open) ? open : leaving;
  const sheetLeaving = !SHEETS.has(open) && !!leaving;

  useEffect(() => {
    if (open !== "story") return;
    STORY_MOMENTS.forEach((m) => {
      const img = new Image();
      img.src = m.image;
    });
  }, [open]);

  const close = useCallback(() => {
    // Closing something with a URL is the same as pressing back: it pops the
    // entry that opening it pushed, rather than adding another on top.
    if (HASH_SECTIONS[window.location.hash]) {
      if (window.history.state?.room) window.history.back();
      else window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    setOpen(null);
    setNearHer(false);
  }, []);

  // A link in the chat opens a project on top of the room: the chat steps
  // away without touching history, so back from the project returns here.
  const leaveChat = useCallback(() => {
    setOpen(null);
    setNearHer(false);
  }, []);

  const go = useCallback((section) => {
    const hash = SECTION_HASHES[section];
    if (window.location.hash !== hash) {
      window.history.pushState({ room: true }, "", hash);
    }
    setOpen(section);
    setNearHer(false);
  }, []);
  const [firstQ, setFirstQ] = useState(null);
  const ask = useCallback(() => {
    setFirstQ(null);
    go("chat");
  }, [go]);
  const askAbout = useCallback(
    (q) => {
      setFirstQ(q);
      go("chat");
    },
    [go]
  );
  const showAward = useCallback(() => go("award"), [go]);

  // Back and forward open and close the conversation and the medal.
  useEffect(() => {
    const sync = () => {
      const section = HASH_SECTIONS[window.location.hash];
      if (section) setOpen(section);
      else setOpen((o) => (SECTION_HASHES[o] ? null : o));
    };
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && open) close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  const openWith = useCallback((section, id) => {
    setFocusId(id);
    setOpen(section);
    setNearHer(false);
  }, []);

  // Anything from the room or the plan opened at the size of the screen.
  const [focus, setFocus] = useState(null); // { kind, id, rect }

  // Two ways round the site: walking the room, or its floor plan.
  const [view, setView] = useState("3d"); // "3d" | "2d"
  const show = useCallback(
    (kind, id) => (e) => setFocus({ kind, id, rect: e.currentTarget.getBoundingClientRect() }),
    []
  );

  const props = { openWith, onOpenProject, setNearHer, ask, showAward, settled, show };

  return (
    <div className={`rm${open ? " is-open" : ""}${open === "chat" ? " is-talking" : ""}`}>
      {view === "2d" ? (
        <FlatRoom onOpenProject={onOpenProject} showAward={showAward} ask={ask} show={show} settled={settled} />
      ) : (
        <TurnRoom {...props} isPhone={isPhone} />
      )}

      <ViewToggle view={view} onChange={setView} />

      {/* The way into the conversation: the questions themselves, drifting
          along the bottom of the screen. Tap one and it is asked. */}
      <AskStrip
        questions={chat.questions}
        onPick={askAbout}
        hidden={open === "chat" || !!focus}
      />

      {focus && (
        <Focus focus={focus} onClose={() => setFocus(null)} onOpenProject={onOpenProject} />
      )}

      <ChatPanel open={open === "chat"} chat={chat} first={firstQ} onClose={close} onLeave={leaveChat} variant={isPhone ? "phone" : "desk"} />

      {sheet === "award" && (
        <AwardSheet award={AWARD} onClose={close} leaving={sheetLeaving} />
      )}

      {!isPhone && (sheet === "story" || sheet === "statements") && (
        <div className={`rm-layer${sheetLeaving ? " is-leaving" : ""}`}>
          <button type="button" className="rm-scrim" aria-label="Close" onClick={close} />
          <div className="rm-sheet" data-section={sheet}>
            {/* Tapping off the sheet closes it, but that is not a thing you
                can see. The X is. */}
            <button type="button" className="rm-sheet-x" onClick={close} aria-label="Close">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>

            <div className="rm-sheet-scroll">
              {sheet === "story" && <Story initialId={focusId} />}
              {sheet === "statements" && <Statements initialId={focusId} />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   The room — a miniature you can turn, on phone and desktop.
   ══════════════════════════════════════════════════════════════════════════ */

/* The turn is a film cut into stills, with the background cut away:
   public/room/l (desktop) and public/room/s (phone), 00.webp to 38.webp.
   Frame 0 faces her work; the last has turned round to the window, the
   photographs and the letters. */
const ROOM_FRAMES = 39;

/* Where each thing is in the film, as [left, top, right, bottom] in percent
   of the frame, at the start, middle and end of the turn. In between, the
   spots are interpolated, so they travel with what they sit on. */
const SPOTS = {
  work0: [[56, 12, 73.5, 45], [63.5, 13, 76.5, 49], [70, 16, 78, 53]],
  work1: [[75, 26, 86, 50], [77, 30, 86, 55], [78, 34, 83.5, 61]],
  medal: [[68, 46, 74.5, 62], [72, 49, 77, 66], [74.5, 53, 78, 70]],
  her: [[41, 40, 56, 85], [35, 39, 51, 85], [33, 37, 47, 82]],
  letters: [[29.5, 40, 34.5, 55], [34.5, 37, 40, 53], [41, 36, 47, 49]],
  music: [[21.5, 53.5, 25.5, 59.5], [25, 50.5, 29.5, 56], [30.5, 48, 35, 54]],
  window: [[11, 13, 25.5, 65], [13, 11, 30, 60], [17.5, 8, 36, 55]],
};
/* The six polaroids on the string, by their centres. */
const PHOTO_SPOTS = [
  [[28.8, 30], [33.5, 28], [40, 26]],
  [[32.6, 30.5], [38.3, 29.5], [45, 27.5]],
  [[36.6, 30], [42.8, 29.5], [50, 28.5]],
  [[40.5, 28], [47.5, 28.5], [55.3, 28]],
  [[44.4, 26.5], [52.2, 26.5], [60.4, 26.5]],
  [[47.9, 23], [56.5, 23.5], [65.2, 24.5]],
].map((cs) =>
  cs.map(([x, y], i) => {
    const w = [3.6, 4, 4.6][i] / 2;
    return [x - w, y - 5.5, x + w, y + 5.5];
  })
);

/* You arrive facing her work, and turn round towards the window. */
const TURN_REST = 0;

/* On a phone the film is a little wider than the screen, and pans just
   enough as it turns to keep the room in view. */
const PAN_FROM = 7; // percent of the film off the left edge, at rest
const PAN_TO = 12; //  …and fully turned


function spotAt(keys, t) {
  const k = Math.min(1.999, t * 2);
  const seg = Math.floor(k);
  const u = k - seg;
  const a = keys[seg];
  const b = keys[seg + 1];
  return a.map((v, i) => v + (b[i] - v) * u);
}

/**
 * The room, as a miniature. Drag sideways (or use the arrow keys) and it
 * turns; everything on its walls can be tapped, and the spots travel with
 * the things they sit on. She is the way into the conversation.
 */
function TurnRoom({ onOpenProject, showAward, ask, settled, show, isPhone }) {
  const stage = useRef(null);
  const film = useRef(null);
  const canvas = useRef(null);
  const reduced = usePrefersReducedMotion();
  const set = isPhone ? "s" : "l";
  const work = FEATURED.filter((p) => p.slug !== "muesli");

  useEffect(() => {
    const el = stage.current;
    const box = film.current;
    const cv = canvas.current;
    if (!el || !box || !cv) return undefined;
    const ctx = cv.getContext("2d");

    // Load the first frame now and the rest behind it, in order.
    const frames = new Array(ROOM_FRAMES).fill(null);
    let alive = true;
    const load = (i) =>
      new Promise((res) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(() => {
            if (!alive) return;
            frames[i] = img;
            res();
          });
        };
        img.onerror = () => res();
        img.src = `/room/${set}/${String(i).padStart(2, "0")}.webp`;
      });

    let t = 0;
    let shown = -1;
    const spots = [...box.querySelectorAll("[data-spot]")];

    const size = () => {
      const r = box.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(r.width * dpr);
      cv.height = Math.round(r.height * dpr);
      shown = -1;
      draw();
    };

    const draw = () => {
      const want = Math.round(t * (ROOM_FRAMES - 1));
      // The nearest frame that has arrived, so a fast drag never shows a gap.
      let i = want;
      for (let d = 0; d < ROOM_FRAMES; d++) {
        if (frames[want - d]) { i = want - d; break; }
        if (frames[want + d]) { i = want + d; break; }
      }
      if (!frames[i] || i === shown) return;
      shown = i;
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(frames[i], 0, 0, cv.width, cv.height);
    };

    const apply = () => {
      const ft = Math.round(t * (ROOM_FRAMES - 1)) / (ROOM_FRAMES - 1);
      for (const s of spots) {
        const key = s.dataset.spot;
        const keys = key.startsWith("photo") ? PHOTO_SPOTS[+key.slice(5)] : SPOTS[key];
        const [x0, y0, x1, y1] = spotAt(keys, ft);
        s.style.left = `${x0}%`;
        s.style.top = `${y0}%`;
        s.style.width = `${x1 - x0}%`;
        s.style.height = `${y1 - y0}%`;
      }
      const [wx0, wy0, wx1, wy1] = spotAt(SPOTS.window, ft);
      box.style.setProperty("--wx", `${(wx0 + wx1) / 2}%`);
      box.style.setProperty("--wy", `${(wy0 + wy1) / 2}%`);
      box.style.setProperty("--pan", (PAN_FROM + (PAN_TO - PAN_FROM) * t).toFixed(2));
      el.classList.toggle("is-round", t > 0.35);
      draw();
    };

    const setT = (v) => {
      t = Math.max(0, Math.min(1, v));
      apply();
    };

    let raf = 0;
    load(0).then(() => {
      if (!alive) return;
      size();
      el.classList.add("is-ready");
      // One slow turn on arrival, so it reads as something that turns.
      if (reduced) setT(TURN_REST);
      else {
        const t0 = performance.now();
        const step = (now) => {
          const k = Math.min(1, (now - t0) / 1800);
          setT(0.55 * (1 - k) ** 3);
          if (k < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      }
      (async () => {
        // Arrival needs the middle of the turn first.
        const order = [...Array(ROOM_FRAMES).keys()].slice(1);
        for (let i = 0; i < order.length; i += 6) {
          await Promise.all(order.slice(i, i + 6).map(load));
          if (!alive) return;
          draw();
        }
      })();
    });
    setT(TURN_REST);

    const ro = new ResizeObserver(size);
    ro.observe(box);

    let grab = null;
    let dragged = false;
    let speed = 0;
    const span = () => el.getBoundingClientRect().width * (isPhone ? 1.1 : 0.7);
    const down = (e) => {
      cancelAnimationFrame(raf);
      grab = { x: e.clientX, y: e.clientY, t, lastX: e.clientX, lastT: e.timeStamp };
      dragged = false;
      speed = 0;
    };
    const move = (e) => {
      if (!grab) return;
      const dx = e.clientX - grab.x;
      if (!dragged) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - grab.y)) return;
        dragged = true;
        el.classList.add("is-turned");
        el.setPointerCapture?.(e.pointerId);
      }
      setT(grab.t + dx / span());
      const dt = Math.max(1, e.timeStamp - grab.lastT);
      speed = (e.clientX - grab.lastX) / span() / dt;
      grab.lastX = e.clientX;
      grab.lastT = e.timeStamp;
    };
    const up = () => {
      if (!grab) return;
      grab = null;
      // The click a mouse drag ends in arrives straight after this; a touch
      // drag sends none. Forget the drag once that moment has passed.
      setTimeout(() => {
        dragged = false;
      }, 0);
      if (!dragged || reduced) return;
      let last = performance.now();
      const coast = (now) => {
        const dt = now - last;
        last = now;
        speed *= 0.9 ** (dt / 16);
        setT(t + speed * dt);
        if (Math.abs(speed) > 0.00002 && t > 0 && t < 1) raf = requestAnimationFrame(coast);
      };
      raf = requestAnimationFrame(coast);
    };
    // A drag is not a tap on whatever it started over.
    const swallow = (e) => {
      if (!dragged) return;
      dragged = false;
      e.stopPropagation();
      e.preventDefault();
    };
    const key = (e) => {
      if (e.key === "ArrowLeft") setT(t - 0.1);
      if (e.key === "ArrowRight") setT(t + 0.1);
    };

    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", swallow, true);
    el.addEventListener("keydown", key);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("click", swallow, true);
      el.removeEventListener("keydown", key);
    };
  }, [set, isPhone, reduced]);

  // Everything in the room you can open. On phone a first tap names it in a
  // bubble, and the bubble (or a second tap) opens it.
  const items = [
    { id: "her", label: "Ask me anything", go: ask },
    ...work.map((p, i) => ({
      id: `work${i}`,
      label: p.name,
      go: (e) => onOpenProject(p.slug, e.currentTarget.getBoundingClientRect()),
    })),
    { id: "medal", label: "Hackathon 1st Place, Google DeepMind × UC Berkeley", go: showAward },
    ...BOARD_PHOTOS.map((m, i) => ({ id: `photo${i}`, label: `${m.year}: ${m.title}`, go: show("photo", m.id) })),
    { id: "letters", label: "Letters", go: show("letters", null) },
    { id: "music", label: "My toolkit", go: show("toolkit") },
  ];
  const [peek, setPeek] = useState(null);
  const held = useRef(0);
  const byUser = useRef(false);
  const peekItem = items.find((it) => it.id === peek) || null;

  const tap = (it) =>
    isPhone
      ? (e) => {
          held.current = Date.now() + 7000;
          if (peek === it.id && byUser.current) {
            setPeek(null);
            it.go(e);
          } else {
            byUser.current = true;
            setPeek(it.id);
          }
        }
      : it.go;

  const goPeek = () => {
    const el = film.current?.querySelector(`[data-spot="${peekItem.id}"]`);
    setPeek(null);
    if (el) peekItem.go({ currentTarget: el });
  };

  // On phone the bubbles take turns on their own, so you can see what is in
  // the room before you touch it. A tap or a turn pauses them for a while.
  useEffect(() => {
    if (!isPhone) return undefined;
    const order = ["work0", "work1", "medal", "music", "photo4", "letters"];
    let n = 0;
    const tick = setInterval(() => {
      if (document.hidden || Date.now() < held.current) return;
      const st = stage.current?.getBoundingClientRect();
      if (!st) return;
      for (let k = 0; k < order.length; k++) {
        const id = order[(n + k) % order.length];
        if (id === "letters" && !stage.current.classList.contains("is-round")) continue;
        const r = film.current?.querySelector(`[data-spot="${id}"]`)?.getBoundingClientRect();
        const cx = r ? (r.left + r.right) / 2 : -1;
        if (r && cx > st.left + 16 && cx < st.right - 16) {
          n = (n + k + 1) % order.length;
          byUser.current = false;
          setPeek(id);
          return;
        }
      }
    }, 2600);
    return () => clearInterval(tick);
  }, [isPhone]);

  // Turning the room, or tapping empty space, puts the bubble away.
  const away = (e) => {
    if (!isPhone || e.target.closest(".tr-spot, .tr-peek")) return;
    held.current = Date.now() + 5000;
    setPeek(null);
  };

  return (
    <div className={`tr${settled ? "" : " is-arriving"}`}>
      <header className="tr-head">
        <KolamTurning />
        <h1 className="tr-name">
          <span className="sr-only">Sanjana Venkat, AI Product Designer and Design Engineer</span>
          <span aria-hidden="true">{INTRO.name}</span>
        </h1>
        <p className="tr-role">{INTRO.tagline}</p>
        {!isPhone && (
          <>
            <p className="tr-creed">
              Meet people where they are and take them where they want to be. Both users and
              stakeholders :)
            </p>
            <div className="tr-foot">
              <Utils className="pr-utils" />
            </div>
          </>
        )}
      </header>

      <div
        className="tr-stage"
        ref={stage}
        role="group"
        aria-roledescription="room"
        aria-label="The room. Drag sideways or use the arrow keys to turn it."
        tabIndex={0}
        onPointerDown={away}
      >
        <div className="tr-film" ref={film}>
          <canvas ref={canvas} className="tr-canvas" aria-hidden="true" />
          {items.map((it) => (
            <RoomSpot key={it.id} id={it.id} label={it.label} onClick={tap(it)} />
          ))}
        </div>
        {isPhone && peekItem && (
          <Peek key={peekItem.id} film={film} stage={stage} item={peekItem} onGo={goPeek} />
        )}
      </div>

      {isPhone && (
        <footer className="pr-foot">
          <Utils className="pr-utils" />
        </footer>
      )}
    </div>
  );
}

/** Phone: the name of the thing, in a bubble above it that you tap to open.
    It follows the thing as the room turns and stays inside the screen. */
function Peek({ film, stage, item, onGo }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    let raf = 0;
    const place = () => {
      const el = film.current?.querySelector(`[data-spot="${item.id}"]`);
      const b = ref.current;
      const st = stage.current;
      if (el && b && st) {
        const r = el.getBoundingClientRect();
        const s = st.getBoundingClientRect();
        const w = b.offsetWidth;
        const h = b.offsetHeight;
        const x = Math.max(8, Math.min(s.width - w - 8, (r.left + r.right) / 2 - s.left - w / 2));
        const y = r.top - s.top - h - 8;
        b.style.transform = `translate(${x}px, ${y}px)`;
      }
      raf = requestAnimationFrame(place);
    };
    place();
    return () => cancelAnimationFrame(raf);
  }, [film, stage, item.id]);
  return (
    <button type="button" ref={ref} className="tr-peek" onClick={onGo}>
      {item.label}
      <span aria-hidden="true">→</span>
    </button>
  );
}

/** One thing in the room you can tap, with a dot and, on hover, its name. */
function RoomSpot({ id, label, onClick, href }) {
  const inner = (
    <>
      <i className="tr-dot" aria-hidden="true" />
      <span className="tr-tag" aria-hidden="true">{label}</span>
    </>
  );
  return href ? (
    <a className="tr-spot" data-spot={id} href={href} target="_blank" rel="noreferrer" aria-label={label}>
      {inner}
    </a>
  ) : (
    <button type="button" className="tr-spot" data-spot={id} aria-label={label} onClick={onClick}>
      {inner}
    </button>
  );
}

/* ── Mindspace, opened from the medal ────────────────────────────────────
   The same cream sheet the story opens on: the demo in a thin brass frame on
   the left, the short version and the way to everything else on the right. */
function AwardSheet({ award, onClose, leaving }) {
  return (
    <div className={`rm-layer is-award${leaving ? " is-leaving" : ""}`}>
      <button type="button" className="rm-scrim" aria-label="Close" onClick={onClose} />
      <div className="rm-sheet" data-section="award" role="dialog" aria-label={award.project}>
        <button type="button" className="rm-sheet-x" onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        <div className="rm-sheet-scroll">
          <div className="aw-film">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${award.videoId}?rel=0&modestbranding=1`}
              title={`${award.project} demo`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>

          <div className="aw-copy">
            <h2 className="aw-title">{award.project}</h2>
            {/* Said the way the story says where she was: the place in the
                display face, the qualifier small beside it. */}
            <p className="aw-where">
              <span>{award.title}</span>
              <span className="aw-region">{award.event}</span>
            </p>
            <p className="aw-hook">{award.hook}</p>
            <p className="aw-pitch">{award.pitch}</p>
            {award.story.map((para) => (
              <p key={para.slice(0, 24)} className="aw-body">{para}</p>
            ))}
            <p className="aw-team">{award.team}</p>

            <div className="aw-links">
              <a className="aw-link is-primary" href={award.url} target="_blank" rel="noreferrer">
                GitHub repo <span aria-hidden="true">↗</span>
              </a>
              <a className="aw-link" href={award.deckUrl} target="_blank" rel="noreferrer">
                Pitch deck <span aria-hidden="true">↗</span>
              </a>
              <a className="aw-link" href={award.eventUrl} target="_blank" rel="noreferrer">
                The hackathon <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Utils({ className, style }) {
  const links = [
    ["Resume", "/SanjanaVenkat_Designer_Resume.pdf", <path key="r" d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5" />],
    ["GitHub", "https://github.com/sanjana-venkat", <path key="g" d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />],
    ["LinkedIn", "https://www.linkedin.com/in/sanjana-venkat/", <path key="l" d="M4 4h16v16H4zM8 10v6M8 7.5v.5M12 16v-6M12 13c0-1.7 1-3 2.5-3S17 11 17 13v3" />],
    ["Email", "mailto:sanjanavnkt20@gmail.com", <path key="e" d="M3 6h18v12H3zM3 7l9 6 9-6" />],
  ];
  return (
    <nav className={className} style={style} aria-label="Elsewhere">
      {links.map(([label, href, icon]) => (
        <a key={label} href={href} {...(href.startsWith("http") || href.endsWith(".pdf") ? { target: "_blank", rel: "noreferrer" } : {})}>
          <svg viewBox="0 0 24 24" aria-hidden="true">{icon}</svg>
          {label}
        </a>
      ))}
    </nav>
  );
}

/* ── Her kolam, turning ─────────────────────────────────────────────────── */
function KolamTurning() {
  return (
    <div className="pr-kolam" aria-hidden="true">
      <div className="pr-turn">
        <KolamMark drawn={4} active={null} hovered={null} onHover={() => {}} />
      </div>
    </div>
  );
}

/* ── Something from the room, at the size of the screen ───────────────────
   It opens out of the thing you tapped — the screen is clipped to that
   object's rectangle and the clip opens to the edges — and closes back into
   it. The back button closes it too. */
function Focus({ focus, onClose, onOpenProject }) {
  const sheet = useRef(null);
  const scrim = useRef(null);
  const reduced = usePrefersReducedMotion();
  const closing = useRef(false);
  // Text-only things rise from the bottom as a sheet; photos and projects
  // still open out of the thing you tapped.
  const isSheet = focus.kind === "toolkit" || focus.kind === "letters";

  const from = useCallback(() => {
    const r = focus.rect;
    const w = window.innerWidth;
    const h = window.innerHeight;
    return `inset(${r.top}px ${w - r.right}px ${h - r.bottom}px ${r.left}px round 6px)`;
  }, [focus.rect]);

  useLayoutEffect(() => {
    if (reduced) return;
    if (isSheet) {
      sheet.current?.animate([{ transform: "translateY(100%)" }, { transform: "translateY(0)" }], {
        duration: 420,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      });
      scrim.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
      return;
    }
    sheet.current?.animate(
      [{ clipPath: from() }, { clipPath: "inset(0px 0px 0px 0px round 0px)" }],
      { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );
  }, [from, reduced, isSheet]);

  const shut = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    const done = () => onClose();
    if (reduced || !sheet.current) return done();
    if (isSheet) {
      scrim.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: "forwards" });
      const a = sheet.current.animate([{ transform: "translateY(0)" }, { transform: "translateY(100%)" }], {
        duration: 280,
        easing: "cubic-bezier(0.4, 0, 1, 1)",
        fill: "forwards",
      });
      a.onfinish = done;
      return;
    }
    const a = sheet.current.animate(
      [{ clipPath: "inset(0px 0px 0px 0px round 0px)" }, { clipPath: from() }],
      { duration: 300, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" }
    );
    a.onfinish = done;
  }, [from, onClose, reduced, isSheet]);

  // Its own history entry, so back closes it instead of leaving the site.
  useEffect(() => {
    window.history.pushState({ ...(window.history.state || {}), focus: true }, "");
    const pop = () => {
      if (!window.history.state?.focus) shut();
    };
    window.addEventListener("popstate", pop);
    const onKey = (e) => e.key === "Escape" && window.history.back();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("popstate", pop);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [shut]);

  const back = () => {
    if (window.history.state?.focus) window.history.back();
    else shut();
  };

  return (
    <>
    {isSheet && <button type="button" ref={scrim} className="pr-sheet-scrim" aria-label="Close" tabIndex={-1} onClick={back} />}
    <div className={`pr-focus is-${focus.kind}${isSheet ? " is-sheet" : ""}`} ref={sheet} role="dialog" aria-modal="true">
      <button type="button" className="pr-focus-x" onClick={back} aria-label="Close">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>

      {focus.kind === "photo" && <Lights startId={focus.id} />}

      {focus.kind === "letters" && (
        <div className="pr-letters">
          <h2 className="pr-focus-h">What people said</h2>
          {STATEMENTS.map((st) => (
            <figure key={st.id} className="pr-letter">
              <blockquote>{st.text}</blockquote>
              <figcaption>
                <span>{st.attr}</span>
                {st.role}
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {focus.kind === "toolkit" && (
        <div className="pr-toolkit">
          <h2 className="pr-focus-h">My toolkit</h2>
          {[TOOLKIT.then, TOOLKIT.now].map((g) => (
            <div key={g.label} className="pr-tools">
              <p className="pr-tools-label">{g.label}</p>
              <ul>
                {g.items.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          ))}
          {TOOLKIT.lines.map((l) => (
            <p key={l} className="pr-toolkit-p">
              {l}
            </p>
          ))}
        </div>
      )}

      {focus.kind === "projects" && (
        <div className="pr-projects">
          <h2 className="pr-focus-h">Projects</h2>
          <div className="pr-proj-feature">
            {FEATURED.filter((p) => p.slug !== "muesli").map((p) => (
              <button
                key={p.slug}
                type="button"
                className="pr-proj"
                onClick={(e) => {
                  onOpenProject(p.slug, e.currentTarget.querySelector("img")?.getBoundingClientRect());
                  onClose();
                }}
              >
                <img src={p.image} alt="" decoding="async" />
                <span className="pr-proj-name">{p.name}</span>
                {p.blurb && <span className="pr-proj-blurb">{p.blurb}</span>}
              </button>
            ))}
          </div>
          <ul className="pr-proj-more">
            {MORE_WORK.map((p) => (
              <li key={p.slug}>
                <button
                  type="button"
                  onClick={() => {
                    onOpenProject(p.slug);
                    onClose();
                  }}
                >
                  {p.name}
                  <span aria-hidden="true">→</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
    </>
  );
}

/* ── The photographs, on a string of lights ───────────────────────────────
   One photograph at a time, pegged on a wire strung with a bulb for every
   moment. Swipe, or use the arrows: the one you are on swings off the wire
   and the next swings on, its bulb lights, and the words follow it in. */
function Lights({ startId }) {
  const start = Math.max(0, STORY_MOMENTS.findIndex((m) => m.id === startId));
  const [at, setAt] = useState({ i: start, dir: 0 });
  const grab = useRef(null);
  const count = STORY_MOMENTS.length;
  const m = STORY_MOMENTS[at.i];

  const go = useCallback(
    (dir) =>
      setAt((cur) => {
        const i = cur.i + dir;
        return i < 0 || i >= count ? cur : { i, dir };
      }),
    [count]
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  // Warm the next and previous photographs so the swing never waits.
  useEffect(() => {
    [at.i - 1, at.i + 1].forEach((i) => {
      if (STORY_MOMENTS[i]) new Image().src = STORY_MOMENTS[i].image;
    });
  }, [at.i]);

  return (
    <div
      className="pr-lights"
      onPointerDown={(e) => (grab.current = { x: e.clientX, y: e.clientY })}
      onPointerUp={(e) => {
        const g = grab.current;
        grab.current = null;
        if (!g) return;
        const dx = e.clientX - g.x;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - g.y)) go(dx < 0 ? 1 : -1);
      }}
    >
      <h2 className="pr-focus-h pr-lights-h">The story so far</h2>

      {/* The wire: a bulb for every moment, lit up to where you are. */}
      <div className="pr-wire" aria-hidden="true">
        {STORY_MOMENTS.map((x, i) => (
          <i
            key={x.id}
            className={`${i <= at.i ? "is-lit" : ""}${i === at.i ? " is-now" : ""}`}
            style={{ "--y": `${Math.sin((i / (count - 1)) * Math.PI) * 18}px` }}
          />
        ))}
      </div>

      <figure
        key={m.id}
        className={`pr-light${at.dir > 0 ? " from-right" : at.dir < 0 ? " from-left" : ""}`}
        style={{ "--tilt": `${[-2.5, 2, -1.5, 2.5][at.i % 4]}deg` }}
        aria-live="polite"
      >
        <span className="pr-peg" aria-hidden="true" />
        <span className="pr-polaroid">
          <img src={m.image} alt="" decoding="async" draggable="false" />
        </span>
        <figcaption className="pr-focus-copy">
          <span className="pr-focus-year">{m.year}</span>
          <span className="pr-focus-title">{m.title}</span>
          <span className="pr-focus-p">{m.copy}</span>
        </figcaption>
      </figure>

      <div className="pr-lights-nav">
        <button type="button" onClick={() => go(-1)} disabled={at.i === 0} aria-label="Earlier">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <span className="pr-lights-count">
          {at.i + 1} of {count}
        </span>
        <button type="button" onClick={() => go(1)} disabled={at.i === count - 1} aria-label="Later">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   The floor plan — the same house, from above.
   ══════════════════════════════════════════════════════════════════════════ */

/** Explore the room, or see it as a plan. Top right, on every size. */
function ViewToggle({ view, onChange }) {
  return (
    <div className="vt" role="radiogroup" aria-label="View">
      {[
        ["3d", "3D"],
        ["2d", "2D"],
      ].map(([id, label]) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={view === id}
          className={view === id ? "is-on" : ""}
          onClick={() => {
            onChange(id);
            window.scrollTo({ top: 0 });
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/**
 * The questions you can ask her, drifting slowly along the bottom of the
 * screen. Swipe or scroll them and they wait for you; tap one and the
 * conversation opens with it asked.
 */
function AskStrip({ questions, onPick, hidden }) {
  const strip = useRef(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = strip.current;
    if (!el || reduced) return undefined;
    let raf = 0;
    let last = performance.now();
    let hold = 0;
    let pos = el.scrollLeft;
    const tick = (now) => {
      const dt = Math.min(64, now - last);
      last = now;
      const half = el.scrollWidth / 2;
      if (now < hold) {
        pos = el.scrollLeft;
      } else if (half > 0) {
        pos += dt * 0.035;
        if (pos >= half) pos -= half;
        el.scrollLeft = pos;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const wait = () => {
      hold = performance.now() + 2500;
    };
    const stop = () => {
      hold = Infinity;
    };
    el.addEventListener("pointerdown", wait);
    el.addEventListener("touchstart", wait, { passive: true });
    el.addEventListener("wheel", wait, { passive: true });
    el.addEventListener("mouseenter", stop);
    el.addEventListener("mouseleave", wait);
    el.addEventListener("focusin", stop);
    el.addEventListener("focusout", wait);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown", wait);
      el.removeEventListener("touchstart", wait);
      el.removeEventListener("wheel", wait);
      el.removeEventListener("mouseenter", stop);
      el.removeEventListener("mouseleave", wait);
      el.removeEventListener("focusin", stop);
      el.removeEventListener("focusout", wait);
    };
  }, [reduced]);

  const n = questions.length;
  return (
    <div
      className={`ask-strip${hidden ? " is-hidden" : ""}`}
      ref={strip}
      role="group"
      aria-label="Questions you can ask me"
    >
      {/* Twice over, so the drift wraps round without a seam. */}
      {[...questions, ...questions].map((q, i) => (
        <button
          key={i}
          type="button"
          className="ask-pill"
          tabIndex={i < n ? 0 : -1}
          aria-hidden={i >= n || undefined}
          onClick={() => onPick(q)}
        >
          {q}
        </button>
      ))}
    </div>
  );
}

/**
 * The room, laid flat, for anyone who would rather scroll than turn it: her
 * at her desk, then the wall she faces (the work and the medal), then the
 * wall on her left (the photographs, the window and its radio, the letters).
 */
function FlatRoom({ onOpenProject, showAward, ask, show, settled }) {
  const work = FEATURED.filter((p) => p.slug !== "muesli");

  return (
    <div className={`tr fl${settled ? "" : " is-arriving"}`}>
      <header className="tr-head">
        <KolamTurning />
        <h1 className="tr-name">
          <span className="sr-only">Sanjana Venkat, AI Product Designer and Design Engineer</span>
          <span aria-hidden="true">{INTRO.name}</span>
        </h1>
        <p className="tr-role">{INTRO.tagline}</p>
      </header>

      <button type="button" className="fl-her" onClick={ask} aria-label="Ask me anything">
        <img src="/scene/sanjana-floor-poster.webp" alt="" decoding="async" />
      </button>

      {/* ── The wall she faces ───────────────────────────────────────── */}
      <section className="fl-wall" aria-labelledby="fl-work">
        <h2 className="fl-h" id="fl-work">Work</h2>
        <div className="fl-frames">
          {work.map((p) => (
            <button
              key={p.slug}
              type="button"
              className="fl-frame"
              onClick={(e) =>
                onOpenProject(p.slug, e.currentTarget.querySelector("img")?.getBoundingClientRect())
              }
            >
              <span className="fl-frame-art">
                <img src={p.image} alt="" decoding="async" />
              </span>
              <span className="fl-cap">{p.name}</span>
            </button>
          ))}
        </div>
        <div className="fl-row">
          <button type="button" className="fl-medal" onClick={showAward}>
            <span className="fl-medal-art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: medalSvg }} />
            <span>
              <span className="fl-cap">{AWARD.title}</span>
              <span className="fl-sub">{AWARD.event}</span>
            </span>
          </button>
          <button type="button" className="fl-more" onClick={show("projects", null)}>
            All {work.length + MORE_WORK.length} projects
          </button>
        </div>
        <span className="fl-skirting" aria-hidden="true" />
      </section>

      {/* ── The wall on her left ─────────────────────────────────────── */}
      <section className="fl-wall" aria-labelledby="fl-life">
        <h2 className="fl-h" id="fl-life">Life</h2>
        <div className="fl-string">
          <span className="fl-cord" aria-hidden="true" />
          {BOARD_PHOTOS.map((m, i) => (
            <button
              key={m.id}
              type="button"
              className="fl-photo"
              style={{ "--tilt": `${[-4, 3, -2, 4, -3, 2][i % 6]}deg` }}
              aria-label={`${m.year}: ${m.title}`}
              onClick={show("photo", m.id)}
            >
              <span className="fl-peg" aria-hidden="true" />
              <img src={m.image} alt="" decoding="async" />
              <span className="fl-year">{m.year}</span>
            </button>
          ))}
        </div>
        <div className="fl-row">
          <button type="button" className="fl-post" onClick={show("letters", null)}>
            <span className="fl-post-art" aria-hidden="true">
              {[
                [-13, -20],
                [-3, -7],
                [5, 6],
                [14, 19],
              ].map(([tilt, dx]) => (
                <i key={dx} className="fl-slip" style={{ "--tilt": `${tilt}deg`, "--dx": `${dx}px` }} />
              ))}
              <span className="fl-box">
                <span className="fl-slot" />
              </span>
            </span>
            <span className="fl-post-cap">Letters</span>
            <span className="fl-post-sub">From people I've worked with</span>
          </button>
        </div>
        <span className="fl-skirting" aria-hidden="true" />
      </section>

      <footer className="pr-foot">
        <Utils className="pr-utils" />
      </footer>
    </div>
  );
}

/**
 * The conversation, drawn across from the right as a message thread. On a
 * phone it takes the screen; on a desktop it is a panel over the room, which
 * dims behind it.
 */
function ChatPanel({ open, chat, first, onClose, onLeave, variant }) {
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <div className={`rc-chat is-${variant}${open ? " is-on" : ""}`} aria-hidden={!open}>
      <button type="button" className="rc-chat-scrim" aria-label="Close" tabIndex={-1} onClick={onClose} />
      <div className="rc-chat-sheet" role="dialog" aria-label="Ask me anything">
        {open && <Conversation chat={chat} first={first} variant={variant} onClose={onClose} onLeave={onLeave} />}
      </div>
    </div>
  );
}
