// The On icons lab (Matt, 8 Dec: "separate this concept testing… into being like in mobile view, and dark mode, only…
// a separate page"): a phone running Home in dark mode, and beside it the panel that tries the fill behind a lit icon
// and scores it. The phone is Labs itself at phone width (?embed: no floating phone in it; ?theme=dark: dark whatever
// the setting; ?tint: the only page that takes the values being tried), so it can be used like the real thing.
import { mountIconTint } from '../icon-tint-panel.js';

const PHONE = { w: 390, h: 844 }; // an iPhone's screen, in points (as the floating phone)
const BAR = 50; // its status bar, round the camera

const CSS = `
  .hcItPage{display:flex;flex-wrap:wrap;align-items:flex-start;gap:var(--ha-space-6);padding:0 0 var(--ha-space-8)}
  .hcItIntro{margin:0 0 var(--ha-space-6);color:var(--muted);font:400 14px/1.4 var(--font);max-width:640px}
  .hcItDevice{flex:none;border-radius:calc(48px * var(--s) + 8px);background:#0b0b0b;padding:var(--ha-space-2);box-shadow:inset 0 0 0 1px #3a3a3a,0 0 0 1px #000}
  .hcItScreen{position:relative;overflow:hidden;width:calc(${PHONE.w}px * var(--s));height:calc(${PHONE.h}px * var(--s));border-radius:calc(48px * var(--s));background:#090909}
  .hcItScreen iframe{position:absolute;top:calc(${BAR}px * var(--s));left:0;width:${PHONE.w}px;height:${PHONE.h - BAR}px;border:0;transform:scale(var(--s));transform-origin:0 0;background:#090909}
  .hcItIsland{position:absolute;z-index:2;top:calc(11px * var(--s));left:50%;width:calc(120px * var(--s));height:calc(34px * var(--s));margin-left:calc(-60px * var(--s));border-radius:99px;background:#000;pointer-events:none}
  .hcItSide{flex:1 1 320px;min-width:0;max-width:380px}`;

export function renderIconTint(page, { head, root }) {
  const app = root.getElementById('app');
  app.classList.add('hcNoPhone'); // this page has its own phone: the floating one stands aside
  const src = location.origin + location.pathname + '?embed=1&theme=dark&tint=1';
  page.innerHTML = '<style>' + CSS + '</style>' + head('On icons lab') +
    '<p class="hcItIntro">Home on a phone, in dark mode. Try the fill behind an icon while its device is on, and the icon on it; the score checks every lit icon in the phone. Only this phone shows what you try here.</p>' +
    '<div class="hcItPage">' +
      '<div class="hcItDevice"><div class="hcItScreen"><span class="hcItIsland"></span><iframe title="Home on a phone, dark mode"></iframe></div></div>' +
      '<div class="hcItSide"></div>' +
    '</div>';
  const device = page.querySelector('.hcItDevice'), frame = page.querySelector('iframe');
  // as tall as the window allows, under the page's title
  const fit = () => device.style.setProperty('--s', Math.max(0.5, Math.min(0.9, (innerHeight - 200) / PHONE.h)).toFixed(3));
  fit();
  addEventListener('resize', fit);
  const labs = () => { try { return frame.contentWindow?.__hcLabs || null; } catch (_e) { return null; } };
  const panel = mountIconTint(page.querySelector('.hcItSide'), { app: () => labs()?.app || null, retint: () => labs()?.retint() });
  // the phone's page starts after it loads: watch it once it's there
  let wait = 0;
  const until = () => { panel.hook(); if (!labs()) wait = setTimeout(until, 250); };
  frame.addEventListener('load', until);
  frame.src = src;
  return () => {
    clearTimeout(wait);
    removeEventListener('resize', fit);
    panel.destroy();
    app.classList.remove('hcNoPhone');
  };
}
