// The demo site around HomeCore: the rail from Matt's Claude Design file (Home, Search, Weather, Devices, ⋯ and the
// account at the bottom), a menu button on phones, and the pages the rail opens.
// - HomeCore's own pages: Home, Weather, and (from ⋯) Activity, built in test-focus.js from Home's Activity card, so it
//   stays live. HomeCore settings is HomeCore's own; Settings (the cog) is Home Assistant's, with About built out.
// - The demo's pages (src/pages): Devices, Map and My account, built from HomeCore's parts; Search is a popup.
// Each page has its own address (#/devices), so a link can open it.
import { icon, HA_LOGO } from './demo-icons.js';
import { renderDevices } from './pages/devices.js';
import { renderAccount } from './pages/account.js';
import { renderActivity } from './pages/activity.js';
import { openSearch } from './pages/search.js';
import { renderConfig, renderAbout } from './pages/ha-settings.js';
import { mountLook } from './look.js';
import { mountIntro } from './intro.js';
import { closeDialog, toaster } from './motion.js';
import { IMG } from './images.js';
import { loadTint } from './icon-tint.js';
import { renderIconTint } from './pages/icon-tint-page.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// the rail, top to bottom (Matt's file has Automation where Weather is: Matt, 9 Nov)
// Home is the logo at the top (Matt, 9 Nov); Map has Home's old place
// Home (the house) is the overview, the simple default page, and Dashboards (Home Assistant's dashboard icon) the board
// you edit, which was Home (Matt, 12 Nov)
// the Areas lab is a board of its own, apart from Dashboards (Matt, 24 Nov)
const BOARDS = new Set(['home', 'dashboards', 'areas']);
// Home's own button went (Matt, 12 Nov): the logo opens Home
const RAIL = [['dashboards', 'Dashboards', 'mdi:view-dashboard'], ['areas', 'Areas lab', 'mdi:sofa'], ['icons', 'On icons lab', 'mdi:palette'], ['map', 'Map', 'mdi:tooltip-account'], ['weather', 'Weather', 'mdi:weather-partly-cloudy'], ['devices', 'Devices', 'mdi:devices']];
// behind ⋯: the rest of Home Assistant's sidebar today, in its order
// (Energy, History and Media went: Matt, 9 Nov, "they confuse it")
// HomeCore's own settings are HomeCore settings (Matt, 9 Nov); Home Assistant's Settings has the cog, above you
const MORE = [['activity', 'Activity', 'mdi:format-list-bulleted-type'], ['settings', 'HomeCore settings', 'mdi:tune-variant']];
const CONFIG = ['config', 'Settings', 'mdi:cog'];
// the map's code is big (MapLibre), so it loads only when Map opens
function renderMap(page, ctx) {
  const now = { ...ctx }; // Search's pick, before go() clears it
  let off = null, gone = false;
  import('./pages/map.js').then((m) => { if (!gone) off = m.renderMap(page, now); });
  return () => { gone = true; off?.(); };
}
// the On icons lab: a phone running Home in dark mode, and the panel that tries the fill behind a lit icon (Matt, 8 Dec)
const PAGES = { icons: renderIconTint, devices: renderDevices, map: renderMap, account: renderAccount, activity: renderActivity, config: renderConfig, about: renderAbout };
// Activity is the demo's own page now (Home Assistant's logbook with its filters: Matt, 9 Nov)
const HOMECORE_PAGES = new Set(['weather']);
const ROUTES = new Set([...BOARDS, 'settings', ...HOMECORE_PAGES, ...Object.keys(PAGES)]);

export function mountDemoShell(root, { getHass, homecore }) {
  const $ = (id) => root.getElementById(id);
  const app = $('app'), shell = root.querySelector('.shell'), homeView = $('homeView'), settingsView = $('settingsView');
  const avatar = IMG.people.wembely; // you are Wembely (Matt, 9 Nov)
  app.classList.add('hcDemo');

  // the rail: icons only, each named in a tooltip (Matt, 9 Nov: not the chips the pages use)
  const railBtn = ([k, name, ic]) => '<button class="hcRailBtn" type="button" data-hc-go="' + k + '" data-tip="' + name + '" aria-label="' + name + '">' + icon(ic) + '</button>';
  shell.insertAdjacentHTML('afterbegin',
    '<nav class="hcRail" aria-label="Main">' +
      '<button class="hcRailBtn hcLogo" type="button" data-hc-go="home" data-tip="Home" aria-label="Home" aria-haspopup="menu" aria-expanded="false">' + HA_LOGO + '</button>' +
      // a short hover on Home offers to edit the overview (Matt, 26 Nov: "accessed from the home icon, after a short hover")
      '<div class="card hcHomeMenu" role="menu" aria-label="Home" hidden><button class="hcRow hcNavRow" type="button" role="menuitem" data-hc-edit-home><span class="hcNavIcon">' + icon('mdi:pencil') + '</span><span class="hcRowText"><span class="hcRowName">Edit overview dashboard</span></span></button></div>' +
      '<button class="hcRailBtn" type="button" data-hc-search data-tip="Search" aria-label="Search">' + icon('mdi:magnify') + '</button>' +
      '<div class="hcRailMain">' + RAIL.map(railBtn).join('') +
        '<button class="hcRailBtn" type="button" data-hc-more data-tip="More" aria-label="More" aria-haspopup="menu" aria-expanded="false">' + icon('mdi:dots-horizontal') + '</button>' +
      '</div>' +
      railBtn(CONFIG) +
      '<button class="hcAvatar" type="button" data-hc-go="account" data-tip="My account" aria-label="My account"><img src="' + avatar + '" alt=""></button>' +
    '</nav>' +
    '<div class="hcTopRight"></div>');
  // HomeCore's edit pencil goes top right of Home, where Home Assistant's dashboard edit is (it hides itself off Home)
  const pen = $('dashEditNav');
  if (pen) shell.querySelector('.hcTopRight').appendChild(pen);
  // phones: HomeCore's bottom bar holds the menu, which opens the rail as a list
  root.querySelector('.bottomNav')?.insertAdjacentHTML('afterbegin', '<button class="navBtn" id="hcMenuNav" type="button" title="Menu" aria-label="Menu" aria-expanded="false">' + icon('mdi:menu') + '</button>');
  // the phone's menu and ⋯: plain icons beside their names, as the rail
  const row = ([k, name, ic], attr = 'data-hc-go="' + k + '"') => '<button class="hcRow hcNavRow" type="button" ' + attr + '><span class="hcNavIcon">' + icon(ic) + '</span><span class="hcRowText"><span class="hcRowName">' + name + '</span></span></button>';
  const drawerRow = (r, attr) => row(r, attr);
  app.insertAdjacentHTML('beforeend',
    '<div class="hcDrawer" hidden><div class="hcDrawerPanel" role="dialog" aria-label="Menu">' +
      '<div class="hcDrawerHead"><div class="hcLogo">' + HA_LOGO + '</div><button class="hcRailBtn" type="button" data-hc-close aria-label="Close">' + icon('mdi:close') + '</button></div>' +
      drawerRow(['search', 'Search', 'mdi:magnify'], 'data-hc-search') + drawerRow(['home', 'Home', 'mdi:home']) + RAIL.map((r) => drawerRow(r)).join('') +
      '<div class="hcDrawerLine"></div>' + MORE.map((r) => drawerRow(r)).join('') + drawerRow(CONFIG) +
      '<button class="hcRow hcNavRow hcDrawerMe" type="button" data-hc-go="account"><span class="hcNavIcon hcNavMe"><img src="' + avatar + '" alt=""></span><span class="hcRowText"><span class="hcRowName">My account</span></span></button>' +
    '</div></div>' +
    '<div class="card hcMoreMenu" role="menu" hidden>' + MORE.map((r) => row(r, 'role="menuitem" data-hc-go="' + r[0] + '"')).join('') + '</div>');
  const drawer = app.querySelector('.hcDrawer'), more = app.querySelector('.hcMoreMenu'), moreBtn = shell.querySelector('[data-hc-more]');
  // the rail's tooltips: HomeCore's tooltip look and timing (the first after 0.7 s, then straight away for a second),
  // beside the icon; by the mouse or keyboard focus, not touch
  const tip = Object.assign(document.createElement('div'), { className: 'tfTooltip hcRailTip', hidden: true });
  tip.setAttribute('aria-hidden', 'true');
  app.appendChild(tip);
  let tipTimer = 0, tipGone = -Infinity;
  const showTip = (el) => {
    clearTimeout(tipTimer);
    const go = () => {
      if (!el.isConnected) return;
      tip.textContent = el.dataset.tip;
      tip.hidden = false;
      const r = el.getBoundingClientRect(), t = tip.getBoundingClientRect();
      tip.style.left = r.right + 8 + 'px';
      tip.style.top = Math.max(8, r.top + r.height / 2 - t.height / 2) + 'px';
    };
    if (!tip.hidden || performance.now() - tipGone < 1000) go(); else tipTimer = setTimeout(go, 700);
  };
  const hideTip = () => { clearTimeout(tipTimer); if (!tip.hidden) tipGone = performance.now(); tip.hidden = true; };
  const rail = shell.querySelector('.hcRail');
  /* Home's side menu (Matt, 26 Nov): hidden, a faint glossy blue bar down the left in its place; going towards it brings the
     menu back, and leaving it, it fades away again 2 s later (15 Dec; was 4). Home's cards stay in the middle of the
     window throughout (15 Dec: they used to slide right as it came out) */
  shell.insertAdjacentHTML('beforeend', '<div class="hcRailZone" aria-hidden="true"></div><div class="hcRailHint" aria-hidden="true"></div>');
  const railZone = shell.querySelector('.hcRailZone');
  let railTimer = 0;
  const railOpen = () => { clearTimeout(railTimer); app.classList.add('hcRailOpen'); };
  const railLater = () => { clearTimeout(railTimer); railTimer = setTimeout(() => { if (!rail.matches(':hover,:focus-within') && !railZone.matches(':hover')) app.classList.remove('hcRailOpen'); }, 2000); }; // a couple of seconds (Matt, 15 Dec; was 4)
  [railZone, rail].forEach((el) => { el.addEventListener('pointerenter', railOpen); el.addEventListener('pointerleave', railLater); });
  rail.addEventListener('focusin', railOpen);
  rail.addEventListener('focusout', railLater);
  /* the menu magnifies like the Mac's Dock (Matt, 26 Nov: "the genie effect, like on the bottom bar"): each icon grows as the
     pointer nears it, the one under it most and white */
  const railBtns = () => [...rail.querySelectorAll('.hcRailBtn')];
  rail.addEventListener('pointermove', (ev) => {
    if (ev.pointerType === 'touch' || !app.classList.contains('hcRailAuto')) return;
    railBtns().forEach((b) => { const r = b.getBoundingClientRect(), d = Math.abs(ev.clientY - (r.top + r.height / 2)); b.style.scale = (1 + 0.38 * Math.max(0, 1 - d / 110)).toFixed(3); });
  });
  rail.addEventListener('pointerleave', () => railBtns().forEach((b) => { b.style.scale = ''; }));
  /* Home's content in the middle of the window (Matt, 26 Nov: "just center everything"): the page's frame is in the middle
     already (demo.css, 15 Dec), so this only takes up what's left over when Home's columns don't fill it. Measured from
     where its cards are laid out (offsetLeft, which no shift or fade-in moves), so it never feeds on itself (Matt, 26 Nov:
     "the content keeps jumping forward to the right… resetting") */
  const centreHome = () => {
    if (!app.classList.contains('hcRailAuto') || !app.classList.contains('tfOverview') || ['tfWeatherOpen', 'hcOnPage', 'tfAreaOpen'].some((c) => app.classList.contains(c))) return;
    const grid = root.querySelector('#homeView>.grid');
    const items = [...(grid?.querySelectorAll('.tfBoardItem:not(.tfBoardHidden):not(.tfDashTitle)') || [])].filter((el) => el.offsetWidth && el.offsetParent === grid);
    if (!items.length) return;
    const left = Math.min(...items.map((el) => el.offsetLeft)), right = Math.max(...items.map((el) => el.offsetLeft + el.offsetWidth));
    const x = Math.max(0, Math.round((grid.clientWidth - (right - left)) / 2 - left));
    if (Math.abs(x - (parseFloat(app.style.getPropertyValue('--rail-x')) || 0)) > 1) app.style.setProperty('--rail-x', x + 'px');
    // Home's lane: how wide its cards come to, which its areas and the other pages keep to (demo.css, 15 Dec)
    app.style.setProperty('--home-lane', right - left + 'px');
  };
  // a resize away from Home: its lane is measured again when it's next shown, Home's widest (1336) until then
  addEventListener('resize', () => { if (!app.classList.contains('tfOverview') || ['tfWeatherOpen', 'hcOnPage', 'tfAreaOpen'].some((c) => app.classList.contains(c))) app.style.removeProperty('--home-lane'); setTimeout(centreHome, 120); });
  [300, 1200].forEach((t) => setTimeout(centreHome, t));
  // Home's menu: after a short hover on Home (or Home focused from the keyboard) it shows beside it, Edit overview dashboard
  // in it; it stays while the pointer is on Home or the menu, and goes a moment after it leaves both
  const homeBtn = rail.querySelector('.hcLogo'), homeMenu = rail.querySelector('.hcHomeMenu');
  let homeIn = 0, homeOut = 0;
  const placeHomeMenu = () => { const r = homeBtn.getBoundingClientRect(); homeMenu.style.left = r.right + 8 + 'px'; homeMenu.style.top = r.top + 'px'; };
  const openHomeMenu = () => { clearTimeout(homeOut); hideTip(); placeHomeMenu(); homeMenu.hidden = false; homeBtn.setAttribute('aria-expanded', 'true'); };
  const closeHomeMenu = () => { clearTimeout(homeIn); homeMenu.hidden = true; homeBtn.setAttribute('aria-expanded', 'false'); };
  const leaveHome = () => { clearTimeout(homeIn); clearTimeout(homeOut); homeOut = setTimeout(closeHomeMenu, 250); };
  homeBtn.addEventListener('pointerenter', (ev) => { if (ev.pointerType === 'touch') return; clearTimeout(homeOut); clearTimeout(homeIn); homeIn = setTimeout(openHomeMenu, 450); });
  homeBtn.addEventListener('pointerleave', leaveHome);
  homeMenu.addEventListener('pointerenter', () => clearTimeout(homeOut));
  homeMenu.addEventListener('pointerleave', leaveHome);
  homeBtn.addEventListener('focus', () => { if (homeBtn.matches(':focus-visible')) openHomeMenu(); });
  rail.addEventListener('focusout', (ev) => { if (!homeMenu.hidden && !(ev.relatedTarget === homeBtn || homeMenu.contains(ev.relatedTarget))) leaveHome(); });
  homeMenu.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); closeHomeMenu(); homeBtn.focus(); } });
  homeMenu.querySelector('[data-hc-edit-home]').addEventListener('click', (ev) => {
    ev.stopPropagation();
    closeHomeMenu();
    // on Home first (from anywhere), then its editing, as the pencil did
    const edit = () => { const pen = $('dashEditNav'); if (pen && !app.classList.contains('tfEditing')) pen.click(); };
    if (where() !== 'home') { homeBtn.click(); setTimeout(edit, 80); } else edit();
  });
  rail.addEventListener('pointerover', (ev) => { const el = ev.pointerType !== 'touch' && ev.target.closest('[data-tip]'); if (el) showTip(el); else hideTip(); });
  rail.addEventListener('pointerleave', hideTip);
  rail.addEventListener('focusin', (ev) => { const el = ev.target.closest('[data-tip]'); if (el?.matches(':focus-visible')) showTip(el); });
  rail.addEventListener('focusout', hideTip);
  rail.addEventListener('click', hideTip);

  // a page of the demo's own sits in Home's view, so HomeCore's card and tile styles apply to it; HomeCore's board hides
  homeView.insertAdjacentHTML('beforeend', '<div class="hcPage" hidden></div>');
  const page = homeView.querySelector('.hcPage');
  let pageOn = null, cleanup = null;
  /* where you came from (Matt, 9 Nov): a page opened from the side menu starts afresh and has no back arrow; one opened
     from inside another page (a card, a search result, a row) has ‹ back to it. The trail is a list of places:
     'home', a page, 'settings', or 'area:<key>' for HomeCore's own pages (Weather, Logbook, a room) */
  let trail = [], going = false, cur = 'home';
  let setOpen = () => {}; // HomeCore settings on a phone: which of its pages is open (tuneSettings fills it in)
  const board = () => (homecore.overview === false ? (homecore.lab ? 'areas' : 'dashboards') : 'home');
  const where = () => (settingsView.classList.contains('active') ? 'settings' : homecore.page ? 'area:' + homecore.page : pageOn || board());
  const BACK_SVG = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18L9 12L15 6"/></svg>';
  const ctx = { getHass, homecore, root, esc, icon, opts: null,
    // from inside a page: remember it, then go
    go: (route, after, opts) => {
      const was = where();
      going = true;
      if (was !== route) trail.push(was);
      ctx.opts = opts || null; go(route, true); after?.(); ctx.opts = null;
      going = false; cur = where(); sync();
    },
    // a page's title, with ‹ back when it was opened from another page (HomeCore's page header)
    head: (title, extra = '') => '<div class="settingsHeader tfAreaHead hcTitle">' + (trail.length ? '<button class="back" type="button" data-hc-back aria-label="Back">' + BACK_SVG + '</button>' : '') +
      '<h1 class="settingsTitle">' + esc(title) + '</h1>' + extra + '</div>',
    backBtn: () => (trail.length ? '<button class="back" type="button" data-hc-back aria-label="Back">' + BACK_SVG + '</button>' : ''),
  };
  // back: to the last place on the trail
  function back() {
    const to = trail.pop();
    if (!to) return go('home');
    going = true;
    if (to.startsWith('area:')) { const k = to.slice(5); if (HOMECORE_PAGES.has(k)) go(k, true); else { go(board(), true); homecore.openArea(k); } } else go(to, true);
    going = false; cur = where(); sync();
  }
  // every icon is the dashboard's chip (Matt, 9 Nov: "make it all the same"): HomeCore fills, fits and colours them
  Object.assign(ctx, {
    chip: (inner, hex) => '<span class="tfIcon hcChip"' + (hex ? ' data-light style="' + homecore.tint(hex) + '"' : '') + '>' + inner + '</span>',
    glyph: (name, hex) => ctx.chip(icon(name), hex),
    named: (name) => '<span class="tfIcon hcChip" data-icon-for="" data-icon-name="' + esc(name) + '"></span>',
    device: (id) => '<span class="tfIcon hcChip"' + homecore.chip(id) + '></span>',
    photo: (src) => ctx.chip('<img src="' + src + '" alt="">'),
    paint: (scope) => homecore.paint(scope),
  });

  function showPage(key, again = false) {
    if (key === pageOn && !again) return;
    cleanup?.(); cleanup = null;
    pageOn = key;
    app.classList.toggle('hcOnPage', Boolean(key));
    page.hidden = !key;
    page.innerHTML = '';
    page.dataset.page = key || '';
    if (key) { cleanup = PAGES[key](page, ctx) || null; window.scrollTo(0, 0); }
  }

  function go(route, again = false) {
    if (!ROUTES.has(route)) route = 'home';
    const outer = !going;
    going = true;
    closeMenus();
    const inSettings = settingsView.classList.contains('active');
    if (route === 'settings') {
      showPage(null);
      if (!inSettings) setOpen(null); // opened afresh: its list
      if (!inSettings) $('settingsNav').click();
      requestAnimationFrame(() => homecore.refit());
    } else {
      if (inSettings) $('homeNav').click();
      if (HOMECORE_PAGES.has(route)) { showPage(null); if (homecore.page !== route) homecore.openArea(route); }
      else {
        if (homecore.page) homecore.closeArea();
        if (BOARDS.has(route)) { homecore.setLab(route === 'areas'); homecore.setOverview(route === 'home'); }
        showPage(BOARDS.has(route) ? null : route, again);
      }
    }
    if (outer) { going = false; cur = where(); }
    sync();
  }

  // which rail button is lit, and the address, follow what's open (HomeCore's own back buttons close pages too)
  function sync() {
    // HomeCore opened a page itself (the weather card, a room): remember where from; back on Home: a fresh start
    const now = where();
    if (!going && now !== cur) { if (BOARDS.has(now)) trail = []; else trail.push(cur); cur = now; }
    app.classList.toggle('hcNoBack', !trail.length);
    const open = settingsView.classList.contains('active') ? 'settings'
      : HOMECORE_PAGES.has(homecore.page) ? homecore.page : pageOn || board();
    const lit = MORE.some(([k]) => k === open) ? 'more' : open === 'about' ? 'config' : open;
    root.querySelectorAll('.hcRail [data-hc-go],.hcRail [data-hc-more]').forEach((b) => {
      const on = (b.dataset.hcGo || 'more') === lit;
      b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    drawer.querySelectorAll('[data-hc-go]').forEach((b) => b.classList.toggle('active', b.dataset.hcGo === (open === 'about' ? 'config' : open)));
    // the side menu hides behind a faint bar (Matt, 26 Nov), on every page since 15 Dec ("it should just hide and disappear
    // the menu"; 27 Nov it was Home only)
    const auto = true;
    if (auto !== app.classList.contains('hcRailAuto')) { app.classList.toggle('hcRailAuto', auto); if (!auto) app.classList.remove('hcRailOpen'); }
    if (auto) setTimeout(() => centreHome?.(), 250);
    more.querySelectorAll('[data-hc-go]').forEach((b) => b.classList.toggle('active', b.dataset.hcGo === open));
    const hash = open === 'home' ? '' : '#/' + open;
    if ((location.hash || '') !== hash) history.replaceState(null, '', hash || location.pathname + location.search);
  }
  new MutationObserver(sync).observe(app, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(sync).observe(settingsView, { attributes: true, attributeFilter: ['class'] });

  function closeMenus() {
    more.hidden = true; moreBtn.setAttribute('aria-expanded', 'false');
    drawer.hidden = true; $('hcMenuNav')?.setAttribute('aria-expanded', 'false');
  }
  // the side menu: a fresh start
  const navigate = (route) => {
    trail = [];
    const hash = route === 'home' ? '' : '#/' + route;
    if ((location.hash || '') === hash) go(route, true); else location.hash = hash || '#/';
  };
  // HomeCore's own back arrows (a page's, Settings') go back along the trail when it leads somewhere other than Home
  root.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-hc-back],[data-area-back],#settingsBack');
    if (!b) return;
    // a HomeCore settings page on a phone: back to its list
    if (b.id === 'settingsBack' && settingsView.classList.contains('hcSetOpen')) { ev.stopImmediatePropagation(); ev.preventDefault(); setOpen(null); return; }
    if (b.matches('[data-hc-back]') || (trail.length && !BOARDS.has(trail[trail.length - 1])) || b.id === 'settingsBack') { ev.stopImmediatePropagation(); ev.preventDefault(); back(); }
  }, true);

  // a card's title that opens a page of its own (Home's Activity): from another page, so with ‹ back; not while editing
  root.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-hc-open]');
    if (!t || app.classList.contains('tfEditing')) return;
    ev.stopPropagation();
    ctx.go(t.dataset.hcOpen);
  }, true);
  root.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-hc-go],[data-hc-more],[data-hc-close],[data-hc-search],#hcMenuNav,.hcDrawer');
    if (!t) { if (!more.hidden && !ev.target.closest('.hcMoreMenu')) closeMenus(); return; }
    if (t.matches('[data-hc-go]')) { navigate(t.dataset.hcGo); return; }
    if (t.matches('[data-hc-search]')) { closeMenus(); openSearch(ctx); return; }
    if (t.matches('[data-hc-more]')) {
      const open = more.hidden;
      closeMenus();
      if (open) {
        const r = t.getBoundingClientRect();
        more.hidden = false; t.setAttribute('aria-expanded', 'true');
        more.style.left = r.right + 12 + 'px';
        more.style.top = Math.max(20, Math.min(r.top, innerHeight - 20 - more.offsetHeight)) + 'px';
        more.querySelector('button')?.focus();
      }
      return;
    }
    if (t.id === 'hcMenuNav') { drawer.hidden = false; t.setAttribute('aria-expanded', 'true'); drawer.querySelector('[data-hc-close]').focus(); return; }
    if (t.matches('[data-hc-close]') || (t === drawer && ev.target === drawer)) closeMenus();
  });
  root.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && (!more.hidden || !drawer.hidden)) { ev.preventDefault(); closeMenus(); } });
  // ⌘K / Ctrl+K or "/" opens Search, as in Home Assistant
  addEventListener('keydown', (ev) => {
    const typing = ev.composedPath().some((el) => el instanceof HTMLElement && (el.matches('input,textarea,select') || el.isContentEditable));
    if (((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') || (ev.key === '/' && !typing)) { ev.preventDefault(); openSearch(ctx); }
  });
  addEventListener('hashchange', () => { trail = []; go(location.hash.replace(/^#\/?/, '') || 'home'); });

  /* Settings, as Matt asked on 9 Nov: no Show density; each group's title inside its card (a card header, 18 in);
     Lights shown as cards by default, with a Cards | Table choice */
  (function tuneSettings() {
    const pane = $('housePane');
    if (!pane) return;
    $('densityToggle')?.closest('.toggleRow')?.remove();
    pane.querySelectorAll('.tfSetGroup').forEach((g) => {
      const label = g.querySelector(':scope > .sectionLabel'), list = g.querySelector(':scope > .toggleList');
      if (label && list) { label.className = 'hcCardTitle'; list.prepend(label); }
    });
    const lights = pane.querySelector('[data-house-pane="lights"] > .card');
    if (lights) {
      const KEY = 'homecore-demo-light-view';
      let view = 'cards';
      try { view = localStorage.getItem(KEY) || 'cards'; } catch (_e) { /* cards */ }
      // the Devices page's toolbar (Matt, 26 Nov): Filters, a search, grouping, sorting, then Table or Cards as icons
      const LIST_KEY = 'homecore-demo-light-list';
      let list = { q: '', group: 'area', sort: 'name' };
      try { list = { ...list, ...JSON.parse(localStorage.getItem(LIST_KEY) || '{}') }; } catch (_e) { /* the defaults */ }
      const count = Object.keys(getHass()?.states || {}).filter((id) => id.startsWith('light.')).length;
      lights.insertAdjacentHTML('afterbegin', '<div class="hcToolbar hcLightView">' +
        '<button class="hcBtn" type="button" data-oops>' + icon('mdi:filter-variant') + 'Filters</button>' +
        '<label class="hcSearch">' + icon('mdi:magnify') + '<input class="addInput" type="search" placeholder="Search ' + count + ' lights" aria-label="Search lights" data-light-q></label>' +
        '<select class="settingsSelect" data-light-group aria-label="Group by"><option value="area">Group by room</option><option value="none">No grouping</option></select>' +
        '<select class="settingsSelect" data-light-sort aria-label="Sort by"><option value="name">Sort by name</option><option value="area">Sort by room</option><option value="on">On first</option></select>' +
        '<div class="tfSeg hcViewSeg" role="group" aria-label="Show lights as">' +
        '<button type="button" data-light-view="table" title="Table" aria-label="Table">' + icon('mdi:format-list-bulleted') + '</button><button type="button" data-light-view="cards" title="Cards" aria-label="Cards">' + icon('mdi:view-grid-outline') + '</button></div></div>');
      const bar = lights.querySelector('.hcLightView');
      bar.querySelector('[data-light-q]').value = list.q; bar.querySelector('[data-light-group]').value = list.group; bar.querySelector('[data-light-sort]').value = list.sort;
      const keep = () => { try { localStorage.setItem(LIST_KEY, JSON.stringify(list)); } catch (_e) { /* this visit only */ } homecore.resync?.(); };
      bar.addEventListener('input', (ev) => { if (ev.target.matches('[data-light-q]')) { list.q = ev.target.value; keep(); } });
      bar.addEventListener('change', (ev) => { if (ev.target.matches('[data-light-group]')) { list.group = ev.target.value; keep(); } if (ev.target.matches('[data-light-sort]')) { list.sort = ev.target.value; keep(); } });
      const show = (v) => {
        view = v;
        pane.classList.toggle('hcLightCards', v === 'cards');
        lights.querySelectorAll('[data-light-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lightView === v)));
        try { localStorage.setItem(KEY, v); } catch (_e) { /* this visit only */ }
      };
      lights.querySelector('.hcLightView').addEventListener('click', (ev) => { const b = ev.target.closest('[data-light-view]'); if (b) show(b.dataset.lightView); });
      show(view);
    }
    /* on a phone its tabs are a list, each opening its own page with ‹ back to the list, as Settings and My account do
       (Matt, 17 Nov: "follow the same navigation pattern and apply it across the settings") */
    // (Summaries' tab goes to the edit tray, below)
    const tabs = [...pane.querySelectorAll('.houseTabs [data-house-tab]')].filter((t) => t.dataset.houseTab !== 'sums');
    const SET_ICONS = { look: 'mdi:palette', style: 'mdi:view-grid-outline', lights: 'mdi:lightbulb', sources: 'mdi:chart-box-outline' };
    pane.querySelector('.houseTabs').insertAdjacentHTML('beforebegin', '<section class="card hcRowsCard hcSetList">' + tabs.map((t) =>
      '<button class="hcRow hcConfigRow" type="button" data-hc-set="' + t.dataset.houseTab + '"><span class="tfIcon hcChip">' + icon(SET_ICONS[t.dataset.houseTab] || 'mdi:cog') + '</span>' +
      '<span class="hcRowText"><span class="hcRowName">' + esc(t.textContent) + '</span></span><span class="hcRowEnd">' + icon('mdi:chevron-right') + '</span></button>').join('') + '</section>');
    const title = settingsView.querySelector('.settingsTitle'), titleText = title.textContent;
    setOpen = (k) => {
      settingsView.classList.toggle('hcSetOpen', Boolean(k));
      title.textContent = k ? pane.querySelector('[data-house-tab="' + k + '"]').textContent : titleText;
      if (k) pane.querySelector('[data-house-tab="' + k + '"]').click();
      window.scrollTo(0, 0);
    };
    pane.querySelector('.hcSetList').addEventListener('click', (ev) => { const b = ev.target.closest('[data-hc-set]'); if (b) setOpen(b.dataset.hcSet); });
  })();
  // Appearance: the cards, the background and the stroke (Matt, 9 Nov)
  mountLook(root, { toast: (msg) => toaster.show?.(msg) });
  /* anything that should go somewhere but isn't designed yet (data-oops) says so (Matt, 9 Nov; its illustration from Figma "Popup · Oops"): HomeCore's popup, Close
     or Add to the list (which says thanks in HomeCore's toast) */
  function oops() {
    app.querySelector('.hcOops')?.remove();
    app.insertAdjacentHTML('beforeend', '<div class="tfMoreBackdrop hcOops"><div class="tfMore hcOopsCard" role="dialog" aria-modal="true" aria-labelledby="hcOopsTitle">' +
      '<div class="hcOopsTitle" id="hcOopsTitle">Oops!</div><p class="hcOopsLine">We haven\'t designed this yet. Let\'s add it to the list :)</p>' +
      '<div class="hcArt hcArtOops"><img alt="" src="' + IMG.oopsTrees + '"></div>' +
      '<div class="hcOopsActions"><button class="pill" type="button" data-oops-close>Close</button><button class="primary" type="button" data-oops-add>Add to the list</button></div></div></div>');
    const pop = app.querySelector('.hcOops'), was = root.activeElement;
    const close = () => { root.removeEventListener('keydown', onKey, true); closeDialog(pop, () => pop.remove()); was?.focus?.({ preventScroll: true }); };
    const onKey = (ev) => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); close(); } };
    root.addEventListener('keydown', onKey, true);
    pop.addEventListener('click', (ev) => {
      if (ev.target === pop || ev.target.closest('[data-oops-close]')) close();
      else if (ev.target.closest('[data-oops-add]')) { close(); toaster.show?.('Added to the list'); }
    });
    pop.querySelector('[data-oops-add]').focus();
  }
  ctx.oops = oops;
  /* "this is an experimental area" (Matt, 28 Dec: "We added a pop-up window at the start of the homecore demo… Can you add
     that to this"): the HomeCore demo's concept popup (its bc9a0fc), worded for Labs. On Home the first time you land in each
     visit (after the load-in), closed with I understand; not inside the phone preview, which the page itself asks */
  const IDEA = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="3.4" fill="currentColor"/><rect x="10.5" y="8.9" width="3" height="1.5" rx=".6" fill="currentColor"/>' +
    '<path d="M6.3 3.2l1.4.8M17.7 3.2l-1.4.8M5.8 6.6h1.5M16.7 6.6h1.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" fill="none"/>' +
    '<circle cx="12" cy="15.2" r="2.9" fill="currentColor"/><path d="M5.6 23a6.4 4.6 0 0 1 12.8 0z" fill="currentColor"/></svg>';
  const CONCEPT = { title: 'This is an experimental area', intro: 'HomeCore Labs is an <strong>experimental area</strong>, not a preview of changes coming soon to Home Assistant. It\'s where we try out ideas and work out our problems in the open.',
    parts: [
      ['<strong>Suggestions or requests?</strong> Talk to the design team about our new design language.', [
        ['Get in touch with Matt', 'https://github.com/mbb365'],
        ['Follow the thread on Discord', 'https://discord.com/channels/330944238910963714/1513437075574096046'],
        ['Read the issue on GitHub', 'https://github.com/OpenHomeFoundation/roadmap/issues/127'],
      ]],
      ['<strong>Try it at home.</strong> Design 01 adds our design rules to your Home Assistant as switches you can turn on and off.', [['Download Design 01', 'https://github.com/mbb365/design-01']]],
    ], ok: 'Cool, I understand this is an experimental area' };
  let conceptShown = false; // (once a visit, kept in memory, as the demo's)
  function concept() {
    if (conceptShown || app.querySelector('.hcConceptPop') || new URLSearchParams(location.search).has('embed') || window.top !== window) return;
    conceptShown = true;
    const c = CONCEPT;
    app.insertAdjacentHTML('beforeend', '<div class="tfMoreBackdrop hcOops hcConceptPop"><div class="tfMore hcConceptCard" role="dialog" aria-modal="true" aria-labelledby="hcConceptTitle">' +
      '<div class="hcConceptHead"><span class="tfIcon hcConceptIcon">' + IDEA + '</span><div class="hcConceptTitle" id="hcConceptTitle">' + esc(c.title) + '</div></div>' +
      '<p class="hcConceptText">' + c.intro + '</p>' +
      '<div class="hcConceptParts">' + c.parts.map(([text, links]) => '<div class="hcConceptPart"><p class="hcConceptText">' + text + '</p><div class="hcConceptLinks">' + links.map(([link, href]) => '<a class="hcConceptLink" href="' + href + '" target="_blank" rel="noopener">' + esc(link) + '</a>').join('') + '</div></div>').join('') + '</div>' +
      '<div class="hcConceptFoot"><button class="primary" type="button" data-concept-ok>' + esc(c.ok) + '</button></div></div></div>');
    const pop = app.querySelector('.hcConceptPop'), was = root.activeElement;
    const close = () => { root.removeEventListener('keydown', onKey, true); closeDialog(pop, () => pop.remove()); was?.focus?.({ preventScroll: true }); };
    const onKey = (ev) => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); close(); } };
    root.addEventListener('keydown', onKey, true);
    pop.addEventListener('click', (ev) => { if (ev.target.closest('[data-concept-ok]')) close(); });
    pop.querySelector('[data-concept-ok]').focus({ preventScroll: true });
  }
  const conceptCheck = () => {
    if (app.classList.contains('hcIntro')) return; // after the load-in
    if (app.classList.contains('tfOverview') && !app.classList.contains('tfAreaOpen') && !app.classList.contains('hcOnPage')) concept();
  };
  new MutationObserver(conceptCheck).observe(app, { attributes: true, attributeFilter: ['class'] });
  setTimeout(conceptCheck, 2500);
  /* what isn't designed yet says so (data-oops). A popup's own tiles (Maintenance's Monstera, a summary's devices) now
     open the device over the popup, with Back to it, as Move Assistant v0.79 (Matt, 12 Nov: "open over it"; was one
     level down only, 10 Nov) */
  root.addEventListener('click', (ev) => { const t = ev.target.closest('[data-oops]'); if (t) { ev.preventDefault(); ev.stopPropagation(); oops(); } }, true);
  const topRight = shell.querySelector('.hcTopRight');
  /* the edit tick lives in the edit tray's head while editing (Matt, 9 Nov: the tray covered it), in place of Done */
  const trayHead = root.querySelector('.tfTrayHead');
  new MutationObserver(() => {
    const editing = app.classList.contains('tfEditing'), pen = $('dashEditNav');
    if (!pen || !trayHead) return;
    if (editing && pen.parentElement !== trayHead) trayHead.appendChild(pen);
    if (!editing && pen.parentElement === trayHead) topRight.appendChild(pen);
  }).observe(app, { attributes: true, attributeFilter: ['class'] });
  /* the summaries are chosen in the edit tray now (Matt, 9 Nov): a Summaries section whose button pops out the list,
     each with its switch; the Settings tab for them goes. The areas are listed in the tray's Areas tab itself now (Matt,
     16 Nov), each with its switch */
  (function choosersInTray() {
    $('housePane')?.querySelector('[data-house-tab="sums"]')?.remove();
    const inner = root.querySelector('.tfTrayInner'), headEl = inner?.querySelector('.tfTrayHead');
    if (!inner || !headEl) return;
    headEl.insertAdjacentHTML('afterend', '<section class="tfTraySection hcTraySums"><div class="sectionLabel">Summaries</div><p class="tfTrayNote">Which summaries show under the title.</p>' +
      '<button class="pill tfTrayAdd" type="button" data-hc-sums aria-expanded="false">Choose summaries</button></section>');
    const chooser = (btn, title, list, set) => {
      app.insertAdjacentHTML('beforeend', '<div class="card hcSumsPop" role="dialog" aria-label="' + esc(title) + '" hidden></div>');
      const pop = app.lastElementChild;
      const draw = () => {
        pop.innerHTML = '<div class="hcCardTitle">' + esc(title) + '</div>' + list().map((x) => '<div class="hcSumRow">' +
          '<button class="switch' + (x.on ? ' on' : '') + '" type="button" role="switch" aria-checked="' + x.on + '" aria-label="' + esc(x.name) + '" data-chosen="' + esc(x.key) + '"></button>' +
          '<span class="tfIcon hcChip" style="color:' + esc(x.colour || 'var(--hc-icon-ink)') + '" data-icon-for="" data-icon-name="' + esc(x.icon) + '"></span><span class="hcRowName">' + esc(x.name) + '</span></div>').join('');
        homecore.paint(pop);
      };
      const place = () => { const r = btn.getBoundingClientRect(); pop.style.top = Math.max(16, Math.min(r.top - 12, innerHeight - pop.offsetHeight - 16)) + 'px'; };
      const close = () => { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
      btn.addEventListener('click', () => { if (!pop.hidden) { close(); return; } app.querySelectorAll('.hcSumsPop:not([hidden])').forEach((p) => p.dispatchEvent(new Event('hc-close'))); draw(); pop.hidden = false; btn.setAttribute('aria-expanded', 'true'); place(); });
      pop.addEventListener('hc-close', close);
      pop.addEventListener('click', (ev) => { const sw = ev.target.closest('[data-chosen]'); if (!sw) return; const on = !sw.classList.contains('on'); set(sw.dataset.chosen, on); sw.classList.toggle('on', on); sw.setAttribute('aria-checked', String(on)); });
      new MutationObserver(() => { if (!app.classList.contains('tfEditing')) close(); }).observe(app, { attributes: true, attributeFilter: ['class'] });
      root.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !pop.hidden) { ev.stopPropagation(); close(); btn.focus(); } }, true);
    };
    chooser(inner.querySelector('[data-hc-sums]'), 'Summaries', () => homecore.sums(), (k, on) => homecore.setSum(k, on));
  })();
  document.fonts?.ready.then(() => homecore.refit());
  go(location.hash.replace(/^#\/?/, '') || 'home');
  mountIntro(root, app); // the load-in, once
  // the On icons page's phone reaches in here: its app to measure, and a way to redraw its lit icons
  window.__hcLabs = { app, retint() { loadTint(); homecore.retint(); } };
  // its tweaker, on the dev server only (never in the built site): delete this line and intro-tweaker.js to drop it
  // (the areas lab has no load-in tweaker: it covered the cards)
  return { go };
}
