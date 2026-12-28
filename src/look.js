// HomeCore settings → Appearance → Cards and background (Matt, 9 Nov): the cards' colour and opacity, the background
// (the theme's, a colour, or an image of your own) and the stroke: the system's or round every card, its width, colour
// and opacity (Matt, 11 Nov: 100% fully seen, card opacity never touches it). Then Style: monochrome, pixel icons and
// square corners. Text follows by itself:
// in the cards it turns light or dark for what's under it (the card's colour, over the background when the card lets it
// through); on the background it does the same for the background's colour or the image's brightness.
// Kept in this browser (the floating phone follows straight away); Reset goes back to the theme.
import { pixelIcons } from './pixel-icons.js';

const KEY = 'homecore-demo-look', IMG_KEY = 'homecore-demo-look-image';
/* each card's background on or off (Matt, 15 Dec: "turn it on and off the summary card background. And the schedule background…
   each individual thing's background"): Home's cards and an area page's; on, the card colour at the cards' opacity and the
   card's words; off, clear, the page's words on it and no line round it. The start is how they're drawn now */
const CARD_BGS = [
  ['bgSums', 'Summaries', '#homeView .tfDashBarRow .tfDash-bar', false],
  ['bgFavs', 'Favourites', '#homeView .tfDash-favs', true],
  ['bgSched', 'Schedule', '#homeView .tfDash-sched', false],
  ['bgAreas', 'Areas', '#homeView .tfDashTiles>.tfRoomTile', true],
  ['bgWx', 'Weather', '#homeView .tfDash-wx', true],
  ['bgEnergy', 'Energy', '#homeView .tfDash-energy', true],
  ['bgAreaCards', 'An area’s cards', '#homeView>.grid>.card', true],
];
const BLANK = { card: null, opacity: 55, bgOver: false, bg: 'dynamic', gradient: 'dawn', bgColour: null, stroke: null, strokeOpacity: null, imgLum: null,
  strokes: 'system', strokeWidth: 1, mono: false, icons: 'standard', iconMono: false, corners: 'round', dashOnly: false,
  // (15 Dec) pop-ups: their colour (null: the theme's) and opacity; the primary and secondary colours (null: the theme's);
  // the icons Full, Monochrome or One colour (iconOne), and a line round each (0, 1 or 2)
  popColour: null, popOpacity: 100, primary: null, secondary: null, iconMode: 'full', iconOne: null, iconStroke: 0, iconStrokeColour: null,
  // (15 Dec) the summaries' and info icons' chip: its white fill, glow and shadow (0–100); the text colour (null: automatic)
  infoFill: 17, infoGlow: 70, infoShadow: 10, infoTint: 50, // (the white at the summaries' icons' tops, its wash and lit edge, 15 Dec: 50 as drawn, 0 none, 100 twice) // (fill 55 to 17: 70% less white, Matt, 15 Dec) textColour: null,
  // (15 Dec) tiles in a card and tiles on their own: a background (null: as now) and a line round them (0, 1 or 2; its colour null: the theme's line)
  tileInBg: null, tileInStroke: 0, tileInStrokeColour: null, tileOutBg: null, tileOutStroke: 0, tileOutStrokeColour: null,
  // (15 Dec) the words on each thing whose colour can be picked (null: automatic, light or dark to suit what's under them)
  cardText: null, pageText: null, popText: null, primaryText: null, secondaryText: null, tileInText: null, tileOutText: null,
  // (15 Dec) the icons' own chips, by kind: the summaries' (their colour; fill, glow and shadow are infoFill/Glow/Shadow), the
  // ones in cards and tiles that can't be pressed, and the ones that can; colour null: as designed, fill null: as designed
  ...Object.fromEntries(CARD_BGS.map(([k, , , on]) => [k, on])),
  iconSumInk: null, iconStillInk: null, iconPressInk: null, // (15 Dec) each kind's icon colour; null: automatic
  iconOnFill: null, iconOnInk: null, iconOnGlow: 0, iconOnShadow: null, // (15 Dec) icons while their device is on: the device colour's fill (null: 100, as drawn), icon, glow, shadow
  iconSumBg: null, iconStillBg: null, iconStillFill: null, iconStillGlow: 0, iconStillShadow: null, iconPressBg: null, iconPressFill: null, iconPressGlow: 0, iconPressShadow: null }; // (shadows null: as drawn, 50)
/* what each Style setting changes, on the page (Matt, 15 Dec: "a button… like an arrow and it takes me to and it highlights
   what a card is"): the arrow beside a setting's name finds these on the open page, brings the first into view and
   outlines them all for a moment */
const SHOW = (() => {
  const cards = '#homeView :is(.card,.wbCard,.wbGroup)', inCard = '#homeView :is(.card,.tfRoomTile) :is(.activityRow,.tfRoomDev,.tfAction)', own = '#homeView :is(.tfRoomTile,.tfActions>.tfAction)';
  return {
    'Override the theme': '#homeView', Background: '#homeView',
    Cards: cards, Strokes: cards, 'Stroke width': cards, 'Stroke opacity': cards,
    ...Object.fromEntries(CARD_BGS.map(([, label, sel]) => [label, sel])),
    'Primary colour': '#homeView :is(.primary,.hcAddBtn,.switch,.tfBar,.themeChoice>[aria-pressed="true"],.tfSeg>[aria-pressed="true"])',
    'Secondary colour': '#homeView :is(.hcBtn,.hcLeCancel)', 'Text colour': '#homeView :is(.tfDashTitle,.settingsTitle,.activityTitle)',
    'Pop-up colour': ':is(.tfMore,.hcSumsPop,.modal,.sheet)', 'Pop-up opacity': ':is(.tfMore,.hcSumsPop,.modal,.sheet)',
    'Background in a card': inCard, 'Stroke in a card': inCard, 'Background on its own': own, 'Stroke on its own': own,
    Icons: '#homeView .tfIcon', 'Icon colour': '#homeView .tfIcon', 'Icon stroke': '#homeView .tfIcon', 'Icon stroke colour': '#homeView .tfIcon',
    'Summary icons': '#homeView :is(.tfSum .tfIcon,.tfRoomIcon,.tfAreaIcon)', 'Icons in cards and tiles': '#homeView div.tfIcon:not(.tfSum *)',
    'Icons you can press, off': '#homeView :is(button.tfIcon,.tfRoomDev>span.tfIcon):not(.on,[data-light]):not(:is(.on,[data-light]) *):not(.tfRoomIcon)',
    'Icons you can press, on': '#homeView .tfIcon:is(.on[data-light],[data-light],.on[data-light] *):not(.tfSum *)',
    Corners: '#homeView :is(.card,.tfAction)',
  };
})();
// which values each Style row puts back to the start with its own Reset
const RESETS = {
  ...Object.fromEntries(CARD_BGS.map(([k, label]) => [label, [k]])),
  Cards: ['card', 'opacity', 'cardText'], 'Override the theme': ['bgOver'], Background: ['bg', 'gradient', 'bgColour', 'pageText'], Strokes: ['strokes', 'stroke'],
  'Stroke width': ['strokeWidth'], 'Stroke opacity': ['strokeOpacity'], 'Pop-up colour': ['popColour', 'popText'], 'Pop-up opacity': ['popOpacity'],
  'Background in a card': ['tileInBg', 'tileInText'], 'Stroke in a card': ['tileInStroke', 'tileInStrokeColour'], 'Background on its own': ['tileOutBg', 'tileOutText'], 'Stroke on its own': ['tileOutStroke', 'tileOutStrokeColour'],
  'Primary colour': ['primary', 'primaryText'], 'Secondary colour': ['secondary', 'secondaryText'], 'Text colour': ['textColour'], 'Summary icons': ['iconSumBg', 'iconSumInk', 'infoFill', 'infoTint', 'infoGlow', 'infoShadow'],
  'Icons in cards and tiles': ['iconStillBg', 'iconStillInk', 'iconStillFill', 'iconStillGlow', 'iconStillShadow'], 'Icons you can press, off': ['iconPressBg', 'iconPressInk', 'iconPressFill', 'iconPressGlow', 'iconPressShadow'],
  'Icons you can press, on': ['iconOnFill', 'iconOnInk', 'iconOnGlow', 'iconOnShadow'],
  Colour: ['mono'], Icons: ['icons'], 'Icon colour': ['iconMode', 'iconOne', 'iconMono'], 'Icon stroke': ['iconStroke'], 'Icon stroke colour': ['iconStrokeColour'],
  Corners: ['corners'], 'Dashboards only': ['dashOnly'],
};
// a setting saved before 11 Nov: transparency, turned round; and before 26 Nov the theme's background was the start, now
// the dynamic one is (Matt, 26 Nov: "by default make the background… dynamic… to the person's time zone")
const migrate = (v) => {
  if (v.strokeClear != null && v.strokeOpacity == null) v.strokeOpacity = 100 - v.strokeClear; delete v.strokeClear;
  if (!v.dyn26) { if (!v.bg || v.bg === 'theme') v.bg = 'dynamic'; v.dyn26 = true; }
  // since 15 Dec the background follows the theme unless Override the theme is on: kept on for a gradient, colour or
  // image picked before then, off for the start (Dynamic) and the theme's own
  if (v.bgOver == null) v.bgOver = !['dynamic', 'theme'].includes(v.bg);
  // since 15 Dec the cards' opacity starts at what Home draws them at, 55% (Matt: "this… should be showing as 80% or whatever
  // it is now… so we can actually put it up to 100% fully"); the old start, 100, meant untouched
  if (!v.op15) { if (v.opacity == null || v.opacity === 100) v.opacity = 55; v.op15 = true; }
  if (!['full', 'mono', 'one'].includes(v.iconMode)) v.iconMode = v.iconMono ? 'mono' : 'full';
  v.iconMono = v.iconMode === 'mono';
  return v;
};
/* soft gradient backgrounds (no grain since 4 Dec, Matt: "remove the grain"; first asked for 26 Nov: "a couple of very soft gradients themed backgrounds
   as defaults… lots of dark textures… grainy"): three washes and the ground under them. Dynamic picks one by the time of
   day where you are: Dawn 5 to 8, Day 8 to 17, Dusk 17 to 21, Night after */
const GRADS = {
  dawn: { name: 'Dawn', c: ['#f1cbb6', '#d7c0dc', '#c1d1e3'], g: '#e2ccd0' },
  day: { name: 'Day', c: ['#cddfee', '#ebe0cb', '#bcd5e0'], g: '#d8e0e3' },
  dusk: { name: 'Dusk', c: ['#e0b3a0', '#a596b8', '#6c7593'], g: '#ae9fae', light: true },
  night: { name: 'Night', c: ['#2d3556', '#3f3556', '#141a2b'], g: '#252a3e', light: true },
};
/* following the theme (Matt, 15 Dec: "when you change the dark light dynamic theme, it changes the background too"): a light
   theme has the day's sky (dawn or dusk at those hours), a dark one the night's (dusk at dusk) */
const themeGrad = (light) => { const g = dynGrad(); return light ? (g === 'night' ? 'day' : g) : (g === 'dusk' ? 'dusk' : 'night'); };
const dynGrad = () => { const h = new Date().getHours(); return h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 21 ? 'dusk' : 'night'; };
const gradBg = (k) => { const { c, g } = GRADS[k]; return 'radial-gradient(120% 90% at 8% 0%,' + c[0] + ',transparent 62%),radial-gradient(110% 90% at 100% 18%,' + c[1] + ',transparent 60%),radial-gradient(120% 100% at 45% 110%,' + c[2] + ',transparent 66%),' + g; };
const INK = { dark: ['#26221e', '#6a625a'], light: ['#d9d9d9', '#969696'] };
// everything painted in the card colour (every rule with background: var(--card), --card2, --modal or --group-bg), so
// the text in any of them follows the card; Settings' .card is only a wrapper on the background, so it doesn't count
const SURFACES = [
  '.card:not(#settingsView .card)', '.panel', '.workoutPanel', '.tfAction', '.wbCard', '.tfMore', '.tfMoreSideInner', '.tfMoreActions>.activityRow',
  '.tfBoardMenu', '.tfTrayInner', '.tfTrayTuck', '.tfMiniPhone', '.tfPhoneBlock', '.tfFavHide', '.hcDrawerPanel', '.hcSumsPop', '.hcMoreMenu',
  '.hcMapCard', '.hcPin', '.hcMap .maplibregl-ctrl-group', '#settingsView .toggleList', '#settingsView .integrationList', '#settingsView .helpSteps',
  '.setupGroup', '.modal', '.modalStatic', '.sheet', '.confirmCard', '.nextCard', '.upcomingCard',
].join(',');
// and what's painted in the page colour though it sits in or over cards: the wide popups and the floating phone's
// screen; their text follows the page. (#hcPageInk.hcA.hcB matches nothing: it only lifts the rule
// to the same weight as the cards' one, which has an id and two classes in it, so this one, coming after, wins)
// the settings page keeps the theme's cards, so its controls always read (Matt, 11 Nov); the Style tab's preview doesn't
const SCOPE = ':where(:not(#settingsView *):not(.hcStylePanel *),.hcLookPreview *)'; // (and not the Style panel's controls, 15 Dec)
// the pop-ups: more-info, the summaries' and menus' pop-ups, dialogs and sheets (15 Dec: their own colour and opacity)
const POPS = ['.tfMore', '.tfMoreSideInner', '.hcSumsPop', '.hcMoreMenu', '.hcHomeMenu', '.tfBoardMenu', '.modal', '.modalStatic', '.sheet', '.confirmCard', '.hcSecDialog', '.hcDrawerPanel'].join(',');
const HA_BLUE = '#03a9f4';
// light or dark text for a colour that's filled (a button), whichever reads better
const onFill = (hex) => { const l = lum(hexRgb(hex)); return (1.05 / (l + 0.05)) >= 3 ? '#ffffff' : '#26221e'; };
const ON_PAGE = ['#hcPageInk.hcA.hcB', '.tfMore.wide', '.tfMorePair.over .tfMore.wide+.tfMoreSide .tfMoreSideInner', '.tfPhoneScreen'].join(',');

const read = (k, fallback) => { try { return localStorage.getItem(k) ?? fallback; } catch (_e) { return fallback; } };
const write = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch (_e) { return false; } };
const hexRgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const rgbHex = (rgb) => '#' + rgb.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const parseColour = (s) => { const m = String(s).match(/[\d.]+/g) || []; if (s.trim().startsWith('#')) return [...hexRgb(s.trim()), 1]; return [+m[0] || 0, +m[1] || 0, +m[2] || 0, m[3] == null ? 1 : +m[3]]; };
const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const mix = (a, b, t) => a.map((v, i) => v * (1 - t) + b[i] * t);
// light text on dark, dark text on light: whichever reads better
const inkFor = (l) => ((l + 0.05) / (lum(hexRgb(INK.dark[0])) + 0.05) > (lum(hexRgb(INK.light[0])) + 0.05) / (l + 0.05) ? INK.dark : INK.light);
// one card's own colour (Edit card, Matt, 20 Nov): its text, quieter text and tiles for that colour at that opacity over
// the background, as the cards' are worked out above
export const cardInk = (card, a, ground) => {
  const [text, muted] = inkFor(lum(mix(ground, card, a))), tile = mix(card, hexRgb(text), 0.07);
  return { text, muted, tile: 'rgba(' + tile.map(Math.round).join(',') + ',' + +Math.max(a, 0.6).toFixed(3) + ')' };
};
export { parseColour, hexRgb, rgbHex };

export function mountLook(root, { toast }) {
  const app = root.getElementById('app');
  let s = { ...BLANK }, img = null;
  try { s = migrate({ ...BLANK, ...JSON.parse(read(KEY, '{}')) }); } catch (_e) { /* the theme */ }
  img = read(IMG_KEY, null);
  if (s.bg === 'image' && !img) s.bg = 'theme';
  // a page held to one theme (?theme=dark: the On icons lab's phone) has that theme's own background, not a sky or photo
  if (new URLSearchParams(location.search).has('theme')) Object.assign(s, { bgOver: true, bg: 'theme' });
  // the background in use: the one picked with Override the theme on, else the theme's sky
  const bgOf = () => (s.bgOver ? s.bg : 'follow');
  const gradOf = () => { const b = bgOf(); return b === 'follow' ? themeGrad(app.classList.contains('light')) : b === 'dynamic' ? dynGrad() : b === 'gradient' ? (GRADS[s.gradient] ? s.gradient : 'dawn') : null; };
  const style = document.createElement('style');
  root.appendChild(style);
  const extra = document.createElement('style'); // pop-ups, the primary and secondary colours, the icons' colour and line
  root.appendChild(extra);
  function extras(t, ground) {
    const rgba = (c, al) => 'rgba(' + c.map(Math.round).join(',') + ',' + +al.toFixed(3) + ')';
    let css = '';
    if (s.popColour || s.popOpacity < 100) {
      const pop = s.popColour ? hexRgb(s.popColour) : t.card.slice(0, 3), a = s.popOpacity / 100, [text, muted] = inkFor(lum(mix(ground, pop, a))), tile = mix(pop, hexRgb(text), 0.07);
      // the pop-up's own fill (not --card, which the tiles inside it are painted in), its words and buttons to suit
      css += '#app#app#app#app.hcDemo :is(' + POPS + '){background-color:' + rgba(pop, a) + '!important;--text:' + text + '!important;--muted:' + muted + '!important;--tile:' + rgba(tile, Math.max(a, 0.6)) + '!important;color:var(--text)!important' +
        (a < 1 ? ';-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px)' : '') + '}';
    }
    if (s.primary) {
      const P = s.primary, ink = onFill(P);
      css += '#app#app.hcDemo{--primary:' + P + ';--color-accent-primary:' + P + ';--color-border-focus:' + P + ';--focus:' + P + ';--ha-blue:' + P + ';--bright:' + P + ';--segment-fill:' + P + ';--slider-fill:' + P + ';--on-bright:' + ink + '}' +
        '#app#app .switch.on{background:' + P + '}' +
        '#app#app :is(.tfTrayAdd.hcAddBtn,.tfMoreDots.hcMorePageIcons button[aria-selected="true"],.hcMorePower.on:not(.tfMore *)){background:' + P + ';color:' + ink + '}';
    }
    if (s.secondary) css += '#app#app.hcDemo{--secondary:' + s.secondary + '}#app#app.hcDemo :is(.hcBtn,.hcLeCancel){background:' + s.secondary + ';color:' + onFill(s.secondary) + '}';
    if (s.iconMode === 'one') {
      // every lit icon in the one colour: its chip a soft tint of it, the icon a deeper shade (an icon that's off keeps the text's)
      const X = s.iconOne || HA_BLUE, deep = 'color-mix(in srgb,' + X + ' 72%,#000)';
      css += '#app#app.hcDemo :is([style*="--light-soft"],[style*="--sum-d"],[style*="--bare-d"]){--light-soft:color-mix(in srgb,' + X + ' 40%,#fff)!important;--light-ink:' + deep + '!important;--sum-d:' + X + '!important;--sum-l:' + deep + '!important;--bare-d:' + X + '!important;--bare-l:' + deep + '!important}';
    }
    /* the icons' chips, by kind (Matt, 15 Dec: "icon controls for the summaries icons, … icons that don't have any interaction
       with them but are part of a larger card or tile, and then… the interactable icons"): a colour, how much of it (fill), a
       soft light round it (glow) and a shade under it; dark mode the same, quieter. The summaries' start as a faint white
       chip, and the icons that open more info share it until the pressable icons are changed */
    {
      const f2 = (x) => +x.toFixed(3);
      const shade = (G, S, edge) => 'box-shadow:inset 0 1px 0 rgba(255,255,255,' + f2(edge) + '),0 1px 2px rgba(0,0,0,' + f2(S * 0.5) + '),0 3px 10px rgba(0,0,0,' + f2(S * 0.6) + '),0 2px 12px rgba(255,255,255,' + f2(G) + ')';
      const fillOf = (hex, F, dark) => (hex ? 'rgba(' + hexRgb(hex).join(',') + ',' + f2(F) + ')' : 'color-mix(in srgb,var(--hc-icon) ' + Math.round(F * 100) + '%,transparent)') + (dark ? '' : '');
      // (an area's own icon, on its card and its page, the summaries' too: Matt, 15 Dec, "the area icons should be the same as summary icons")
      const AREA_ICON = '.tfRoomIcon,.tfAreaIcon';
      const SUM = ':is(#homeView .tfSum:not([data-summary="alerts"]) .tfIcon,.hcLookPreview .tfSum:not([data-summary="alerts"]) .tfIcon,.tfIcon[data-more],.tfIcon[data-sec-more],.tfRoomDev>span.tfIcon,' + AREA_ICON + ')';
      // the summaries' (and, until changed, the info icons'): white unless a colour's picked
      {
        const F = s.infoFill / 100, G = s.infoGlow / 100, S = s.infoShadow / 100, rgb = s.iconSumBg ? hexRgb(s.iconSumBg).join(',') : '255,255,255';
        // the white at its top (Matt, 15 Dec: "a little white tint at the top… turn that up or down"): its own amount
        const T = (s.infoTint ?? 50) / 50; // (1 as drawn)
        const chip = (fill, tint, glow, edge) => 'background-color:rgba(' + rgb + ',' + f2(fill) + ')!important;background-image:linear-gradient(180deg,rgba(255,255,255,' + f2(tint) + '),rgba(255,255,255,0))!important;' + shade(glow, S, edge);
        // (Matt, 15 Dec: "turned the top tint down to 0 and I can still clearly see it": the lit edge along the top is part of it too)
        css += '#app#app.house.light ' + SUM + '{' + chip(F, Math.min(1, F * 0.8 * T), G, Math.min(1, (0.4 + F) * T)) + '}' + '#app#app.house:not(.light) ' + SUM + '{' + chip(s.iconSumBg ? F : F * 0.18, Math.min(1, F * 0.8 * 0.18 * T), G * 0.12, Math.min(1, (0.08 + F * 0.25) * T)) + '}';
        // the summaries' icons: their own colours, unless one's picked (the climate one drawn in it too, not its gradient)
        if (s.iconSumInk) css += '#app#app#app#app.house ' + SUM + '{color:' + s.iconSumInk + '!important}#app#app#app.house .tfSum .tfIcon svg :is(path,circle,rect):not(mask *){fill:currentColor!important}';
      }
      // the still ones (a reading's, a row's) and the pressable ones (on and off, and those that open more info): only what's changed
      /* (Matt, 15 Dec: "I can't see the icon itself, just… the background. So we need to be able to change the background and
         the icon"): an icon colour picked colours every icon of the kind, on ones too; else, on a chip colour picked that
         mostly shows, the icon at rest turns light or dark to suit it */
      /* a chip's shading (Matt, 15 Dec: "they seem to have a default shadow set, even though everything's set to… 0%"): the
         lit line along its top and the faint shade along its foot are part of it; 50 is how it's drawn, 0 takes it all off,
         over 50 a shade under it too; the glow, a soft light round it */
      const chipShade = (glow, shadow) => {
        const k = (shadow ?? 50) / 50, drop = Math.max(0, k - 1), g = (glow || 0) / 100;
        return 'box-shadow:inset 0 1px 0 rgba(255,255,255,' + f2(Math.min(1, 0.0375 * k)) + '),inset 0 -1px 0 color-mix(in srgb,currentColor ' + f2(3 * k) + '%,transparent),inset 0 -3px 6px color-mix(in srgb,currentColor ' + f2(3.5 * k) + '%,transparent),' +
          '0 1px 2px rgba(0,0,0,' + f2(0.12 * drop) + '),0 3px 10px rgba(0,0,0,' + f2(0.16 * drop) + '),0 2px 12px rgba(255,255,255,' + f2(g) + ')';
      };
      const kind = (sel, rest, bg, fill, glow, shadow, ink) => {
        let out = '';
        if (bg || fill != null) { const F = (fill ?? 100) / 100; out += '#app#app#app.house ' + rest + '{background-color:' + fillOf(bg, F) + '!important}'; if (bg && F >= 0.5 && !ink) out += '#app#app#app.house ' + rest + '{color:' + inkFor(lum(hexRgb(bg)))[0] + '!important}'; }
        if (ink) out += '#app#app#app#app.house ' + sel + '{color:' + ink + '!important;--light-ink:' + ink + '!important;--bare-d:' + ink + '!important;--bare-l:' + ink + '!important}';
        if (glow || shadow != null) out += '#app#app#app.house ' + sel + '{' + chipShade(glow, shadow) + '!important}';
        return out;
      };
      const STILL = ':is(div.tfIcon,.activityRowIcon):not(.tfSum *):not(' + AREA_ICON + ')';
      const PRESS = ':is(button.tfIcon,.tfRoomDev>span.tfIcon):not(' + AREA_ICON + ')';
      css += kind(STILL, STILL + ':not(.on,[data-light]):not(:is(.on,[data-light]) *)', s.iconStillBg, s.iconStillFill, s.iconStillGlow, s.iconStillShadow, s.iconStillInk) +
        kind(PRESS, PRESS + ':not(.on,[data-light]):not(:is(.on,[data-light]) *)', s.iconPressBg, s.iconPressFill, s.iconPressGlow, s.iconPressShadow, s.iconPressInk);
      /* while a device is on (Matt, 15 Dec: "when something is on, it's currently displaying as that full background. So we
         need… when in use and when not in use"): how much of its colour fills the chip (100 as drawn, 0 none), the icon's
         colour (the device's own unless one's picked), a glow in the device's colour, and a shade */
      {
        const ON = '.tfIcon:is(.on[data-light],[data-light],.on[data-light] *):not(.tfSum *):not(' + AREA_ICON + ')';
        if (s.iconOnFill != null) css += '#app#app#app#app.house ' + ON + '{background:color-mix(in srgb,var(--light-soft,var(--hc-icon)) ' + s.iconOnFill + '%,transparent)!important}';
        if (s.iconOnInk) css += '#app#app#app#app.house ' + ON + '{color:' + s.iconOnInk + '!important;--light-ink:' + s.iconOnInk + '!important}';
        if (s.iconOnGlow || s.iconOnShadow != null) {
          // (lit: its top line brighter, as drawn; the glow in the device's colour)
          const k = (s.iconOnShadow ?? 50) / 50, drop = Math.max(0, k - 1);
          css += '#app#app#app#app.house ' + ON + '{box-shadow:inset 0 1px 0 rgba(255,255,255,' + f2(Math.min(1, 0.1375 * k)) + '),inset 0 -1px 0 color-mix(in srgb,currentColor ' + f2(3 * k) + '%,transparent),inset 0 -3px 6px color-mix(in srgb,currentColor ' + f2(3.5 * k) + '%,transparent),' +
            '0 1px 2px rgba(0,0,0,' + f2(0.12 * drop) + '),0 3px 10px rgba(0,0,0,' + f2(0.16 * drop) + '),0 2px 14px color-mix(in srgb,var(--light-soft,#fff) ' + (s.iconOnGlow || 0) + '%,transparent)!important}';
        }
      }
    }
    // the text (15 Dec: "give me text control color too"): one colour everywhere, its quieter words the same a little clear
    if (s.textColour) css += '#app#app.hcDemo,#app#app.hcDemo :where(:not(.hcStylePanel,.hcStylePanel *)){--text:' + s.textColour + '!important;--muted:color-mix(in srgb,' + s.textColour + ' 68%,transparent)!important}';
    /* tiles (Matt, 15 Dec: "a tile stroke when it's inside the card and… outside the card, a tile background when in a card
       and… when not in a card"): in a card, the rows of Favourites, the summaries and a card's list, an area card's device
       tiles and the tiles in a pop-up; on their own, the area page's tiles and Home's area tiles. A background brings its own
       words, light or dark to suit */
    {
      const SURF = ':is(.card:not([data-house-pane]>.card),.tfRoomTile,.tfMore,.hcSumsPop,.hcPvPop)'; // (not the settings page's own wrapper round the preview)
      const IN = SURF + ' :is(.activityRow,.tfRoomDev,.tfAction)', OUT = '.tfAction:not(' + SURF + ' *)';
      const line = (c) => (c ? c : rgba(t.line.slice(0, 3), Math.max(t.line[3], 0.3)));
      const tile = (sel, bg, w, c) => {
        let out = '';
        if (bg) { const [text, muted] = inkFor(lum(hexRgb(bg))); out += '#app#app#app#app.hcDemo ' + sel + '{background-color:' + bg + '!important;--text:' + text + ';--muted:' + muted + ';color:var(--text)}'; }
        if (w) out += '#app#app.hcDemo ' + sel + '{outline:' + w + 'px solid ' + line(c) + '!important;outline-offset:-' + w + 'px}';
        return out;
      };
      css += tile(IN, s.tileInBg, s.tileInStroke, s.tileInStrokeColour) + tile(OUT, s.tileOutBg, s.tileOutStroke, s.tileOutStrokeColour);
    }
    {
      CARD_BGS.forEach(([k, , sel, start]) => {
        if (s[k] === start) return; // as drawn
        const where = '#app#app#app.hcDemo' + (sel.startsWith('#homeView>.grid') ? '.hcAreaHome' : '.tfOverview') + ':not(.tfEditing) ' + sel;
        css += s[k]
          ? where + '{background-color:color-mix(in srgb,var(--card) ' + s.opacity + '%,transparent)!important;box-shadow:var(--hc-hair-all)!important;--text:' + (s.cardText || 'var(--color-text-primary)') + '!important;--muted:var(--color-text-muted)!important;--title:var(--text)!important;--tile:var(--color-bg-tile)!important;color:var(--text)!important}'
          : where + '{background:transparent!important;box-shadow:none!important;outline:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;--text:inherit!important;--muted:inherit!important;--tile:inherit!important;--title:var(--text)!important;color:var(--text)!important}';
      });
    }
    /* the words on each (Matt, 15 Dec: "everywhere where I can change the background color on something, I should be able to
       change the text color that lives on top of it"): the page's, the cards', the pop-ups', the buttons' and the tiles' */
    {
      // (n #app's: the pop-ups' and tiles' outweigh the cards', which have an id inside them; --title too, a title's own colour)
      const words = (sel, c, n = 2) => (c ? '#app'.repeat(n) + '.hcDemo ' + sel + '{--text:' + c + '!important;--title:' + c + '!important;--muted:color-mix(in srgb,' + c + ' 68%,transparent)!important;color:var(--text)!important}' : '');
      if (s.pageText) css += words('', s.pageText).replace('#app#app.hcDemo {', '#app#app.hcDemo{') + '#app#app.hcDemo :is(' + SURFACES + '){--text:var(--color-text-primary);--muted:var(--color-text-muted)}'; // (the cards keep their own words)
      css += words(':is(' + SURFACES + ')', s.cardText) + words(':is(' + POPS + ')', s.popText, 4);
      const SURF = ':is(.card:not([data-house-pane]>.card),.tfRoomTile,.tfMore,.hcSumsPop,.hcPvPop)';
      css += words(SURF + ' :is(.activityRow,.tfRoomDev,.tfAction)', s.tileInText, 4) + words('.tfAction:not(' + SURF + ' *)', s.tileOutText, 4);
      if (s.primaryText) css += '#app#app.hcDemo{--on-bright:' + s.primaryText + '}#app#app :is(.primary,.tfTrayAdd.hcAddBtn,.tfMoreDots.hcMorePageIcons button[aria-selected="true"],.hcMorePower.on:not(.tfMore *),.themeChoice>[aria-pressed="true"]){color:' + s.primaryText + '!important}';
      if (s.secondaryText) css += '#app#app.hcDemo :is(.hcBtn,.hcLeCancel){color:' + s.secondaryText + '!important}';
    }
    if (s.iconStroke) {
      // its own colour (15 Dec: "add an icon stroke color"), or the cards' stroke colour, or the theme's line
      const own = s.iconStrokeColour, line = own ? hexRgb(own) : s.stroke ? hexRgb(s.stroke) : t.line.slice(0, 3), lineA = own ? 1 : s.strokeOpacity != null ? s.strokeOpacity / 100 : Math.max(t.line[3], 0.3);
      css += '#app#app.hcDemo :is(.tfIcon,.activityRowIcon,.tfAreaIcon,.tfRoomIcon,.wbChip){outline:' + s.iconStroke + 'px solid ' + rgba(line, lineA) + ';outline-offset:-' + s.iconStroke + 'px}';
    }
    extra.textContent = css;
  }

  // the theme's own colours, as the light or dark theme has them now
  const theme = () => {
    const cs = getComputedStyle(app);
    return { card: parseColour(cs.getPropertyValue('--color-bg-card')), ground: parseColour(cs.getPropertyValue('--color-bg-ground')), line: parseColour(cs.getPropertyValue('--color-line')), tile: parseColour(cs.getPropertyValue('--color-bg-tile') || cs.getPropertyValue('--color-bg-card')) };
  };
  const opChanged = () => s.opacity !== BLANK.opacity;
  const changed = () => s.card || opChanged() || bgOf() !== 'theme' || s.stroke || s.strokeOpacity != null || s.strokes === 'all';

  function apply() {
    const t = theme(), on = changed(), bg = bgOf();
    app.classList.toggle('hcLook', Boolean(on));
    style2();
    if (!on) { style.textContent = ''; app.classList.remove('hcGroundDark'); extras(t, t.ground.slice(0, 3)); draw(); return; }
    // (at the start, 55, the cards are as designed: solid in the card colour, Home's drawn at 55%; moved, every card at that)
    const card = s.card ? hexRgb(s.card) : t.card.slice(0, 3), a = opChanged() ? s.opacity / 100 : 1;
    const grad = gradOf(), ground = grad ? hexRgb(GRADS[grad].g) : bg === 'colour' && s.bgColour ? hexRgb(s.bgColour) : t.ground.slice(0, 3);
    const groundLum = bg === 'image' && s.imgLum != null ? s.imgLum : lum(ground);
    extras(t, ground);
    app.classList.toggle('hcGroundDark', groundLum < 0.1); // a dark ground: the menu's icons and the page's words lighter (27 Nov)
    // what the card looks like over the background, for its text
    const seen = bg === 'image' && s.imgLum != null ? lum(card) * a + s.imgLum * (1 - a) : lum(mix(ground, card, a));
    // the page's own words white at dusk and at night (Matt, 26 Nov: "at a time like this… in-between… white text")
    const [text, muted] = inkFor(seen), [pageText, pageMuted] = grad && GRADS[grad].light ? ['#ffffff', 'rgba(255,255,255,.78)'] : inkFor(groundLum);
    const tile = mix(card, hexRgb(text), 0.07);
    // tiles on the page itself (a page's search and buttons): from the background, or see-through over an image
    const pageTile = bg === 'image' ? (pageText === INK.dark[0] ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.35)') : rgbHex(mix(ground, hexRgb(pageText), 0.07));
    const line = s.stroke ? hexRgb(s.stroke) : t.line.slice(0, 3), lineA = s.strokeOpacity != null ? s.strokeOpacity / 100 : t.line[3];
    const rgba = (c, al) => 'rgba(' + c.map(Math.round).join(',') + ',' + +al.toFixed(3) + ')';
    // the look's rules hold on every page, or (Dashboards only) on the house page and area pages; the preview always
    const ON = '#app.hcDemo.hcLook:not(.hcLookOff)', PV = '#app.hcDemo.hcLook .hcLookPreview';
    const both = (sel) => ON + ' ' + sel + SCOPE + ',' + PV + ' ' + sel;
    style.textContent =
      ON + '{--card:' + rgba(card, a) + ';--group-bg:' + rgba(card, a) + ';--line:' + rgba(line, lineA) + ';--lineb:' + rgba(line, lineA) + ';' +
        (bg !== 'theme' ? '--bg:' + rgbHex(ground) + ';--page:' + rgbHex(ground) + ';--text:' + pageText + ';--muted:' + pageMuted + ';--tile:' + pageTile + ';color:var(--text);' : '') + '}' +
      (bg === 'image' && img ? ON + ' .shell{background-image:url("' + img + '");background-size:cover;background-position:center;background-attachment:fixed}' +
        ON + ' .hcRail{background:transparent;-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px)}' : '') +
      both(':is(' + SURFACES + ')') + '{--text:' + text + ';--muted:' + muted + ';--tile:' + rgba(tile, Math.max(a, 0.6)) + ';color:var(--text)}' +
      ON + ' :is(' + ON_PAGE + '){--text:' + pageText + ';--muted:' + pageMuted + (bg !== 'theme' ? ';--tile:' + pageTile : '') + ';color:var(--text)}' +
      // frosted while there's any card at all; at 0% it's clear
      (a < 1 && a > 0 ? both(':is(' + SURFACES + ')') + '{-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px)}' : '') +
      // the settings page: the theme's card, line and text; the preview: the look again
      '#app.hcDemo.hcLook :is(#settingsView,.hcStylePanel){--card:var(--color-bg-card);--group-bg:var(--color-bg-card);--line:var(--color-line);--lineb:var(--color-line)}' +
      '#app.hcDemo.hcLook :is(#settingsView,.hcStylePanel) :is(.toggleList,.integrationList,.helpSteps){--text:var(--color-text-primary);--muted:var(--color-text-muted);--tile:var(--color-bg-tile);color:var(--text)}' +
      '#app.hcDemo.hcLook #settingsView .hcLookPreview{--card:' + rgba(card, a) + ';--group-bg:' + rgba(card, a) + ';--line:' + rgba(line, lineA) + ';--lineb:' + rgba(line, lineA) +
        (bg !== 'theme' ? ';--bg:' + rgbHex(ground) + ';--page:' + rgbHex(ground) : '') + '}' +
      (bg === 'image' && img ? '#app.hcDemo.hcLook .hcLookPreview{background-image:url("' + img + '");background-size:cover;background-position:center;background-attachment:fixed}' : '') +
      // a gradient: the page's, under its own sky on the Weather page, and the preview's
      (grad ? ON + ':not(.tfWeatherOpen) .shell{background:' + gradBg(grad) + ';background-attachment:fixed}' + ON + ' .hcRail{background:transparent}' +
        '#app.hcDemo.hcLook .hcLookPreview{background:' + gradBg(grad) + '}' : '') +
      // every card's own line, drawn over whatever the system gives it; edit mode's outline and a focus ring come first
      // (one card being edited shows the lines as they'll be)
      // (important, and two #app's: Home turns its cards' outlines off, and that won over All cards; Matt, 15 Dec: "I don't
      // see the changes reflected in the overview page")
      (s.strokes === 'all' ? '#app#app.hcDemo.hcLook:is(:not(.tfEditing),.hcCardEditing):not(.hcLookOff) :is(' + SURFACES + ')' + SCOPE + ':not(:focus-visible),' + PV + ' :is(' + SURFACES + '):not(:focus-visible){outline:' + s.strokeWidth + 'px solid ' + rgba(line, lineA) + '!important;outline-offset:-' + s.strokeWidth + 'px!important}' +
        // not round what has no card behind it: Home's summaries and Schedule, their words on the background (Matt, 15 Dec)
        CARD_BGS.filter(([k]) => !s[k]).map(([, , sel]) => '#app#app#app.hcDemo:not(.tfEditing) ' + sel + '{outline:none!important}').join('') +
        // the Weather page's squares share one rounded box (a group): the line round the box, not round each square inside it
        // (Matt, 15 Dec: "something funny happens to the stroke on the weather page")
        '#app#app#app#app.hcDemo.hcLook:not(.hcLookOff) .wbGroup .wbCard{outline:none!important}' +
        '#app#app#app#app.hcDemo.hcLook:not(.hcLookOff) .wbGroup{outline:' + s.strokeWidth + 'px solid ' + rgba(line, lineA) + '!important;outline-offset:-' + s.strokeWidth + 'px!important}' : '');
    /* Home's see-through cards (Favourites, the areas, Weather, Energy): their words worked out for how they're really drawn,
       at 55% (or the opacity picked) over the background, not as if solid (Matt, 15 Dec: on the darkest gradient the areas'
       words came up dark while Favourites' and the titles were light) */
    if (!s.cardText) {
      const ha = opChanged() ? s.opacity / 100 : 0.55;
      const seenHome = bg === 'image' && s.imgLum != null ? lum(card) * ha + s.imgLum * (1 - ha) : lum(mix(ground, card, ha));
      // on a dark ground (the darkest gradients, a dark colour or picture) their words are the page's, light, as its titles are
      const darkGround = (grad && GRADS[grad].light) || groundLum < 0.1;
      const [ht, hm] = darkGround ? [pageText, pageMuted] : inkFor(seenHome);
      style.textContent += '#app#app.hcDemo.hcLook.tfOverview:not(.hcLookOff) #homeView :is(.tfDashTiles>.tfRoomTile,.tfDash-favs,.tfDash-wx,.tfDash-energy){--text:' + ht + '!important;--muted:' + hm + '!important;--title:' + ht + '!important;color:var(--text)!important}';
    }
    // the cards' opacity moved: Home's cards at it too, not their own 55% on top
    if (opChanged()) style.textContent += '#app#app.hcDemo.tfOverview #homeView :is(.tfDashTiles>.tfRoomTile,.tfDash-favs,.tfDash-wx,.tfDash-energy){background-color:var(--card)!important}';
    draw();
  }
  // Style: grey all over (the whole page, photos and art too), square corners and pixel icons
  const docStyle = document.createElement('style');
  docStyle.textContent = 'html.hcMono{filter:grayscale(1)}';
  // off a dashboard with Dashboards only, monochrome greys just the preview
  document.head.appendChild(docStyle);
  // square: no rounding anywhere, whatever a rule asks for (three #app's outweigh every rule that sets a radius)
  const squareStyle = document.createElement('style');
  squareStyle.textContent = [':not(.hcLookOff)', ':not(.hcLookOff) :not(#settingsView *)', ' .hcLookPreview *'].flatMap((x) => (x.includes(' ') ? [x, x + '::before', x + '::after'] : [x]))
    .map((x) => '#app#app#app.hcSquare' + x).join(',') + '{border-radius:0!important}' +
    // the icons grey, on their own (the settings page's own keep their colour; the preview's follow)
    '#app.hcIconMono:not(.hcLookOff) .tfIcon' + SCOPE + ',#app.hcIconMono .hcLookPreview .tfIcon{filter:grayscale(1)}' +
    '#app.hcMonoPreview .hcLookPreview{filter:grayscale(1)}';
  root.appendChild(squareStyle);
  let wasSquare = null;
  // a dashboard: the house page or an area page (not the weather page, a page like Map or Devices, or settings)
  const onDashboard = () => Boolean(root.getElementById('homeView')?.classList.contains('active')) && !root.getElementById('settingsView')?.classList.contains('active') &&
    !app.classList.contains('hcOnPage') && !app.classList.contains('tfWeatherOpen');
  const lookOff = () => s.dashOnly && !onDashboard();
  function style2() {
    const off = lookOff();
    app.classList.toggle('hcLookOff', off);
    document.documentElement.classList.toggle('hcMono', s.mono && !off);
    app.classList.toggle('hcMonoPreview', s.mono && off);
    app.classList.toggle('hcSquare', s.corners === 'square');
    app.classList.toggle('hcIconMono', s.iconMode === 'mono');
    pixelIcons(root, s.icons === 'pixel', off ? '.hcLookPreview' : '');
    // the sun's band follows the corners
    if (wasSquare !== null && wasSquare !== (s.corners === 'square')) dispatchEvent(new Event('hc-look-corners'));
    wasSquare = s.corners === 'square';
  }
  const save = () => { write(KEY, JSON.stringify(s)); apply(); };

  // the controls, as a group in Appearance
  const look = root.querySelector('[data-house-pane="style"] > .card');
  if (look) {
    // each setting's own Reset, beside its name while it's changed (Matt, 15 Dec: "add a reset to each of the things you can change")
    const reset = (title) => (RESETS[title] ? '<button class="pill hcRowReset" type="button" data-look-reset-keys="' + RESETS[title].join(',') + '" aria-label="Reset ' + title + '" hidden>Reset</button>' : '');
    /* what a setting does sits behind an (i) beside its name, not under it (Matt, 15 Dec: "remove the descriptive text. And
       place it under a… icon like we have in the other fields"): Labs' own (i) and its popover (test-focus.js opens any
       button with data-info-text) */
    const INFO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11,9H13V7H11M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M11,17H13V11H11V17Z"/></svg>';
    const attrText = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    const info = (title, status) => (status ? '<button class="hcInfoBtn" type="button" aria-expanded="false" aria-label="About ' + attrText(title) + '" data-info-title="' + attrText(title) + '" data-info-text="' + attrText(status) + '">' + INFO + '</button>' : '');
    const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5,17.59L15.59,7H9V5H19V15H17V8.41L6.41,19L5,17.59Z"/></svg>';
    const showOn = (title) => (SHOW[title] ? '<button class="hcInfoBtn hcShowBtn" type="button" data-look-show-on="' + attrText(title) + '" aria-label="Show ' + attrText(title) + ' on the page" title="Show on the page">' + ARROW + '</button>' : '');
    const row = (title, status, control, attr = '') => '<div class="toggleRow"' + attr + '><div><span class="hcRowHead"><strong>' + title + '</strong>' + info(title, status) + showOn(title) + reset(title) + '</span></div>' + control + '</div>';
    const swatch = (k, label) => '<label class="hcSwatch"><input type="color" data-look="' + k + '" aria-label="' + label + '"></label>';
    const choice = (k, label, opts) => '<div class="themeChoice" role="group" aria-label="' + label + '">' + opts.map(([v, t]) => '<button class="wxLayoutBtn" type="button" data-look-pick-' + k.toLowerCase() + '="' + v + '">' + t + '</button>').join('') + '</div>';
    // HomeCore's slider (the light tile's bar, Matt, 11 Nov), its value on the left
    const range = (k, label) => '<span class="hcRangeWrap"><span class="hcRangeValue" data-look-value="' + k + '"></span>' +
      '<span class="tfBar pos hcLookBar" role="slider" tabindex="0" aria-label="' + label + '" aria-valuemin="0" aria-valuemax="100" data-look-bar="' + k + '"><i></i></span></span>';
    // a row's controls side by side under its name: a choice and the colour that goes with it
    // Theme or a colour of your own (k null is the theme's)
    const mode = (k, label, first = 'Theme') => '<div class="themeChoice" role="group" aria-label="' + label + '"><button class="wxLayoutBtn" type="button" data-look-mode="' + k + '" data-v="theme">' + first + '</button><button class="wxLayoutBtn" type="button" data-look-mode="' + k + '" data-v="colour">Colour</button></div>';
    // the words on it: automatic, or one colour (beside each background that can be picked)
    const textPick = (k, label) => '<span class="hcTextPick"><span class="hcTextPickLabel">Text</span>' + mode(k, label, 'Automatic') + swatch(k, label) + '</span>';
    // an icon kind: its chip's colour, then fill, glow and shadow, each named
    const named = (label, ctl) => '<span class="hcNamedCtl"><span class="hcTextPickLabel">' + label + '</span>' + ctl + '</span>';
    const iconKind = (bg, fill, glow, shadow, label, ink, tint) => pair(named('Colour', mode(bg, label + ' colour') + swatch(bg, label + ' colour')), named('Icon', mode(ink, label + ' icon colour', 'Automatic') + swatch(ink, label + ' icon colour')), named('Fill', range(fill, label + ' fill')), tint ? named('Top tint', range(tint, label + ' top tint')) : '', named('Glow', range(glow, label + ' glow')), named('Shadow', range(shadow, label + ' shadow')));
    const pair = (...parts) => '<span class="hcRowControls">' + parts.join('') + '</span>';
    look.insertAdjacentHTML('beforeend', '<div class="hcLookPreview" aria-label="Preview"></div><div class="hcLookControls">' +
    // the background and the cards apart (Matt, 15 Dec: "we need to operate the background differently from the cards")
    '<div class="tfSetGroup"><div class="toggleList hcLookList"><div class="hcCardTitle">Background</div>' +
      row('Override the theme', 'Off, the background follows the theme: the day’s sky when it’s light, the night’s when it’s dark. Picking a background below turns it on.', '<button class="switch" type="button" role="switch" data-look-switch="bgOver" aria-label="Override the theme"></button>') +
      row('Background', 'Dynamic follows the time of day where you are. Or a gradient, a colour, or a photo or picture of your own, kept in this browser.', pair('<div class="themeChoice" role="group" aria-label="Background">' + [['dynamic', 'Dynamic'], ['gradient', 'Gradient'], ['theme', 'Theme'], ['colour', 'Colour'], ['image', 'Image']].map(([v, t]) => '<button class="wxLayoutBtn" type="button" data-look-bg="' + v + '">' + t + '</button>').join('') + '</div>',
        '<span class="hcLookGrads" data-look-show="gradient">' + Object.entries(GRADS).map(([k, x]) => '<button class="hcLookGrad" type="button" data-look-grad="' + k + '" aria-label="' + x.name + '" title="' + x.name + '" style="background:' + gradBg(k).replace(/"/g, '&quot;') + '"></button>').join('') + '</span>',
        '<span data-look-show="colour">' + swatch('bgColour', 'Background colour') + '</span>',
        '<span class="hcLookImg" data-look-show="image"><button class="hcBtn" type="button" data-look-pick>Choose image</button><input type="file" accept="image/*" hidden data-look-file></span>', textPick('pageText', 'Text on the background'))) +
    '</div></div>' +
    '<div class="tfSetGroup"><div class="toggleList hcLookList"><div class="hcCardTitle">Cards</div>' +
      row('Cards', 'Their colour, and how much of the background shows through. Text turns light or dark to suit.', pair(swatch('card', 'Card colour'), range('opacity', 'Card opacity'), textPick('cardText', 'Text on cards'))) +
      row('Strokes', 'System is the fine line the design gives some cards. All cards puts a line round every one.', pair(choice('strokes', 'Strokes', [['system', 'System'], ['all', 'All cards']]), swatch('stroke', 'Stroke colour'))) +
      row('Stroke width', '', choice('strokeWidth', 'Stroke width', [['1', '1 px'], ['2', '2 px'], ['3', '3 px']]), ' data-look-row="width"') +
      row('Stroke opacity', 'At 100% the line is fully seen.', range('strokeOpacity', 'Stroke opacity')) +
    '</div></div>' +
    '<div class="tfSetGroup"><div class="toggleList hcLookList"><div class="hcCardTitle">Card backgrounds</div>' +
      CARD_BGS.map(([k, label]) => row(label, 'On, its card behind it in the card colour; off, clear, its words on the page.', '<button class="switch" type="button" role="switch" data-look-switch="' + k + '" aria-label="' + label + ' background"></button>')).join('') +
    '</div></div>' +
    // (15 Dec: "change the color of your primary and secondary buttons… The current primary color is… that light OHF blue")
    '<div class="tfSetGroup"><div class="toggleList hcLookList"><div class="hcCardTitle">Colours</div>' +
      row('Primary colour', 'Theme is Home Assistant’s blue. It fills the main buttons, switches, sliders and what’s picked.', pair(mode('primary', 'Primary colour'), swatch('primary', 'Primary colour'), textPick('primaryText', 'Text on the primary colour'))) +
      row('Secondary colour', 'Theme is the tile colour of the other buttons, like Filters and Cancel.', pair(mode('secondary', 'Secondary colour'), swatch('secondary', 'Secondary colour'), textPick('secondaryText', 'Text on the secondary colour'))) +
      row('Text colour', 'Automatic turns the words light or dark to suit what’s under them. Or one colour for all of them.', pair(mode('textColour', 'Text colour', 'Automatic'), swatch('textColour', 'Text colour'))) +
    '</div></div>' +
    // (Matt, 15 Dec: "a section about the pop-up transparency and color… either just follow the theme, or… pick the color")
    '<div class="tfSetGroup"><div class="toggleList hcLookList"><div class="hcCardTitle">Pop-ups</div>' +
      row('Pop-up colour', 'Theme follows the light or dark theme. Or a colour of your own; text turns light or dark to suit, or pick its colour.', pair(mode('popColour', 'Pop-up colour'), swatch('popColour', 'Pop-up colour'), textPick('popText', 'Text in pop-ups'))) +
      row('Pop-up opacity', 'At 100% a pop-up is solid. Less lets the page show through, frosted.', range('popOpacity', 'Pop-up opacity')) +
    '</div></div>' +
    '<div class="tfSetGroup"><div class="toggleList hcLookList"><div class="hcCardTitle">Tiles</div>' +
      row('Background in a card', 'Tiles inside a card: Favourites, the summaries, an area card’s devices, a pop-up’s tiles. Theme leaves them clear.', pair(mode('tileInBg', 'Tile background in a card'), swatch('tileInBg', 'Tile background in a card'), textPick('tileInText', 'Text on tiles in a card'))) +
      row('Stroke in a card', 'A line round each tile inside a card.', pair(choice('tileInStroke', 'Tile stroke in a card', [['0', 'None'], ['1', '1 px'], ['2', '2 px']]), swatch('tileInStrokeColour', 'Tile stroke colour in a card'))) +
      row('Background on its own', 'Tiles that stand on the page: an area page’s tiles and Home’s areas. Theme gives them the card colour.', pair(mode('tileOutBg', 'Tile background on its own'), swatch('tileOutBg', 'Tile background on its own'), textPick('tileOutText', 'Text on tiles on their own'))) +
      row('Stroke on its own', 'A line round each tile that stands on the page.', pair(choice('tileOutStroke', 'Tile stroke on its own', [['0', 'None'], ['1', '1 px'], ['2', '2 px']]), swatch('tileOutStrokeColour', 'Tile stroke colour on its own'))) +
    '</div></div>' +
    // (15 Dec: "change that style card… to be icon control, and add all the icon controls we need")
    '<div class="tfSetGroup"><div class="toggleList hcLookList"><div class="hcCardTitle">Icons</div>' +
      row('Icons', 'Pixel redraws every icon on a 16 square grid.', choice('icons', 'Icons', [['standard', 'Standard'], ['pixel', 'Pixel']])) +
      row('Icon colour', 'Full gives each device its own colour while it’s on. Monochrome turns the icons grey. One colour lights every icon in the colour you pick.', pair(choice('iconMode', 'Icon colour', [['full', 'Full'], ['mono', 'Monochrome'], ['one', 'One colour']]), swatch('iconOne', 'Icon colour'))) +
      row('Icon stroke', 'A line round each icon.', choice('iconStroke', 'Icon stroke', [['0', 'None'], ['1', '1 px'], ['2', '2 px']])) +
      row('Icon stroke colour', 'Theme uses the cards’ stroke colour. Or a colour of your own.', pair(mode('iconStrokeColour', 'Icon stroke colour'), swatch('iconStrokeColour', 'Icon stroke colour')), ' data-look-row="iconstroke"') +
      row('Summary icons', 'The icons in the summaries, and each area’s own icon. The icons that open more info share them until Icons you can press, off is changed. Theme is white.', iconKind('iconSumBg', 'infoFill', 'infoGlow', 'infoShadow', 'Summary icon', 'iconSumInk', 'infoTint')) +
      row('Icons in cards and tiles', 'Icons that can’t be pressed, in a card or a tile: a reading’s, a row’s. Theme is the grey chip; while a device is on its own colour stays.', iconKind('iconStillBg', 'iconStillFill', 'iconStillGlow', 'iconStillShadow', 'Still icon', 'iconStillInk')) +
      row('Icons you can press, off', 'The icons that turn something on or off, and those that open more info, while their device is off: the chip at rest.', iconKind('iconPressBg', 'iconPressFill', 'iconPressGlow', 'iconPressShadow', 'Pressable icon', 'iconPressInk')) +
      row('Icons you can press, on', 'While a device is on: how much of its colour fills the chip (100 as now, 0 none), the icon’s colour (the device’s own, or one you pick), a glow in its colour and a shade.', pair(named('Icon', mode('iconOnInk', 'On icon colour', 'Device') + swatch('iconOnInk', 'On icon colour')), named('Fill', range('iconOnFill', 'On icon fill')), named('Glow', range('iconOnGlow', 'On icon glow')), named('Shadow', range('iconOnShadow', 'On icon shadow')))) +
    '</div></div>' +
    '<div class="tfSetGroup"><div class="toggleList hcLookList"><div class="hcCardTitle">Page</div>' +
      row('Colour', 'Monochrome turns everything grey, photos and art too.', choice('mono', 'Colour', [['false', 'Full'], ['true', 'Monochrome']])) +
      row('Corners', '', choice('corners', 'Corners', [['round', 'Round'], ['square', 'Square']])) +
      row('Dashboards only', 'The style shows on the house page and the area pages. Everywhere else keeps the theme.', '<button class="switch" type="button" role="switch" data-look-switch="dashOnly" aria-label="Dashboards only"></button>') +
      row('Back to the theme', 'Cards, background, strokes, pop-ups, colours, tiles, icons and the page.', '<button class="pill" type="button" data-look-reset>Reset</button>') +
    '</div></div>' +
    // (15 Dec: "export values. So someone can export the values and send them to me so I can input those values")
    '<div class="tfSetGroup"><div class="toggleList hcLookList"><div class="hcCardTitle">Share</div>' +
      // (Matt, 15 Dec: "I would expect to be able to see all the values inside that copy values field already, and… a little copy
      // icon… when I click… paste values, that there should open up with the pasted values, rather than creating another field below")
      row('Export values', 'Every setting on this page as text, to send to someone. A picture of your own isn’t included.', '<div class="hcCopyBox"><textarea class="hcLookPaste hcLookOut" rows="4" readonly aria-label="Style values" data-look-out spellcheck="false"></textarea><button class="hcInfoBtn hcCopyBtn" type="button" data-look-export aria-label="Copy the values" title="Copy"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z"/></svg></button></div>') +
      row('Import values', 'Paste the values someone sent you, then Apply.', '<div class="hcPasteBox"><button class="hcBtn" type="button" data-look-import>Paste values</button>' +
        '<div class="hcLookImport" hidden><textarea class="hcLookPaste hcLookIn" rows="4" aria-label="Values to import" placeholder="Paste the values here" spellcheck="false"></textarea>' +
          '<span class="hcRowControls"><button class="hcBtn" type="button" data-look-apply>Apply</button><button class="pill" type="button" data-look-import-cancel>Cancel</button></span></div></div>') +
    '</div></div></div>');
  }
  const list = look?.querySelector('.hcLookControls');
  let showTimer = 0;
  /* the Style panel (Matt, 15 Dec: "this style settings… in a pop-up window on the side… on every page… next to the show
     phone thing… to see it actually live happening as I'm changing it"): Style beside the floating phone's Hide (or Show
     phone) opens it, on the right, left of the phone when it's out; the same controls move into it from the settings page
     and back when it closes. It keeps the theme's own look, as the settings page does, so it always reads */
  const panel = document.createElement('aside');
  panel.className = 'hcStylePanel';
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Style');
  panel.innerHTML = '<div class="hcSpHead"><h2 class="hcSpTitle">Style</h2><button class="pill hcSpReset" type="button" data-sp-reset>Reset</button><button class="tfBack" type="button" data-sp-close aria-label="Close Style"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6L18 18"/><path d="M18 6L6 18"/></svg></button></div><div class="hcSpBody"></div>';
  app.appendChild(panel);
  const moved = document.createElement('div');
  moved.className = 'hcLookMoved';
  moved.innerHTML = '<p>Style is open in the panel on the side, so you can see it on the page as you change it.</p><button class="hcBtn" type="button" data-sp-close>Bring it back here</button>';
  // the settings page's rules for these controls, pointed at the panel too (copied once, the first time it opens)
  let panelCss = null;
  const own = new Set([style, extra]);
  // from the style sheets' own text (the browser's copy of a rule drops a font: that uses a var()): each rule that names the
  // settings page, its @media round it kept, the page's name swapped for the panel's
  const scopeRules = (text) => {
    let out = '', i = 0;
    while (i < text.length) {
      const open = text.indexOf('{', i);
      if (open < 0) break;
      let depth = 1, j = open + 1;
      while (j < text.length && depth) { if (text[j] === '{') depth++; else if (text[j] === '}') depth--; j++; }
      const pre = text.slice(i, open).trim(), body = text.slice(open + 1, j - 1);
      if (pre.startsWith('@media')) { const inner = scopeRules(body); if (inner) out += pre + '{' + inner + '}'; }
      else if (!pre.startsWith('@') && /#settingsView|#housePane/.test(pre)) out += pre.replace(/#settingsView|#housePane/g, '.hcStylePanel') + '{' + body + '}';
      i = j;
    }
    return out;
  };
  const PANEL_KEY = 'hc-style-panel';
  // at the window's right edge always (the phone tucks away while it's open), its foot clear of the Style and Show phone
  // buttons in the corner (Matt, 15 Dec: the phone and its buttons were pushing it, and them, toward the page's middle)
  const place = () => {
    const ph = document.querySelector('homecore-phone');
    panel.style.right = '22px';
    panel.style.bottom = ph && !ph.hidden ? '78px' : '22px';
  };
  const openPanel = (on) => {
    if (!list) return;
    if (on && !panelCss) {
      panelCss = document.createElement('style');
      panelCss.textContent = [...root.querySelectorAll('style')].filter((el) => !own.has(el)).map((el) => scopeRules(el.textContent.replace(/\/\*[\s\S]*?\*\//g, ''))).join('\n');
      root.appendChild(panelCss);
    }
    if (on) { list.before(moved); panel.querySelector('.hcSpBody').appendChild(list); place(); }
    else if (moved.isConnected) { moved.replaceWith(list); }
    panel.hidden = !on;
    app.classList.toggle('hcStyleOpen', on);
    dispatchEvent(new CustomEvent('hc-style-state', { detail: on }));
    write(PANEL_KEY, on ? 'open' : null);
    draw();
  };
  panel.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-sp-close]')) openPanel(false);
    // everything back to the theme, as Back to the theme does (15 Dec: "a reset button should live up there as well")
    if (ev.target.closest('[data-sp-reset]')) list?.querySelector('[data-look-reset]')?.click();
  });
  moved.addEventListener('click', (ev) => { if (ev.target.closest('[data-sp-close]')) openPanel(false); });
  panel.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') openPanel(false); });
  addEventListener('hc-style-panel', () => { if (!framed) openPanel(panel.hidden); });
  addEventListener('resize', () => { if (!panel.hidden) place(); });
  // a card's title while it holds at the top (its card scrolling under it) is marked, so what's under and round it can be
  // hidden and its corners stay round (Matt, 15 Dec: "rounded corners the whole time… everything's fully hidden")
  const spBody = panel.querySelector('.hcSpBody');
  const markStuck = () => {
    const top = spBody.getBoundingClientRect().top;
    spBody.querySelectorAll('.toggleList>.hcCardTitle').forEach((t) => {
      const stuck = t.getBoundingClientRect().top - top < 1 && t.parentElement.getBoundingClientRect().top < top - 1;
      t.classList.toggle('hcStuck', stuck);
    });
  };
  spBody.addEventListener('scroll', markStuck, { passive: true });
  /* style mode (Matt, 15 Dec: "when in style mode, the user should be able to click on an element, and rather than that
     element taking them to the other page… that element's settings get brought up to the top… and subtly highlight"):
     while the panel is open, a press on the page picks the thing under it (it doesn't act), and the panel brings up its
     setting; what can be picked shows a soft outline under the pointer. The side menu and the floating phone still work */
  const SURF_PICK = '.card,.tfRoomTile,.tfMore,.hcSumsPop,.hcPvPop,.wbGroup';
  const POPS_PICK = '.tfMore,.tfMoreSideInner,.hcSumsPop,.hcMoreMenu,.hcHomeMenu,.tfBoardMenu,.modal,.sheet,.confirmCard,.hcSecDialog';
  const pickFor = (t) => {
    if (!t?.closest || panel.contains(t) || t.closest('.hcRail,.hcDrawer,.hcMoreMenu,.hcInfoPop,.hcTopRight,.bottomNav,.hcConceptPop')) return null; // (the landing popup still closes in style mode)
    let el;
    if ((el = t.closest('.tfIcon,.activityRowIcon,.tfAreaIcon,.wbChip'))) {
      if (el.closest('.tfSum') || el.matches('.tfRoomIcon,.tfAreaIcon')) return { el, title: 'Summary icons' };
      if (el.matches('.on[data-light],[data-light],.on[data-light] *')) return { el, title: 'Icons you can press, on' };
      return { el, title: el.matches('button,[data-more],[data-sec-more],.tfRoomDev>span') ? 'Icons you can press, off' : 'Icons in cards and tiles' };
    }
    if ((el = t.closest('.primary,.hcAddBtn,.switch,.tfBar,.themeChoice,.tfSeg,.wxLayoutBtn'))) return { el, title: 'Primary colour' };
    if ((el = t.closest('.hcBtn,.hcLeCancel'))) return { el, title: 'Secondary colour' };
    if ((el = t.closest('.activityRow,.tfRoomDev,.tfAction'))) return { el, title: el.matches('.tfRoomTile') || !el.parentElement?.closest(SURF_PICK) ? 'Background on its own' : 'Background in a card' };
    if ((el = t.closest(POPS_PICK))) return { el, title: 'Pop-up colour' };
    for (const [k, label, sel] of CARD_BGS) {
      const e = k === 'bgAreaCards' ? (app.classList.contains('hcAreaHome') && t.closest('.card')?.parentElement?.matches('#homeView>.grid') ? t.closest('.card') : null) : t.closest(sel.replace('#homeView ', ''));
      if (e && e.closest('#homeView')) return { el: e, title: label };
    }
    if ((el = t.closest('.card,.wbCard,.wbGroup'))) return { el, title: 'Cards' };
    if (t.closest('#homeView,#settingsView,.shell')) return { el: null, title: 'Background' };
    return null;
  };
  let pickedEl = null;
  const outline = (el) => { if (pickedEl === el) return; pickedEl?.classList.remove('hcStylePick'); pickedEl = el; el?.classList.add('hcStylePick'); };
  const bringUp = (title) => {
    const row = [...list.querySelectorAll('.toggleRow')].find((r) => r.querySelector('strong')?.textContent === title);
    if (!row) return;
    const head = row.closest('.toggleList')?.querySelector(':scope>.hcCardTitle');
    const top = row.getBoundingClientRect().top - spBody.getBoundingClientRect().top + spBody.scrollTop - (head ? head.offsetHeight : 0) - 8;
    spBody.scrollTo({ top: Math.max(0, top), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    list.querySelectorAll('.hcPicked').forEach((r) => r.classList.remove('hcPicked'));
    void row.offsetWidth; row.classList.add('hcPicked');
    row.addEventListener('animationend', () => row.classList.remove('hcPicked'), { once: true });
  };
  const picking = () => !panel.hidden;
  app.addEventListener('pointerdown', (ev) => {
    if (!picking() || ev.button > 0) return;
    const hit = pickFor(ev.composedPath()[0]);
    if (!hit) return;
    ev.preventDefault(); ev.stopPropagation();
    bringUp(hit.title);
  }, true);
  // (and the click after it, so nothing opens or switches)
  app.addEventListener('click', (ev) => { if (picking() && pickFor(ev.composedPath()[0])) { ev.preventDefault(); ev.stopPropagation(); } }, true);
  app.addEventListener('pointerover', (ev) => { if (!picking() || ev.pointerType === 'touch') return; outline(pickFor(ev.composedPath()[0])?.el || null); }, true);
  app.addEventListener('pointerleave', () => outline(null));
  addEventListener('hc-style-state', (ev) => { if (!ev.detail) outline(null); });
  addEventListener('hc-phone-moved', () => { if (!panel.hidden) place(); });
  // open again after a reload, on the page itself (not the floating phone's copy, or the On icons lab's)
  const framed = window.top !== window || new URLSearchParams(location.search).has('embed');
  if (!framed && read(PANEL_KEY, null) === 'open') setTimeout(() => openPanel(true), 600);
  const CHOICES = ['strokes', 'strokeWidth', 'mono', 'icons', 'iconMode', 'iconStroke', 'tileInStroke', 'tileOutStroke', 'corners'];
  function draw() {
    if (!list?.querySelector('.hcLookList')) return;
    const t = theme();
    const val = { card: s.card || rgbHex(t.card), opacity: s.opacity, bgColour: s.bgColour || rgbHex(t.ground), stroke: s.stroke || rgbHex(t.line), strokeOpacity: s.strokeOpacity ?? Math.round(t.line[3] * 100),
      popColour: s.popColour || rgbHex(t.card), popOpacity: s.popOpacity, primary: s.primary || HA_BLUE, secondary: s.secondary || rgbHex(theme().tile), iconOne: s.iconOne || HA_BLUE, iconStrokeColour: s.iconStrokeColour || s.stroke || rgbHex(t.line),
      tileInBg: s.tileInBg || rgbHex(t.tile), tileOutBg: s.tileOutBg || rgbHex(t.card), tileInStrokeColour: s.tileInStrokeColour || rgbHex(t.line), tileOutStrokeColour: s.tileOutStrokeColour || rgbHex(t.line),
      ...Object.fromEntries(['cardText', 'pageText', 'popText', 'tileInText', 'tileOutText'].map((k) => [k, s[k] || rgbHex(parseColour(getComputedStyle(app).getPropertyValue('--color-text-primary')))])),
      primaryText: s.primaryText || '#ffffff', secondaryText: s.secondaryText || rgbHex(parseColour(getComputedStyle(app).getPropertyValue('--color-text-primary'))),
      iconSumBg: s.iconSumBg || '#ffffff', iconStillBg: s.iconStillBg || rgbHex(parseColour(getComputedStyle(app).getPropertyValue('--hc-icon') || '#e6e6e6')), iconPressBg: s.iconPressBg || rgbHex(parseColour(getComputedStyle(app).getPropertyValue('--hc-icon') || '#e6e6e6')),
      ...Object.fromEntries(['iconSumInk', 'iconStillInk', 'iconPressInk'].map((k) => [k, s[k] || rgbHex(parseColour(getComputedStyle(app).getPropertyValue('--color-text-primary')))])),
      iconOnFill: s.iconOnFill ?? 100, iconOnGlow: s.iconOnGlow, iconOnShadow: s.iconOnShadow ?? 50, iconOnInk: s.iconOnInk || '#ffffff',
      iconStillFill: s.iconStillFill ?? 100, iconPressFill: s.iconPressFill ?? 100, iconStillGlow: s.iconStillGlow, iconStillShadow: s.iconStillShadow ?? 50, iconPressGlow: s.iconPressGlow, iconPressShadow: s.iconPressShadow ?? 50,
      infoTint: s.infoTint ?? 50, infoFill: s.infoFill, infoGlow: s.infoGlow, infoShadow: s.infoShadow, textColour: s.textColour || rgbHex(parseColour(getComputedStyle(app).getPropertyValue('--color-text-primary'))) };
    list.querySelector('[data-look-row="iconstroke"]').hidden = !s.iconStroke;
    const outBox = list.querySelector('[data-look-out]');
    if (outBox) outBox.value = JSON.stringify({ homecoreStyle: 1, ...Object.fromEntries(Object.keys(BLANK).map((k) => [k, s[k]])), bg: s.bg === 'image' ? 'theme' : s.bg, imgLum: null });
    list.querySelectorAll('[data-look-reset-keys]').forEach((b) => { const keys = b.dataset.lookResetKeys.split(','); b.hidden = keys.filter((k) => s.bgOver || !['bg', 'gradient', 'bgColour'].includes(k)).every((k) => s[k] === BLANK[k] || (s[k] == null && BLANK[k] == null)); }); // (the background picked isn't in use while it follows the theme)
    list.querySelectorAll('[data-look-mode]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.v === 'colour') === Boolean(s[b.dataset.lookMode]))));
    list.querySelectorAll('[data-look]').forEach((el) => { if (root.activeElement !== el) el.value = val[el.dataset.look]; });
    list.querySelectorAll('[data-look-bar]').forEach((el) => { const v = val[el.dataset.lookBar]; el.querySelector('i').style.width = v + '%'; el.setAttribute('aria-valuenow', v); el.setAttribute('aria-valuetext', v + '%'); });
    list.querySelectorAll('[data-look-value]').forEach((el) => { el.textContent = val[el.dataset.lookValue] + '%'; });
    list.querySelectorAll('[data-look-bg]').forEach((b) => b.setAttribute('aria-pressed', String(s.bgOver && b.dataset.lookBg === s.bg)));
    CHOICES.forEach((k) => list.querySelectorAll('[data-look-pick-' + k.toLowerCase() + ']').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-look-pick-' + k.toLowerCase()) === String(s[k])))));
    list.querySelector('[data-look-row="width"]').hidden = s.strokes !== 'all';
    list.querySelectorAll('[data-look-switch]').forEach((b) => { const on = Boolean(s[b.dataset.lookSwitch]); b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
    list.querySelectorAll('[data-look-show]').forEach((el) => { el.hidden = !s.bgOver || el.dataset.lookShow !== s.bg; });
    list.querySelectorAll('[data-look-grad]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lookGrad === (GRADS[s.gradient] ? s.gradient : 'dawn'))));
    list.querySelector('[data-look-pick]').textContent = img ? 'Change image' : 'Choose image';
  }
  if (list) {
    list.addEventListener('input', (ev) => {
      const k = ev.target.dataset.look;
      if (!k) return;
      s[k] = ev.target.value;
      if (k === 'bgColour') Object.assign(s, { bg: 'colour', bgOver: true });
      if (k === 'iconOne') s.iconMode = 'one';
      if (k === 'tileInStrokeColour' && !s.tileInStroke) s.tileInStroke = 1; // a colour picked for a line that's off: on at 1 px
      if (k === 'tileOutStrokeColour' && !s.tileOutStroke) s.tileOutStroke = 1;
      save();
    });
    // the sliders: dragged anywhere along them, or the arrow keys (Shift for tens), Home and End
    const setBar = (bar, v) => { s[bar.dataset.lookBar] = Math.max(0, Math.min(100, Math.round(v))); save(); };
    list.addEventListener('pointerdown', (ev) => {
      const bar = ev.target.closest('[data-look-bar]');
      if (!bar || ev.button > 0) return;
      ev.preventDefault();
      bar.focus({ preventScroll: true });
      bar.setPointerCapture(ev.pointerId);
      const at = (e) => { const r = bar.getBoundingClientRect(); setBar(bar, ((e.clientX - r.left) / r.width) * 100); };
      at(ev);
      const end = () => { bar.removeEventListener('pointermove', at); bar.removeEventListener('pointerup', end); bar.removeEventListener('pointercancel', end); };
      bar.addEventListener('pointermove', at);
      bar.addEventListener('pointerup', end);
      bar.addEventListener('pointercancel', end);
    });
    list.addEventListener('keydown', (ev) => {
      const bar = ev.target.closest?.('[data-look-bar]');
      if (!bar) return;
      const now = s[bar.dataset.lookBar] ?? Number(bar.getAttribute('aria-valuenow')), step = ev.shiftKey ? 10 : 1;
      const next = { ArrowRight: now + step, ArrowUp: now + step, ArrowLeft: now - step, ArrowDown: now - step, Home: 0, End: 100 }[ev.key];
      if (next == null) return;
      ev.preventDefault();
      setBar(bar, next);
    });
    const file = list.querySelector('[data-look-file]');
    list.addEventListener('click', (ev) => {
      const bg = ev.target.closest('[data-look-bg]');
      if (bg) {
        if (bg.dataset.lookBg === 'image' && !img) { file.click(); save(); return; } // on once the picture's in
        Object.assign(s, { bg: bg.dataset.lookBg, bgOver: true }); // editing the background overrides the theme
        save();
        return;
      }
      const gr = ev.target.closest('[data-look-grad]');
      if (gr) { Object.assign(s, { gradient: gr.dataset.lookGrad, bg: 'gradient', bgOver: true }); save(); return; }
      if (ev.target.closest('[data-look-pick]')) { file.click(); return; }
      const sw = ev.target.closest('[data-look-switch]');
      if (sw) { s[sw.dataset.lookSwitch] = !s[sw.dataset.lookSwitch]; save(); return; }
      for (const k of CHOICES) {
        const attr = 'data-look-pick-' + k.toLowerCase(), b = ev.target.closest('[' + attr + ']');
        if (!b) continue;
        const v = b.getAttribute(attr);
        s[k] = ['strokeWidth', 'iconStroke', 'tileInStroke', 'tileOutStroke'].includes(k) ? Number(v) : k === 'mono' ? v === 'true' : v;
        if (k === 'iconMode') s.iconMono = v === 'mono';
        save();
        return;
      }
      // the arrow: what this setting changes, shown on the page
      const so = ev.target.closest('[data-look-show-on]');
      if (so) {
        const found = [...root.querySelectorAll(SHOW[so.dataset.lookShowOn])].filter((el) => el.getClientRects().length && !el.closest('.hcStylePanel,#settingsView'));
        if (!found.length) { toast('There aren’t any on this page'); return; }
        found[0].scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        root.querySelectorAll('.hcShowMe').forEach((el) => el.classList.remove('hcShowMe'));
        found.forEach((el) => el.classList.add('hcShowMe'));
        clearTimeout(showTimer); showTimer = setTimeout(() => found.forEach((el) => el.classList.remove('hcShowMe')), 2200);
        return;
      }
      const rs = ev.target.closest('[data-look-reset-keys]');
      if (rs) { rs.dataset.lookResetKeys.split(',').forEach((k) => { s[k] = BLANK[k]; }); save(); return; }
      const md = ev.target.closest('[data-look-mode]');
      if (md) { const k = md.dataset.lookMode; s[k] = md.dataset.v === 'theme' ? null : s[k] || list.querySelector('[data-look="' + k + '"]').value; save(); return; }
      // Share: the settings as text, out and in
      if (ev.target.closest('[data-look-export]')) {
        const box = list.querySelector('[data-look-out]');
        navigator.clipboard?.writeText(box.value).then(() => toast('Style values copied'), () => { box.focus(); box.select(); toast('Press Copy to copy the values'); });
        return;
      }
      // Paste values opens in its own place, filled from the clipboard when the browser allows it
      const pasteBox = () => list.querySelector('.hcPasteBox');
      if (ev.target.closest('[data-look-import]')) {
        const w = list.querySelector('.hcLookImport'), box = w.querySelector('textarea');
        pasteBox().querySelector('[data-look-import]').hidden = true; w.hidden = false;
        navigator.clipboard?.readText?.().then((t) => { if (t) box.value = t; box.focus(); }, () => box.focus());
        if (!navigator.clipboard?.readText) box.focus();
        return;
      }
      if (ev.target.closest('[data-look-import-cancel]')) { const w = list.querySelector('.hcLookImport'); w.hidden = true; w.querySelector('textarea').value = ''; pasteBox().querySelector('[data-look-import]').hidden = false; return; }
      if (ev.target.closest('[data-look-apply]')) {
        const box = list.querySelector('.hcLookIn');
        let v = null;
        try { v = JSON.parse(box.value.trim()); } catch (_e) { /* not values */ }
        if (!v || typeof v !== 'object' || !v.homecoreStyle) { toast('Those aren’t style values from Labs'); return; }
        const kept = Object.fromEntries(Object.keys(BLANK).filter((k) => k in v && (v[k] === null || typeof v[k] === typeof BLANK[k] || BLANK[k] === null)).map((k) => [k, v[k]]));
        s = migrate({ ...BLANK, dyn26: true, ...kept });
        if (s.bg === 'image' && !img) s.bg = 'theme';
        box.value = ''; list.querySelector('.hcLookImport').hidden = true; pasteBox().querySelector('[data-look-import]').hidden = false;
        save(); toast('Style values applied');
        return;
      }
      if (ev.target.closest('[data-look-reset]')) { s = { ...BLANK, dyn26: true }; img = null; write(IMG_KEY, null); save(); }
    });
    // an image: made no bigger than 2400 across, its brightness measured for the text on it
    file.addEventListener('change', () => {
      const f = file.files?.[0];
      file.value = '';
      if (!f) return;
      const pic = new Image(), url = URL.createObjectURL(f);
      pic.onload = () => {
        const k = Math.min(1, 2400 / Math.max(pic.naturalWidth, pic.naturalHeight));
        const c = Object.assign(document.createElement('canvas'), { width: Math.round(pic.naturalWidth * k), height: Math.round(pic.naturalHeight * k) });
        c.getContext('2d').drawImage(pic, 0, 0, c.width, c.height);
        const tiny = Object.assign(document.createElement('canvas'), { width: 24, height: 24 }), tc = tiny.getContext('2d');
        tc.drawImage(pic, 0, 0, 24, 24);
        const px = tc.getImageData(0, 0, 24, 24).data;
        let sum = 0;
        for (let i = 0; i < px.length; i += 4) sum += lum([px[i], px[i + 1], px[i + 2]]);
        URL.revokeObjectURL(url);
        img = c.toDataURL('image/jpeg', 0.85);
        s.imgLum = sum / (px.length / 4);
        Object.assign(s, { bg: 'image', bgOver: true });
        if (!write(IMG_KEY, img)) toast('The image is too big to keep, so it lasts until you leave');
        save();
      };
      pic.onerror = () => { URL.revokeObjectURL(url); toast('That file isn’t an image this browser can show'); };
      pic.src = url;
    });
  }
  /* the Style tab's preview (Matt, 11 Nov): copies of three of the house page's own cards (the Office light, the
     Thermostat and Air quality, or others like them if those are gone), taken each time the tab opens, sized as at M;
     they can't be used. It stays at the top as the controls scroll under it */
  const preview = look?.querySelector('.hcLookPreview'), stylePane = root.querySelector('[data-house-pane="style"]'), settings = root.getElementById('settingsView');
  // (26 Nov: beside the controls, in a window of its own on the background: Home's Favourites and an area's card, or a
  // light and the thermostat from a dashboard)
  const PICKS = [['.tfDash-favs', '[data-k="light.office_2"]', '.tfAction[data-k^="light."]'], ['.tfRoomTile[data-k="room:living_room"]', '.tfRoomTile', '[data-k="climate.made_up_living_room"]', '.tfAction[data-k^="climate."]']];
  function fillPreview() {
    const home = root.getElementById('homeView');
    if (!preview || !home || !stylePane?.classList.contains('active') || !settings?.classList.contains('active')) return;
    // the house page not drawn just now (settings opened from an area page): the copies already there stay
    if (preview.children.length && (app.classList.contains('tfAreaOpen') || app.classList.contains('hcOnPage'))) return;
    const cards = PICKS.map((qs) => qs.map((q) => home.querySelector(q)).find(Boolean)).filter(Boolean);
    if (!cards.length) return;
    preview.replaceChildren(...cards.map((el) => {
      const c = el.cloneNode(true), rows = Number(el.dataset.rows) || Math.round((parseFloat(el.style.height) + 16) / 76) || 2;
      c.removeAttribute('id');
      c.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
      c.classList.remove('tfDragging', 'mvDrag');
      [...c.querySelectorAll(':scope.tfDash-favs>.activityRows>.activityRow, :scope>.activityRows>.activityRow')].slice(4).forEach((n) => n.remove()); // four favourites are enough to see
      Object.assign(c.style, { position: 'relative', left: '', top: '', transform: '', translate: '', width: '100%', height: el.classList.contains('tfDash-favs') ? 'auto' : (el.offsetHeight || rows * 76 - 16) + 'px' });
      return c;
    }));
    /* what the cards don't show (Matt, 15 Dec: "we're missing some previews… what we're actually editing… and what we're
       not seeing reflected"): Home's summaries, for their icons' fill, glow and shadow and the icon colour; and a pop-up
       with the primary colour's segments, switch, slider and button and the secondary colour's button, in the pop-up's
       colour and opacity */
    const sums = home.querySelector('.tfDash-bar');
    if (sums) {
      const c = sums.cloneNode(true);
      c.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
      c.classList.add('hcPvSums');
      c.removeAttribute('style');
      [...c.querySelectorAll('.activityRows>.activityRow')].slice(4).forEach((n) => n.remove());
      preview.prepend(c);
    }
    const pop = document.createElement('section');
    pop.className = 'tfMore hcPvPop';
    pop.innerHTML = '<div class="tfMoreHead"><div class="activityTitle">Pop-up</div><button class="tfBack" type="button" tabindex="-1"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6L18 18"/><path d="M18 6L6 18"/></svg></button></div>' +
      '<div class="themeChoice"><button class="wxLayoutBtn" type="button" aria-pressed="true" tabindex="-1">On</button><button class="wxLayoutBtn" type="button" aria-pressed="false" tabindex="-1">Off</button></div>' +
      '<div class="hcPvLine"><span>Brightness</span><span class="tfBar pos"><i style="width:62%"></i></span></div>' +
      '<div class="hcPvLine"><span>Notifications</span><button class="switch on" type="button" tabindex="-1"></button></div>' +
      '<div class="hcPvLine hcPvBtns"><button class="hcBtn" type="button" tabindex="-1">Cancel</button><button class="primary" type="button" tabindex="-1">Save</button></div>';
    preview.append(pop);
    // each piece can't be used, but the preview itself scrolls when it's taller than the window
    [...preview.children].forEach((c) => { c.inert = true; });
  }
  if (preview) new MutationObserver(fillPreview).observe(settings, { attributes: true, attributeFilter: ['class'] });
  if (stylePane) new MutationObserver(fillPreview).observe(stylePane, { attributes: true, attributeFilter: ['class'] });
  // moving between pages: with Dashboards only, the look comes and goes
  const pageWatch = new MutationObserver(() => { if (lookOff() !== app.classList.contains('hcLookOff')) style2(); });
  [app, root.getElementById('homeView'), root.getElementById('settingsView')].forEach((el) => el && pageWatch.observe(el, { attributes: true, attributeFilter: ['class'] }));
  // the light or dark theme changing: the theme's colours change under the settings
  let wasLight = app.classList.contains('light');
  new MutationObserver(() => { const l = app.classList.contains('light'); if (l !== wasLight) { wasLight = l; apply(); } }).observe(app, { attributes: true, attributeFilter: ['class'] });
  // another window of the demo (the floating phone) changing them
  addEventListener('storage', (ev) => {
    if (ev.key !== KEY && ev.key !== IMG_KEY) return;
    try { s = migrate({ ...BLANK, ...JSON.parse(read(KEY, '{}')) }); } catch (_e) { s = { ...BLANK }; }
    img = read(IMG_KEY, null);
    apply();
  });
  // Dynamic: the time of day moves on
  let gradWas = gradOf();
  setInterval(() => { const g = gradOf(); if (['dynamic', 'follow'].includes(bgOf()) && g !== gradWas) { gradWas = g; apply(); } }, 60000);
  apply();
}
