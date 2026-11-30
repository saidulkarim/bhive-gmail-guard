/** Visual-only Matrix decoding. Gmail's original text and markup stay intact. */
const MASK = 'bhive-gg-matrix-mask';
const HOST = 'bhive-gg-matrix-host';
const REVEALED = 'bhive-gg-matrix-revealed';
const CANVAS = 'bhive-gg-matrix-canvas';
const GROUP_REVEALED = 'bhive-gg-group-revealed';
const GROUP_READY = 'bhive-gg-group-ready';
const GLYPHS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZアイウエオカキクケコサシスセソタチツテト';
const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const DURATION = 720;
const MAX_GLYPHS = 4500;
const MAX_CANVAS_EDGE = 2200;
const LABEL = 'a[href*="#label/"],a[href*="#label%2F"]';
const TEXT = `.bog,.y2,h2.hP,.a3s,.yW [email],.yW .zF,.yW .yP,.gD,.go,.g2,.g6 [email],${LABEL}`;

type Glyph = {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  font: string;
  color: string;
  direction: CanvasDirection;
  cipher: string;
};
type Decoder = {
  text: HTMLElement;
  canvas: HTMLCanvasElement;
  signature: string;
  geometry: string;
  paint: (progress: number, shuffle: boolean) => void;
  conceal: () => void;
  reveal: () => void;
  dispose: () => void;
};
type Group = {
  root: Element;
  targets: Set<Element>;
  decoders: Set<Decoder>;
  hovered: boolean;
  ready: boolean;
  start: number;
  frame: number;
};
const groups = new Map<Element, Group>();
const decoders = new Map<HTMLElement, Decoder>();
const owners = new Map<Element, Group>();
let hoverAllowed = false;
let pointer: { x: number; y: number } | null = null;
let activeGroup: Group | undefined;

function groupAt(element: Element | null): Group | undefined {
  for (let node = element; node; node = node.parentElement) {
    const group = groups.get(node);
    if (group) return group;
  }
  return undefined;
}
function setActive(next: Group | undefined): void {
  if (activeGroup !== next) {
    if (activeGroup) conceal(activeGroup);
    activeGroup = next;
  }
  if (next) begin(next);
}
function reconcilePointer(): void {
  const hit = pointer ? document.elementFromPoint(pointer.x, pointer.y) : null;
  setActive(hoverAllowed ? groupAt(hit) : undefined);
}
function trackPointer(event: PointerEvent): void {
  if (event.pointerType === 'touch') return;
  pointer = { x: event.clientX, y: event.clientY };
  reconcilePointer();
}
document.addEventListener('pointermove', trackPointer, { capture: true, passive: true });
document.addEventListener('pointerover', trackPointer, { capture: true, passive: true });
document.addEventListener(
  'pointerout',
  (event) => {
    if (event.relatedTarget === null) {
      pointer = null;
      setActive(undefined);
    }
  },
  true,
);
window.addEventListener('blur', () => {
  pointer = null;
  setActive(undefined);
});

function hoverRoot(target: Element): Element {
  const row = target.closest('tr.zA');
  if (row) return row;
  if (target.matches(LABEL)) return target.closest('.aim') ?? target;
  const main = target.closest('[role="main"]');
  if (
    main &&
    main.querySelector('.a3s') &&
    target.closest('.a3s,.gE,.gH,.gK,.gD,.go,.g2,.g6,.hb,h2.hP,.aQH,.aZo')
  ) {
    // Use the reading pane, including its subject and all expanded messages.
    const pane = target.closest('.if');
    return pane && pane.querySelector('.a3s') && pane.querySelector('h2.hP') ? pane : main;
  }
  return target;
}

function randomGlyph(): string {
  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)] ?? '0';
}

function geometry(text: HTMLElement): string {
  const r = text.getBoundingClientRect();
  // A scroll-relative signature makes long message canvases rebuild when scrolling.
  return [r.width, r.height, Math.max(0, -r.left), Math.max(0, -r.top), innerWidth, innerHeight]
    .map(Math.round)
    .join(':');
}

function measure(
  text: HTMLElement,
  origin: DOMRect,
  left: number,
  top: number,
  width: number,
  height: number,
): Glyph[] {
  const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const glyphs: Glyph[] = [];
  const right = origin.left + left + width;
  const bottom = origin.top + top + height;
  const x0 = origin.left + left;
  const y0 = origin.top + top;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement;
    if (
      !parent ||
      parent.closest(
        'script,style,noscript,[aria-hidden="true"],input,textarea,[contenteditable="true"]',
      )
    )
      continue;
    const style = getComputedStyle(parent);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    // Skip offscreen text nodes before measuring individual graphemes.
    range.selectNodeContents(node);
    const block = range.getBoundingClientRect();
    if (block.right <= x0 || block.left >= right || block.bottom <= y0 || block.top >= bottom)
      continue;
    for (const part of segmenter.segment(node.textContent ?? '')) {
      if (/^\s+$/u.test(part.segment)) continue;
      range.setStart(node, part.index);
      range.setEnd(node, part.index + part.segment.length);
      const r = range.getBoundingClientRect();
      if (
        r.width <= 0 ||
        r.height <= 0 ||
        r.right <= x0 ||
        r.left >= right ||
        r.bottom <= y0 ||
        r.top >= bottom
      )
        continue;
      glyphs.push({
        text: part.segment,
        x: r.left - x0,
        y: r.top - y0,
        width: r.width,
        height: r.height,
        font: `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`,
        color: style.color,
        direction: style.direction === 'rtl' ? 'rtl' : 'ltr',
        cipher: randomGlyph(),
      });
      if (glyphs.length >= MAX_GLYPHS) return glyphs;
    }
  }
  return glyphs;
}

function createDecoder(text: HTMLElement): Decoder | null {
  const bounds = text.getBoundingClientRect();
  if (bounds.width < 1 || bounds.height < 1) return null;
  // Render only the visible portion of long emails, but reveal the entire DOM at completion.
  const left = Math.max(0, -bounds.left - 60);
  const top = Math.max(0, -bounds.top - 60);
  const width = Math.min(MAX_CANVAS_EDGE, bounds.width - left, innerWidth + 120);
  const height = Math.min(MAX_CANVAS_EDGE, bounds.height - top, innerHeight + 120);
  if (width < 1 || height < 1) return null;
  const glyphs = measure(text, bounds, left, top, width, height);
  if (!glyphs.length) return null;
  const canvas = document.createElement('canvas');
  canvas.className = CANVAS;
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  const pad = 3;
  const w = Math.ceil(width) + pad * 2;
  const h = Math.ceil(height) + pad * 2;
  canvas.width = Math.ceil(w * scale);
  canvas.height = Math.ceil(h * scale);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  canvas.style.left = '0px';
  canvas.style.top = '0px';
  text.classList.add(HOST);
  text.append(canvas);
  const origin = canvas.getBoundingClientRect();
  canvas.style.left = `${bounds.left + left - origin.left - pad}px`;
  canvas.style.top = `${bounds.top + top - origin.top - pad}px`;
  ctx.setTransform(scale, 0, 0, scale, pad * scale, pad * scale);
  ctx.textBaseline = 'middle';
  function paint(progress: number, shuffle: boolean): void {
    if (!ctx) return;
    ctx.clearRect(-pad, -pad, w, h);
    const count = Math.floor(progress * glyphs.length);
    for (let i = 0; i < glyphs.length; i++) {
      const g = glyphs[i];
      const decoded = i < count;
      if (shuffle && !decoded && Math.random() < 0.24) g.cipher = randomGlyph();
      ctx.font = decoded
        ? g.font
        : `${Math.max(9, Math.min(g.height * 0.78, 18))}px Consolas, monospace`;
      ctx.fillStyle = decoded ? g.color : '#39ff78';
      ctx.direction = g.direction;
      ctx.textAlign = 'center';
      ctx.fillText(
        decoded ? g.text : g.cipher,
        g.x + g.width / 2,
        g.y + g.height / 2,
        Math.max(1, g.width),
      );
    }
  }
  const result: Decoder = {
    text,
    canvas,
    signature: text.textContent ?? '',
    geometry: geometry(text),
    paint,
    conceal() {
      text.classList.remove(REVEALED);
      text.classList.add(MASK);
      canvas.hidden = false;
      paint(0, false);
    },
    reveal() {
      canvas.hidden = true;
      text.classList.remove(MASK);
      text.classList.add(REVEALED);
    },
    dispose() {
      canvas.remove();
      text.classList.remove(MASK, HOST, REVEALED);
    },
  };
  result.conceal();
  return result;
}

function stop(group: Group): void {
  if (group.frame) cancelAnimationFrame(group.frame);
  group.frame = 0;
}
function finish(group: Group): void {
  stop(group);
  group.ready = true;
  for (const decoder of group.decoders) decoder.reveal();
  for (const target of group.targets) target.classList.add(GROUP_REVEALED);
  group.root.classList.add(GROUP_READY);
}
function conceal(group: Group): void {
  stop(group);
  group.ready = false;
  group.hovered = false;
  group.root.classList.remove(GROUP_READY);
  for (const target of group.targets) target.classList.remove(GROUP_REVEALED);
  for (const decoder of group.decoders) decoder.conceal();
}
function begin(group: Group): void {
  if (!hoverAllowed || group.hovered) return;
  group.hovered = true;
  group.start = performance.now();
  if (reducedMotion.matches || !group.decoders.size) {
    finish(group);
    return;
  }
  let last = -Infinity;
  const tick = (now: number): void => {
    group.frame = 0;
    if (!group.hovered || !hoverAllowed || !group.root.isConnected) {
      conceal(group);
      return;
    }
    const progress = Math.min(1, (now - group.start) / DURATION);
    if (progress >= 1 || reducedMotion.matches) {
      finish(group);
      return;
    }
    if (now - last >= 1000 / 30) {
      for (const decoder of group.decoders) decoder.paint(Math.max(0, progress), true);
      last = now;
    }
    group.frame = requestAnimationFrame(tick);
  };
  group.frame = requestAnimationFrame(tick);
}
function removeDecoder(text: HTMLElement): void {
  const decoder = decoders.get(text);
  if (!decoder) return;
  owners.get(text)?.decoders.delete(decoder);
  decoder.dispose();
  decoders.delete(text);
}
function disposeGroup(group: Group): void {
  conceal(group);
  if (activeGroup === group) activeGroup = undefined;
  for (const target of group.targets) {
    if (target instanceof HTMLElement) removeDecoder(target);
    owners.delete(target);
  }
  groups.delete(group.root);
}

/** Manage a single hover region for each row, reading pane or label. */
export function syncHoverRegions(targets: ReadonlySet<Element>, allow: boolean): void {
  const changed = hoverAllowed !== allow;
  hoverAllowed = allow;
  const wanted = new Map<Element, Set<Element>>();
  for (const target of targets) {
    const root = hoverRoot(target);
    let set = wanted.get(root);
    if (!set) {
      set = new Set();
      wanted.set(root, set);
    }
    set.add(target);
  }
  // Remove old ownership before creating new groups (Gmail reuses DOM elements).
  for (const group of groups.values()) {
    const next = wanted.get(group.root);
    if (!next) {
      disposeGroup(group);
      continue;
    }
    for (const target of group.targets)
      if (!next.has(target)) {
        if (target instanceof HTMLElement) removeDecoder(target);
        target.classList.remove(GROUP_REVEALED);
        group.targets.delete(target);
        owners.delete(target);
      }
    if (changed || !group.targets.size) conceal(group);
  }
  for (const [root, next] of wanted) {
    let group = groups.get(root);
    if (!group) {
      const g: Group = {
        root,
        targets: new Set(),
        decoders: new Set(),
        hovered: false,
        ready: false,
        start: 0,
        frame: 0,
      };
      groups.set(root, g);
      group = g;
    }
    for (const target of next) {
      group.targets.add(target);
      owners.set(target, group);
      if (group.ready) target.classList.add(GROUP_REVEALED);
    }
  }
}

export function clearMatrixDecode(): void {
  for (const text of decoders.keys()) removeDecoder(text);
}
export function clearHoverRegions(): void {
  for (const group of groups.values()) disposeGroup(group);
  hoverAllowed = false;
}

/** Reconcile canvases, then start one synchronized animation per hovered group. */
export function syncMatrixDecode(
  roots: ReadonlySet<Element>,
  enabled: boolean,
  allowHover: boolean,
): void {
  if (!enabled) {
    clearMatrixDecode();
    for (const group of groups.values()) if (group.hovered && !group.ready) finish(group);
  } else {
    for (const [text, decoder] of decoders) {
      const group = owners.get(text);
      const changedText = decoder.signature !== text.textContent;
      if (group && changedText && group.hovered) conceal(group);
      if (
        !roots.has(text) ||
        !group ||
        !decoder.canvas.isConnected ||
        changedText ||
        (!group.hovered && decoder.geometry !== geometry(text))
      )
        removeDecoder(text);
    }
    for (const target of roots) {
      if (
        !(target instanceof HTMLElement) ||
        decoders.has(target) ||
        !target.matches(TEXT) ||
        !target.textContent?.trim() ||
        target.matches('input,textarea,[contenteditable="true"]') ||
        target.querySelector('input,textarea,[contenteditable="true"],iframe,object,embed')
      )
        continue;
      const group = owners.get(target);
      if (!group) continue;
      const r = target.getBoundingClientRect();
      if (
        r.bottom < 0 ||
        r.top > innerHeight ||
        r.right < 0 ||
        r.left > innerWidth ||
        decoders.size >= 180
      )
        continue;
      const decoder = createDecoder(target);
      if (!decoder) continue;
      decoders.set(target, decoder);
      group.decoders.add(decoder);
      if (group.ready) decoder.reveal();
      else if (group.hovered)
        decoder.paint(
          Math.max(0, Math.min(1, (performance.now() - group.start) / DURATION)),
          false,
        );
    }
  }
  if (allowHover) reconcilePointer();
  else setActive(undefined);
}
