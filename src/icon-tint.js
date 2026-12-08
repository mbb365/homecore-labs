// On icons: the fill behind a device's icon while it's on, and the icon on that fill (Matt, 8 Dec: a slider to try the
// fill's brightness, its colour and tint, with a live accessibility score). test-focus.js reads TINT each time it draws
// a lit icon; icon-tint-panel.js changes it.
const KEY = 'hc-icon-tint';
// mix: −100 (all black) … 0 (the colour itself) … 100 (all white); 55 toward white is how Labs drew it before
// colour: '' = each device's own colour, or one '#rrggbb' for everything that's on
// ink: '' = automatic (the richest shade of the colour that reaches `target` on the fill), or one '#rrggbb'
export const TINT_DEFAULTS = Object.freeze({ mix: 55, colour: '', ink: '', target: 3 });
export const TINT = { ...TINT_DEFAULTS };
try { Object.assign(TINT, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (_e) { /* a private window: the defaults */ }
export const saveTint = () => { try { localStorage.setItem(KEY, JSON.stringify(TINT)); } catch (_e) { /* this visit only */ } };
export const hexRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
// the fill: the colour moved toward white (mix > 0) or black (mix < 0)
export const tintFill = (rgb) => {
  const k = Math.abs(TINT.mix) / 100, to = TINT.mix < 0 ? 0 : 255;
  return rgb.map((v) => Math.round(v + (to - v) * k));
};
