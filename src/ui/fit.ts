/**
 * Text always fits its tile (spec 8.6): on every control, text that is too wide is drawn smaller until
 * it fits, down to 10 px. Controls never wrap (white-space: nowrap in style.css). Display only.
 * On a key the words keep ROOM_PX to the edge, and so does an icon before them, as the pair is centred (L4, Pedro:
 * "Make sure that texts and paddings are ok"; tools/textroom.py measures it).
 */
import { fitSize } from "./logic.ts";
import { DESKTOP_MIN_TEXT_PX, DESKTOP_QUERY } from "./size.ts";

/** Everything that counts as a tile, chip, button, dial or pill, and the sheet titles (bundle 4 review M3). */
export const FIT_CONTROLS = "button, .pill, .dial, .dial .val, .send, .meter, .tile, .sheet h2";

const MIN_PX = 10;
/** The least size of a control's text: the desktop (DT-5) has a floor of its own. */
const minPx = (c: HTMLElement): number => (c.closest(".shell.tablet, .vibes") && matchMedia(DESKTOP_QUERY).matches ? DESKTOP_MIN_TEXT_PX : MIN_PX);
const ROOM_PX = 6;
/** A word that would go under SMALL_PX for that room keeps TIGHT_PX instead: a narrow picker chip stays readable. */
const SMALL_PX = 11.5;
const TIGHT_PX = 4;
/** What draws no box of its own (tabs, the dial, a slider) or shares one (the transport window), and the phone's header
 * and the mode switch, whose keys share the room out by themselves: there the text only stays inside. */
const NO_ROOM = ".tabs *, .shell:not(.tablet) .pager *, .shell:not(.tablet) .hdr *, .modesw *, .pill, .dial, .dial .val, .send, .meter, h2";
const done = new WeakMap<Element, string>();

/** Elements inside `c` (or `c` itself) that hold text directly. */
function leaves(c: Element): HTMLElement[] {
  const out: HTMLElement[] = [];
  const walk = (el: Element): void => {
    // A `display: contents` element has no box, but its words have (Morph's word and its On or Off).
    if (!(el instanceof HTMLElement) || (el.getClientRects().length === 0 && getComputedStyle(el).display !== "contents")) return;
    for (const n of el.childNodes) {
      if (n.nodeType === Node.TEXT_NODE && n.textContent && n.textContent.trim()) {
        out.push(el);
        break;
      }
    }
    for (const ch of el.children) walk(ch);
  };
  walk(c);
  return out;
}

function textRect(el: HTMLElement): DOMRect | null {
  const r = document.createRange();
  r.selectNodeContents(el);
  const b = r.getBoundingClientRect();
  return b.width || b.height ? b : null;
}

/** Whether any text of the control passes its edge, or leaves it less than its room. */
export function overflows(c: HTMLElement, ls: HTMLElement[] = leaves(c), roomPx = ROOM_PX): boolean {
  if (c.scrollWidth > c.clientWidth + 0.5) return true;
  const box = c.getBoundingClientRect();
  const room = c.matches(".rail *") ? 2 : c.matches(NO_ROOM) ? -0.5 : roomPx - 0.05;
  for (const l of ls) {
    if (l !== c && l.scrollWidth > l.clientWidth + 0.5 && getComputedStyle(l).display !== "inline") return true;
    const t = textRect(l);
    if (t && (t.left < box.left - 0.5 || t.right > box.right - room)) return true;
  }
  return false;
}

/**
 * What a control was last fitted for: its size, its class (a chip that turns on is set bolder, so wider)
 * and its text (for a readout that runs, its widest one). Read without walking its tree.
 */
function keyOf(c: HTMLElement): string {
  return `${c.clientWidth}x${c.clientHeight}|${c.className}|${c.querySelector<HTMLElement>(WIDEST)?.dataset.widest ?? c.textContent ?? ""}`;
}

/**
 * A readout that changes while playing starts no fit pass (NO_FIT), so it is fitted for the widest text it can show
 * (`data-widest`), never for the one it shows at that moment: a counter fitted at bar 8 passed its edge at bar 10 with
 * larger text (item 159).
 */
const WIDEST = "[data-widest]";

function fit(c: HTMLElement): void {
  if (done.get(c) === keyOf(c)) return;
  const run = c.querySelector<HTMLElement>(WIDEST);
  const text = run?.firstChild;
  if (!run || !(text instanceof Text)) return fitText(c);
  const shown = text.data;
  text.data = run.dataset.widest ?? shown;
  try {
    fitText(c);
  } finally {
    text.data = shown;
  }
}

function fitText(c: HTMLElement): void {
  const ls = leaves(c);
  for (const l of ls) l.style.fontSize = "";
  if (overflows(c, ls)) {
    const least = minPx(c);
    // The widest text gives way first; then the others, until the control fits. The vibe's name goes after its caption.
    const last = c.classList.contains("vmain") ? "B" : "";
    const order = [...ls].sort((a, b) => Number(a.tagName === last) - Number(b.tagName === last) || (textRect(b)?.width ?? 0) - (textRect(a)?.width ?? 0));
    for (const l of order) {
      const start = parseFloat(getComputedStyle(l).fontSize);
      const px = fitSize(start, (p) => {
        l.style.fontSize = `${p}px`;
        return !overflows(c, ls, p < SMALL_PX ? TIGHT_PX : ROOM_PX);
      }, least);
      l.style.fontSize = `${px}px`;
      if (!overflows(c, ls, px < SMALL_PX ? TIGHT_PX : ROOM_PX)) break;
    }
  }
  done.set(c, keyOf(c));
}

/** The least room between a header key's edge and what stands in it, on the tighter side. */
function headerRoom(h: HTMLElement): number {
  let room = Infinity;
  for (const b of h.querySelectorAll<HTMLElement>(":scope > .btn")) {
    const box = b.getBoundingClientRect();
    const word = textRect(b.querySelector("span") ?? b);
    if (!word) continue;
    const icon = b.querySelector("svg")?.getBoundingClientRect();
    room = Math.min(room, (icon?.width ? icon.left : word.left) - box.left, box.right - word.right);
  }
  return room;
}

const headers = new WeakMap<HTMLElement, string>();
/**
 * L4: the header's icons show only where 8 px are left beside them (6 on a tablet), and the wordmark only where the words
 * stay inside. Measured, so it follows the phone's own text size and the moment the font arrives. Read again only when
 * the row's width or a word's width changes.
 */
function fitHeader(h: HTMLElement): void {
  const key = `${h.clientWidth}|${[...h.querySelectorAll<HTMLElement>(".btn")].map((b) => textRect(b.querySelector("span") ?? b)?.width.toFixed(1)).join()}`;
  if (headers.get(h) === key) return;
  headers.set(h, key);
  delete h.dataset.tight;
  const need = h.closest(".tablet") ? ROOM_PX : 8;
  if (headerRoom(h) < need - 0.05) h.dataset.tight = "icons";
  if (h.dataset.tight && headerRoom(h) < 0.5) h.dataset.tight = "all";
}

/**
 * Fit every control on screen. Cheap when nothing changed: each control remembers the size and text it
 * last fitted, and is only measured again when one of them changes.
 */
export function fitAll(root: ParentNode = document): void {
  for (const h of root.querySelectorAll<HTMLElement>(".hdr")) fitHeader(h);
  for (const c of root.querySelectorAll<HTMLElement>(FIT_CONTROLS)) fit(c);
}

/** Fit the control that holds this readout at once. */
function fitNow(readout: Node): void {
  const c = readout instanceof Element ? readout.closest<HTMLElement>(FIT_CONTROLS) : null;
  if (c) fit(c);
}

let queued = 0;
/** Fit on the next frame (several renders in one frame share one pass). */
export function fitSoon(): void {
  if (queued) return;
  queued = requestAnimationFrame(() => {
    queued = 0;
    fitAll();
  });
}

/**
 * Readouts that change while playing (bar counter, beat lights, record clock) and are sized in CSS to
 * fit: changes inside them do not start a fit pass, so the step clock costs no layout. Only a new `data-widest` does:
 * the bar counter gets one more digit at bar 1000 (item 160).
 */
export const NO_FIT = "[data-nofit]";

function worthFitting(records: MutationRecord[]): boolean {
  return records.some((r) => {
    const el = r.target instanceof Element ? r.target : r.target.parentElement;
    return !el || !el.closest(NO_FIT);
  });
}

/** Fit now and after every change to the page (any component's render) and every resize. */
export function startFit(root: HTMLElement): () => void {
  const mo = new MutationObserver((records) => {
    // Before the frame is drawn, so the counter's fourth digit is never seen past its edge.
    for (const r of records) if (r.attributeName === "data-widest") fitNow(r.target);
    if (worthFitting(records)) fitSoon();
  });
  mo.observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class", "data-widest"] });
  window.addEventListener("resize", fitSoon);
  fitSoon();
  return () => {
    mo.disconnect();
    window.removeEventListener("resize", fitSoon);
  };
}
