// The On icons panel (Matt, 8 Dec): try the fill behind an icon while its device is on (its brightness from black
// through its colour to white, one colour for everything or each device's own, the icon's colour on it) and see, live,
// whether every lit icon passes. It sits on its own page (pages/icon-tint-page.js) beside a phone running Home in dark
// mode, and measures and redraws what's in that phone.
import { TINT_DEFAULTS, readTint, saveTint } from './icon-tint.js';

const NEED = 3; // WCAG 2.2, 1.4.11 Non-text contrast: icons and the parts that show a state, 3:1 against what's next to them

const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const hex = (c) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

// any CSS colour the browser computes (rgb(), color(srgb …), oklab() from a color-mix) as [r, g, b, a], via a canvas
const paint = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
const seen = new Map();
function rgba(css) {
  if (!css || css === 'transparent' || css === 'none') return [0, 0, 0, 0];
  let c = seen.get(css);
  if (c) return c;
  paint.canvas.width = paint.canvas.height = 1;
  paint.clearRect(0, 0, 1, 1);
  paint.fillStyle = '#000';
  paint.fillStyle = css;
  paint.fillRect(0, 0, 1, 1);
  const d = paint.getImageData(0, 0, 1, 1).data;
  c = [d[0], d[1], d[2], d[3] / 255];
  if (seen.size > 400) seen.clear();
  seen.set(css, c);
  return c;
}
const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3]));
// an element's own window's styles (the phone's page is another window)
const gcs = (n) => n.ownerDocument.defaultView.getComputedStyle(n);
const up = (n) => n.parentElement || n.getRootNode()?.host || null;
// a background's gradients at one point on the page (the page's soft washes, a card's sheen): radial and linear ones
// worked out where the icon is; any other kind as the average of its colours
const COLOUR_IN = /(rgba?\([^)]*\)|color\([^)]*\)|hsla?\([^)]*\)|#[0-9a-f]{3,8}\b)/i;
function splitTop(str) {
  const out = []; let depth = 0, from = 0;
  for (let i = 0; i < str.length; i++) {
    if (str[i] === '(') depth++;
    else if (str[i] === ')') depth--;
    else if (str[i] === ',' && !depth) { out.push(str.slice(from, i).trim()); from = i + 1; }
  }
  out.push(str.slice(from).trim());
  return out;
}
const len = (v, ref) => (v.endsWith('%') ? (parseFloat(v) / 100) * ref : parseFloat(v));
const POS = { left: '0%', top: '0%', center: '50%', right: '100%', bottom: '100%' };
function stopsOf(args) {
  const st = args.map((a) => { const m = a.match(COLOUR_IN); return m ? { c: rgba(m[0]), at: a.replace(m[0], '').trim() } : null; }).filter(Boolean);
  st.forEach((x, i) => { x.t = x.at ? parseFloat(x.at) / 100 : st.length > 1 ? i / (st.length - 1) : 0; });
  return st;
}
function along(st, t) {
  if (!st.length) return [0, 0, 0, 0];
  if (t <= st[0].t) return st[0].c;
  for (let i = 1; i < st.length; i++) {
    if (t <= st[i].t) {
      const a = st[i - 1], b = st[i], k = b.t > a.t ? (t - a.t) / (b.t - a.t) : 1;
      const alpha = a.c[3] + (b.c[3] - a.c[3]) * k;
      const rgb = [0, 1, 2].map((j) => (alpha ? (a.c[j] * a.c[3] + (b.c[j] * b.c[3] - a.c[j] * a.c[3]) * k) / alpha : 0));
      return [...rgb, alpha];
    }
  }
  return st[st.length - 1].c;
}
function layerAt(layer, w, h, x, y) {
  const m = layer.match(/^(radial|linear)-gradient\((.*)\)$/s);
  if (!m) {
    const all = (layer.match(new RegExp(COLOUR_IN.source, 'gi')) || []).map(rgba);
    return all.length ? all.reduce((t, c) => t.map((v, i) => v + c[i] / all.length), [0, 0, 0, 0]) : null;
  }
  const args = splitTop(m[2]);
  const head = COLOUR_IN.test(args[0]) && !/\bat\b|^to\b|deg$/.test(args[0]) ? null : args.shift();
  const st = stopsOf(args);
  if (m[1] === 'linear') {
    const dir = head || 'to bottom';
    const deg = /deg$/.test(dir) ? parseFloat(dir) : { 'to bottom': 180, 'to top': 0, 'to right': 90, 'to left': 270 }[dir] ?? 180;
    const r = (deg * Math.PI) / 180, dx = Math.sin(r), dy = -Math.cos(r);
    const L = Math.abs(w * dx) + Math.abs(h * dy);
    return along(st, ((x - w / 2) * dx + (y - h / 2) * dy) / (L || 1) + 0.5);
  }
  const g = (head || '').match(/^(\S+)\s+(\S+)\s+at\s+(\S+)\s+(\S+)$/);
  let rx, ry, cx, cy;
  if (g) { rx = len(g[1], w); ry = len(g[2], h); cx = len(POS[g[3]] || g[3], w); cy = len(POS[g[4]] || g[4], h); }
  else { cx = w / 2; cy = h / 2; rx = Math.hypot(w, h) / 2; ry = rx; } // a plain one: from the middle, about to the corners
  return along(st, Math.hypot((x - cx) / (rx || 1), (y - cy) / (ry || 1)));
}
function gradientAt(img, el, px, py, fixed) {
  if (!img || img === 'none' || !img.includes('gradient')) return null;
  // a fixed background is the window's size and stays put: an icon further down the page is under it wherever it's
  // scrolled to, so it's taken at the nearest point in the window
  const view = el.ownerDocument.defaultView, W = view.innerWidth, H = view.innerHeight;
  const b = fixed ? { left: 0, top: 0, width: W, height: H } : el.getBoundingClientRect();
  if (fixed) { px = Math.min(Math.max(px, 0), W); py = Math.min(Math.max(py, 0), H); }
  const layers = splitTop(img).filter((l) => l !== 'none').map((l) => layerAt(l, b.width, b.height, px - b.left, py - b.top)).filter(Boolean);
  if (!layers.length) return null;
  // the first is on top: lay each on the ones under it
  const out = layers.reduceRight((acc, c) => {
    const a = c[3] + acc[3] * (1 - c[3]);
    return a ? [...[0, 1, 2].map((i) => (c[i] * c[3] + acc[i] * acc[3] * (1 - c[3])) / a), a] : [0, 0, 0, 0];
  }, [0, 0, 0, 0]);
  return out[3] > 0 ? out : null;
}
// what's behind an element at a point: every see-through layer under it laid on the next, down to the page (an
// element's gradients lie over its own colour)
function behind(el, page, px, py) {
  const layers = [];
  for (let n = el; n && n.nodeType === 1; n = up(n)) {
    const cs = gcs(n), g = gradientAt(cs.backgroundImage, n, px, py, cs.backgroundAttachment.startsWith('fixed')), c = rgba(cs.backgroundColor);
    if (g) layers.push(g);
    if (c[3] > 0) layers.push(c);
    if (c[3] >= 0.99 || (g && g[3] >= 0.99)) break;
  }
  return layers.reduceRight((acc, c) => over(c, acc), page);
}
const nameOf = (el) => {
  const row = el.closest('[aria-label],.activityRow,.tfRoomDev,.tfAction,.tfPlug,.tfMoreSwitch');
  const t = row?.getAttribute('aria-label') || row?.querySelector('.tfName,.activityRowTitle,strong,b')?.textContent || row?.textContent || '';
  return t.trim().replace(/\s+/g, ' ').split(',')[0].slice(0, 60) || 'An icon';
};

// every icon on the page whose device is on: a filled one (icon on its fill, fill on its card) or a bare one (a
// summary's, or an area card's device with no fill: icon on its card)
function measure(app) {
  const dark = !app.classList.contains('light');
  const page = rgba(gcs(app).backgroundColor);
  const base = page[3] > 0.99 ? page : dark ? [17, 17, 17] : [250, 248, 245];
  const out = [];
  app.querySelectorAll('.tfIcon').forEach((ic) => {
    if (ic.closest('.hcIconTint')) return;
    const r = ic.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const lit = ic.closest('[data-light]');
    const sum = ic.closest('.tfSum,.hcHeSum');
    const sumLit = sum && /--sum-d/.test(sum.getAttribute('style') || '');
    if (!lit && !sumLit) return;
    const cs = gcs(ic);
    const ink = rgba(cs.color), fill = rgba(cs.backgroundColor);
    const card = behind(up(ic), base, r.left + r.width / 2, r.top + r.height / 2);
    if (fill[3] > 0.5) {
      const f = over(fill, card);
      out.push({ name: nameOf(ic), fill: f, ink: over(ink, f), card, onFill: ratio(over(ink, f), f), onCard: ratio(f, card) });
    } else {
      out.push({ name: nameOf(ic), fill: null, ink: over(ink, card), card, onFill: null, onCard: ratio(over(ink, card), card) });
    }
  });
  return out;
}

const CSS = `
  .hcIconTint{box-sizing:border-box;width:100%;max-width:380px;padding:14px 16px 16px;border-radius:20px;background:var(--card);color:var(--text);
    font:400 13px/1.35 var(--font);box-shadow:var(--hc-hair-all,0 0 0 .5px rgba(0,0,0,.1))}
  .hcItHead{display:flex;align-items:center;gap:8px}
  .hcItHead b{flex:1;font:600 14px/20px var(--font-tile)}
  .hcIconTint h4{margin:14px 0 6px;font:600 12px/16px var(--font-tile);color:var(--muted)}
  .hcItRow{display:grid;grid-template-columns:84px 1fr auto;align-items:center;gap:8px;margin:6px 0}
  .hcItRow>span:first-child{color:var(--muted)}
  .hcItRow input[type=range]{width:100%;margin:0;accent-color:var(--bright)}
  .hcItRow output{min-width:64px;text-align:right;font-variant-numeric:tabular-nums}
  .hcItSeg{display:flex;gap:2px;padding:2px;border-radius:10px;background:var(--tile)}
  .hcItSeg button{flex:1;height:26px;padding:0 8px;border:0;border-radius:8px;background:none;color:var(--text);font:600 12px/1 var(--font-tile);cursor:pointer;white-space:nowrap}
  .hcItSeg button[aria-pressed=true]{background:var(--bright);color:var(--on-bright)}
  .hcItSwatch{position:relative;display:block;width:28px;height:28px;border-radius:8px;overflow:hidden;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--text) 20%,transparent);cursor:pointer}
  .hcItSwatch input{position:absolute;inset:-8px;width:44px;height:44px;border:0;padding:0;cursor:pointer;opacity:0}
  .hcItSwatch.off{background:conic-gradient(#f44336,#ffc107,#4caf50,#03a9f4,#9c27b0,#f44336)}
  .hcIconTint button.hcItBtn{height:30px;padding:0 12px;border:0;border-radius:10px;background:var(--tile);color:var(--text);font:600 13px/1 var(--font-tile);cursor:pointer}
  .hcItVerdict{display:flex;align-items:center;gap:10px;margin-top:12px;padding:10px 12px;border-radius:14px;background:var(--tile)}
  .hcItBadge{flex:none;padding:4px 10px;border-radius:999px;font:700 12px/16px var(--font-tile);color:#fff}
  .hcItBadge.pass{background:#2e7d32}
  .hcItBadge.fail{background:#c62828}
  .hcItChecks{margin:8px 0 0;padding:0;list-style:none}
  .hcItChecks li{display:grid;grid-template-columns:1fr auto auto;gap:8px;align-items:baseline;padding:4px 0}
  .hcItChecks li>span:nth-child(2){font-variant-numeric:tabular-nums;font-weight:600}
  .hcItChecks small{display:block;color:var(--muted);font-size:11px}
  .hcItMark{font-weight:700}
  .hcItMark.pass{color:#2e7d32}
  .hcItMark.fail{color:#c62828}
  #app:not(.light) .hcItMark.pass{color:#66bb6a}
  #app:not(.light) .hcItMark.fail{color:#ef5350}
  .hcItList{display:grid;gap:6px;margin:8px 0 0;padding:0;list-style:none}
  .hcItList li{display:grid;grid-template-columns:36px 1fr auto;gap:10px;align-items:center;padding:6px;border-radius:12px}
  .hcItChip{display:grid;place-items:center;width:36px;height:36px;border-radius:12px}
  .hcItChip i{display:block;width:14px;height:14px;border-radius:50%}
  .hcItList b{display:block;font:600 12px/16px var(--font-tile);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .hcItList small{color:var(--muted);font-size:11px;font-variant-numeric:tabular-nums}
  .hcItFoot{display:flex;gap:6px;margin-top:12px}
  .hcItNote{margin:8px 0 0;color:var(--muted);font-size:11px}`;

const fmt = (r) => (r == null ? '–' : (Math.floor(r * 10) / 10).toFixed(1) + ':1');
const mixText = (m) => (m === 0 ? 'Its colour' : Math.abs(m) + '% ' + (m < 0 ? 'black' : 'white'));
const mark = (ok) => '<span class="hcItMark ' + (ok ? 'pass' : 'fail') + '">' + (ok ? 'Pass' : 'Fail') + '</span>';

// target: app() is the phone's #app (null while it starts), retint() has it draw its lit icons again
export function mountIconTint(container, target) {
  const style = document.createElement('style');
  style.textContent = CSS;
  container.appendChild(style);
  // the values being tried: this page's own copy, saved for the phone (Labs' own pages don't read them)
  const TINT = readTint();
  const box = Object.assign(document.createElement('div'), { className: 'hcIconTint' });
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', 'On icons');

  const seg = (k, a, b, on) => '<div class="hcItSeg" role="group">' +
    '<button type="button" data-seg="' + k + '" data-v="0" aria-pressed="' + !on + '">' + a + '</button>' +
    '<button type="button" data-seg="' + k + '" data-v="1" aria-pressed="' + on + '">' + b + '</button></div>';
  const swatch = (k, value, label) => '<label class="hcItSwatch' + (value ? '' : ' off') + '"' + (value ? ' style="background:' + value + '"' : '') +
    '><input type="color" data-colour="' + k + '" value="' + (value || '#03a9f4') + '" aria-label="' + label + '"></label>';
  const controls = () =>
    '<div class="hcItHead"><b>Fill behind the icon</b></div>' +
    '<div class="hcItRow"><span>Colour</span>' + seg('colour', 'Each device’s', 'One colour', Boolean(TINT.colour)) + swatch('colour', TINT.colour, 'Fill colour') + '</div>' +
    '<div class="hcItRow"><span>Brightness</span><input type="range" min="-100" max="100" step="1" value="' + TINT.mix + '" data-mix aria-label="Fill brightness, from black through its colour to white"><output data-mix-out>' + mixText(TINT.mix) + '</output></div>' +
    '<h4>The icon on it</h4>' +
    '<div class="hcItRow"><span>Colour</span>' + seg('ink', 'Automatic', 'One colour', Boolean(TINT.ink)) + swatch('ink', TINT.ink, 'Icon colour') + '</div>' +
    '<div class="hcItRow"' + (TINT.ink ? ' hidden' : '') + ' data-target-row><span>Reaches</span><input type="range" min="3" max="7" step="0.5" value="' + TINT.target + '" data-target aria-label="Automatic icon colour reaches this contrast on its fill"><output data-target-out>' + TINT.target.toFixed(1) + ':1</output></div>' +
    '<div data-score aria-live="polite"></div>' +
    '<div class="hcItFoot"><button type="button" class="hcItBtn" data-copy>Copy values</button><button type="button" class="hcItBtn" data-reset>Reset</button></div>';

  const draw = () => { box.innerHTML = controls(); score(); };
  let lastScore = '';
  function score() {
    const el = box.querySelector('[data-score]');
    const app = target.app();
    if (!el) return;
    if (!app) { el.innerHTML = '<div class="hcItVerdict"><span>The phone is starting\u2026</span></div>'; lastScore = ''; return; }
    const all = measure(app);
    const filled = all.filter((x) => x.fill), bare = all.filter((x) => !x.fill);
    const worst = (list, k) => list.reduce((m, x) => (x[k] != null && (m == null || x[k] < m[k]) ? x : m), null);
    const wIcon = worst(filled, 'onFill'), wFill = worst(filled, 'onCard'), wBare = worst(bare, 'onCard');
    const checks = [
      wIcon && { label: 'Icon on its fill', sub: 'lowest: ' + wIcon.name, r: wIcon.onFill },
      wFill && { label: 'Fill on its card', sub: 'shows it’s on · lowest: ' + wFill.name, r: wFill.onCard },
      wBare && { label: 'Icons with no fill', sub: 'summaries · lowest: ' + wBare.name, r: wBare.onCard },
    ].filter(Boolean);
    const passing = all.filter((x) => (x.onFill == null || x.onFill >= NEED) && x.onCard >= NEED).length;
    const ok = checks.length && checks.every((c) => c.r >= NEED);
    // each look once (same fill, icon and card), the worst first
    const groups = new Map();
    all.forEach((x) => {
      const k = (x.fill ? hex(x.fill) : '-') + hex(x.ink) + hex(x.card);
      if (!groups.has(k)) groups.set(k, { ...x, n: 0 });
      groups.get(k).n++;
    });
    const low = (x) => Math.min(x.onFill ?? 99, x.onCard);
    const rows = [...groups.values()].sort((a, b) => low(a) - low(b)).slice(0, 8);
    const html = !all.length
      ? '<div class="hcItVerdict"><span>Nothing in the phone is on. Open Home or an area with lights on.</span></div>'
      : '<div class="hcItVerdict"><span class="hcItBadge ' + (ok ? 'pass' : 'fail') + '">' + (ok ? 'Passes' : 'Fails') + '</span><span>' + passing + ' of ' + all.length + ' lit icons reach 3:1</span></div>' +
        '<ul class="hcItChecks">' + checks.map((c) => '<li><span>' + c.label + '<small>' + c.sub + '</small></span><span>' + fmt(c.r) + '</span>' + mark(c.r >= NEED) + '</li>').join('') + '</ul>' +
        '<ul class="hcItList">' + rows.map((x) => '<li style="background:' + hex(x.card) + '"><span class="hcItChip"' + (x.fill ? ' style="background:' + hex(x.fill) + '"' : '') + '><i style="background:' + hex(x.ink) + '"></i></span>' +
          '<span style="color:' + (lum(x.card) > 0.4 ? '#26221e' : '#f5f3f0') + '"><b>' + x.name + (x.n > 1 ? ' +' + (x.n - 1) : '') + '</b><small style="color:inherit;opacity:.75">' +
          (x.fill ? 'icon ' + fmt(x.onFill) + ' · fill ' + fmt(x.onCard) : 'icon ' + fmt(x.onCard)) + '</small></span>' + mark(low(x) >= NEED) + '</li>').join('') + '</ul>' +
        '<p class="hcItNote">WCAG 2.2 · 1.4.11 Non-text contrast: an icon, and a fill that is the only sign a device is on, need 3:1 against what’s next to them. Measured in the phone, in dark mode.</p>';
    if (html !== lastScore) { el.innerHTML = html; lastScore = html; }
  }

  let queued = 0;
  // at most five times a second, so a page that's always moving (a clock, a graph) isn't measured every frame
  const rescore = () => { if (queued) return; queued = setTimeout(() => { queued = 0; score(); }, 200); };
  let retintQueued = 0;
  const apply = () => {
    saveTint(TINT);
    if (retintQueued) return;
    retintQueued = requestAnimationFrame(() => { retintQueued = 0; target.retint(); rescore(); });
  };

  box.addEventListener('input', (ev) => {
    const t = ev.target;
    if (t.matches('[data-mix]')) { TINT.mix = Number(t.value); box.querySelector('[data-mix-out]').textContent = mixText(TINT.mix); apply(); }
    if (t.matches('[data-target]')) { TINT.target = Number(t.value); box.querySelector('[data-target-out]').textContent = TINT.target.toFixed(1) + ':1'; apply(); }
    if (t.matches('[data-colour]')) {
      const k = t.dataset.colour;
      TINT[k] = t.value;
      const sw = t.parentElement; sw.classList.remove('off'); sw.style.background = t.value;
      box.querySelectorAll('[data-seg="' + k + '"]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === '1')));
      if (k === 'ink') box.querySelector('[data-target-row]').hidden = true;
      apply();
    }
  });
  box.addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.seg) {
      const k = b.dataset.seg, on = b.dataset.v === '1';
      TINT[k] = on ? box.querySelector('[data-colour="' + k + '"]').value : '';
      apply(); draw();
    }
    if (b.hasAttribute('data-reset')) { Object.assign(TINT, TINT_DEFAULTS); apply(); draw(); }
    if (b.hasAttribute('data-copy')) {
      navigator.clipboard?.writeText(JSON.stringify(TINT, null, 2)).then(() => { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy values'; }, 1400); }, () => {});
    }
  });

  // the score follows the phone: another page in it, a device turned on or off; and an icon fading to its new colour
  // is measured again once it's there
  const watch = new MutationObserver(rescore);
  const faded = (ev) => { if (/color|background|all/.test(ev.propertyName)) rescore(); };
  let hooked = null;
  const hook = () => {
    const a = target.app();
    if (a === hooked) return;
    watch.disconnect();
    hooked?.removeEventListener('transitionend', faded);
    hooked = a;
    if (a) {
      watch.observe(a, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'style', 'data-light'] });
      a.addEventListener('transitionend', faded);
    }
    lastScore = '';
    rescore();
  };
  draw();
  container.appendChild(box);
  hook();
  return { hook, destroy() { watch.disconnect(); hooked?.removeEventListener('transitionend', faded); clearTimeout(queued); } };
}
