/* =====================================================================
   RENDER — side-scrolling battlefield with Colony-style isometric bases.
   Draw functions take a canvas context so the same art is reused for icons.
   ===================================================================== */
const TEAM = [
  { main: '#39c8ff', light: '#c4f3ff', hull: '#24506b', glow: '57,200,255', face: ['#7adcff', '#2ea6d6', '#1f7aa2'], core: '#bff2ff' },
  { main: '#ff4d4d', light: '#ffd0d0', hull: '#6b2626', glow: '255,77,77', face: ['#ff8a8a', '#d63d3d', '#a52c2c'], core: '#ffd0d0' },
  { main: '#e8c25a', light: '#fff1c4', hull: '#5e5030', glow: '232,194,90', face: ['#f2d98a', '#c9a646', '#9a7d30'] }, // v2.71: neutral (relic guards)
];
/* v2.93 (batch 6c, Part C3): team colours, picked per match (g.tc: the palette keys of side 0 and side 1, set by the UI from its
   own random roll, never the SIM's streams; saved with the match, never read by the SIM). Blue and Red are TEAM's two exactly.
   Green is an emerald (bluer and darker than Bloomhost's lime acid), Pearl a warm off-white, Onyx a dark graphite read through
   lighter steel trim (v3.06, batch 6l: its bright outline is gone). Every colour gets the same crisp dark outline baked into
   the sprite and building caches (teamEdge; edgeC its colour, OUTL_6L otherwise), and no glow.
   PAL_BAD lists the pairs never rolled (too alike, or red and green for colour-blind players). setTeams fills TEAM[0..1] (and the
   neutral relic guards' colour, slate when a team is Gold) and rebuilds every cache drawn from them. */
const PALETTE = {
  blue: Object.assign({ name: 'Blue' }, TEAM[0]),
  red: Object.assign({ name: 'Red' }, TEAM[1]),
  green: { name: 'Green', main: '#14c98a', light: '#b6f5dc', hull: '#155c45', glow: '20,201,138', face: ['#54dfab', '#12a873', '#0c7b55'] },
  gold: { name: 'Gold', main: '#ffb82e', light: '#ffecbe', hull: '#6e4f12', glow: '255,184,46', face: ['#ffcd66', '#dc961c', '#a86f10'] },
  purple: { name: 'Purple', main: '#a05cff', light: '#e4d2ff', hull: '#40236b', glow: '160,92,255', face: ['#bd8aff', '#8644e0', '#6430ad'] },
  pink: { name: 'Pink', main: '#ff38b4', light: '#ffcdea', hull: '#6e1a4d', glow: '255,56,180', face: ['#ff78cc', '#dc2896', '#a91d72'] },
  pearl: { name: 'Pearl', main: '#ece2d0', light: '#fffaf0', hull: '#6f6553', glow: '255,240,214', face: ['#f8f1e4', '#d2c4ab', '#a29275'], edgeC: 'rgba(44,38,29,0.85)' },
  onyx: { name: 'Onyx', main: '#25252e', plate: '#5b6275', light: '#b6c1da', hull: '#0d0d13', glow: '176,194,232', face: ['#585b6d', '#2a2a34', '#15151c'] }, // v3.06 (batch 6l): graphite with steel trim (lighter solid edges, no bright outline)
  // batch 9f: the factions' own colours (FAC_COLOR; the Axiarchs use Gold). mark: a clearer shade for tiny marks (minimap dots, readouts); rim: teamEdge's bone line; top: the lit upper edge of a unit's plates and badge: the fist badge's disc (v3.34: the campaign's dark red, #86232a; #9e1b24 before); hit: what a hit unit flashes in (bone, as dark red barely lights up)
  oath: { name: 'Oath red', main: '#86232a', top: '#b64048', badge: '#9a2530', light: '#f3e2c8', hull: '#3a0d12', glow: '222,78,78', face: ['#b0383f', '#7c1f26', '#501318'], core: '#f3e2c8', mark: '#cf2f38', rim: '#f3e2c8',
    hit: { main: '#f3e2c8', light: '#fffaf0', hull: '#a07a68', glow: '243,226,200', face: ['#fff4e2', '#e2cfb2', '#b49c80'], core: '#fffaf0' } },
  thrum: { name: 'Thrum green', main: '#6cc414', light: '#e3ffb0', hull: '#23400a', glow: '132,214,40', face: ['#97e23c', '#5aa810', '#3c730c'], core: '#e3ffb0' },
};
/* Batch 9f: the "Faction" colour choice (the default): each side in its faction's colour. An opponent of the same faction gets a colour no
   faction owns. An opponent whose faction was rolled (Random in the match setup) is drawn everywhere in TEAM_HIDE, a neutral taupe,
   until the player has seen one of its units or buildings: the UI marks g.tc with a third entry '?' and teamsNow (every frame) drops it
   at that moment. Like the rest of g.tc it is saved with the match and never read by the SIM. */
const FAC_COLOR = { lastfist: 'oath', bloomhost: 'thrum', axiarchs: 'gold' };
const TEAM_HIDE = { name: 'Enemy', main: '#b39a86', light: '#efe3d8', hull: '#5a4b40', glow: '196,170,148', face: ['#cdb7a5', '#9c8471', '#75614f'] };
const foeSeen = (g, foe) => g.ents.some(e => e.side === foe && e.hp > 0 && visibleTo(g, 1 - foe, e)) || Object.values(viewFog(g).ghosts).some(gh => gh.side === foe && gh.fac); // the ghost an enemy HQ starts with has no faction until it is seen
function teamsNow(g) { // the match's colours as the player may know them now: what setTeams takes
  const tc = g && g.tc; if (!Array.isArray(tc) || tc[2] !== '?') return tc;
  const foe = 1 - (g.me | 0);
  if (g.over || foeSeen(g, foe)) { g.tc = tc.slice(0, 2); return g.tc; }
  return foe ? [tc[0], '?'] : ['?', tc[1]];
}
const PAL_KEYS = Object.keys(PALETTE);
const OUTL_6L = 'rgba(10,12,18,0.85)'; // v3.06 (batch 6l): every team's baked outline (Pearl keeps its warm dark one, edgeC)
const PAL_BAD = [['blue', 'purple'], ['red', 'pink'], ['pink', 'purple'], ['red', 'green'], ['blue', 'green'], ['oath', 'red'], ['oath', 'onyx'], ['oath', 'green'], ['thrum', 'green'], ['thrum', 'red']]; // batch 9f: Oath red with Thrum green is allowed: about 37 points of lightness apart. // blue and green: both cool cyan-leaning at phone size (the colours6c screenshots), and a tritan confusion pair // never rolled together (docs/FACTION_REWORK.md "Batch 6c")
const palOk = (a, b) => !!PALETTE[a] && !!PALETTE[b] && a !== b && !PAL_BAD.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
// [the player's colour, the opponent's]: mine a palette key (or 'random'/null); rnd defaults to Math.random (the UI's own dice)
function palRoll(mine, rnd = Math.random) {
  const a = PALETTE[mine] ? mine : PAL_KEYS[Math.floor(rnd() * PAL_KEYS.length)], ok = PAL_KEYS.filter(k => palOk(a, k) && !(a === 'gold' && k === 'thrum') && !(a === 'thrum' && k === 'gold')); // batch 9f: those two meet only as the factions' own colours (close for red-green colour-blind players)
  return [a, ok[Math.floor(rnd() * ok.length)]];
}
// Batch 9f: both sides in their factions' colours; the same faction twice (or a pair too alike): the opponent in one no faction owns
function palFaction(mine, foe, rnd = Math.random) {
  const a = FAC_COLOR[facOf(mine)], b = FAC_COLOR[facOf(foe)]; if (palOk(a, b)) return [a, b];
  const own = Object.values(FAC_COLOR), ok = PAL_KEYS.filter(k => palOk(a, k) && !own.includes(k));
  return [a, ok[Math.floor(rnd() * ok.length)]];
}
const TEAM_NEUTRAL = TEAM[2], TEAM_SLATE = { main: '#a9b3c2', light: '#eef2f7', hull: '#4a5263', glow: '200,210,224', face: ['#c6cfdb', '#8c97a8', '#69748a'] };
let TEAM_KEY = 'blue,red';
const TEAM_REB = { name: 'Rebels', main: '#c8703c', light: '#f0c9a4', hull: '#5c2c18', glow: '240,170,120', face: ['#cf7a4c', '#a8502a', '#7d3a1e'], mark: '#ffb47e' }; // v3.36: the rebels' side in campaign mission 2 (key 'reb': never rolled or chosen)
const palGet = k => k === '?' ? TEAM_HIDE : k === 'reb' ? TEAM_REB : PALETTE[k];
function setTeams(tc) { // tc: [side 0's key, side 1's key] ('?': a hidden opponent, batch 9f); anything else: Blue and Red
  const k = Array.isArray(tc) && (palOk(tc[0], tc[1]) || (tc[1] === 'reb' && PALETTE[tc[0]]) || (tc[0] === '?' && PALETTE[tc[1]]) || (tc[1] === '?' && PALETTE[tc[0]])) ? tc.slice(0, 2) : ['blue', 'red'], key = k.join();
  if (key === TEAM_KEY) return false;
  TEAM_KEY = key; TEAM[0] = palGet(k[0]); TEAM[1] = palGet(k[1]); TEAM[2] = k.includes('gold') ? TEAM_SLATE : TEAM_NEUTRAL;
  if (typeof teamRebuild === 'function') teamRebuild();
  return true;
}
const teamMark = s => TEAM[s].mark || TEAM[s].main; // batch 9f: tiny marks on dark ground (minimap, readouts, graphs)
const teamName = s => (TEAM[s] && TEAM[s].name) || (s ? 'Red' : 'Blue');
const M = { d: '#161e2c', m: '#2a3648', l: '#435269', h: '#7c8ba2' };
const MAT = { metal: ['#66779a', '#3e4b65', '#2a3448'], dark: ['#3a465c', '#262f42', '#1a2131'], light: ['#97a7c1', '#66758f', '#4c5a72'] };
const V = { cw: 0, ch: 0, dpr: 1, S: 1, S0: 1, zoom: 1, A: 0, ft: 0, fb: 0 };
const cam = { x: 0, vx: 0, y: 0, vy: 0 }; // y (v2.65): vertical pan on a deep map, in screen-world units (0 on Classic)
/* Batch 9d (no gameplay change): the wider view. Between the bars Y_BOT - Y_TOP world rows show (266 before: -174 to 92), and with the slimmer bars about a
   third more ground shows than before (at 667x375 +36%: 10% wider, 24% deeper), the units drawn 9% smaller; the middle row stays where it was.
   One fixed scale for every map and player (no map's length ever fitted the screen, Classic's included). No zoom during a match. */
const Y_TOP = -206, Y_BOT = 124;
const YB = () => Y_BOT + cam.y;          // v2.65: the world row at the tray's top edge, with the vertical pan (Classic: Y_BOT)
const GU0 = -500, UMIN = 0;
let GU1, GV0, GV1, HORIZON, UMAX, GB, CAMY; // v2.65: per map (MAP_HOOKS). CAMY: how far the camera pans up and down (Classic: 0)
const mapView = () => {
  const H = MAP.size.h / 2, deep = MAP.id !== 'classic' && H > 200;
  GU1 = L + 500; GV0 = deep ? -H - 60 : -260; GV1 = deep ? H + 280 : 480; HORIZON = GV0 * DY; UMAX = L;
  GB = { x0: GU0 - 10, x1: GU1 + 10, y0: HORIZON - 4, y1: GV1 * DY + 4 };
  const cy = (HORIZON - 30 - Y_TOP + H * DY + 30 - Y_BOT) / 2; // batch 9d: a map less deep than the view stands in its middle
  CAMY = deep ? { min: HORIZON - 30 - Y_TOP, max: H * DY + 30 - Y_BOT } : { min: 0, max: 0 }; if (CAMY.min > CAMY.max) CAMY.min = CAMY.max = cy; // how far the view may pan from Classic's framing (cam.y), from just above the horizon to just below the field
};
mapView(); MAP_HOOKS.push(mapView);
const PAD_H = 30, HQ_PAD_H = 36;
const gp = (u, v, z = 0) => [u, v * DY - z];                 // world plane → screen-world
const pt = (u, v, z = 0) => [(u + v) * IX, (v - u) * IY - z];  // building-local isometric → screen-world
function poly(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); }
function rr(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
// Isometric block: visible top, left face (−u side) and right face (+v side)
function sides(c, u, v, a, b, z, h, col) {
  poly(c, [pt(u - a, v - b, z), pt(u - a, v + b, z), pt(u - a, v + b, z + h), pt(u - a, v - b, z + h)]); c.fillStyle = col[1]; c.fill();
  poly(c, [pt(u - a, v + b, z), pt(u + a, v + b, z), pt(u + a, v + b, z + h), pt(u - a, v + b, z + h)]); c.fillStyle = col[2]; c.fill();
}
function box(c, u, v, a, b, z, h, col) {
  sides(c, u, v, a, b, z, h, col);
  poly(c, [pt(u - a, v - b, z + h), pt(u + a, v - b, z + h), pt(u + a, v + b, z + h), pt(u - a, v + b, z + h)]);
  c.fillStyle = col[0]; c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.09)'; c.lineWidth = 0.8; c.stroke();
}
function winL(c, u, v, a, b, z, h, n, col) { // window strip on the left face
  c.fillStyle = col;
  const step = 2 * b / n;
  for (let i = 0; i < n; i++) { const s0 = -b + step * (i + 0.22), s1 = s0 + step * 0.56; poly(c, [pt(u - a, v + s0, z), pt(u - a, v + s1, z), pt(u - a, v + s1, z + h), pt(u - a, v + s0, z + h)]); c.fill(); }
}
function winR(c, u, v, a, b, z, h, n, col) { // window strip on the right face
  c.fillStyle = col;
  const step = 2 * a / n;
  for (let i = 0; i < n; i++) { const s0 = -a + step * (i + 0.22), s1 = s0 + step * 0.56; poly(c, [pt(u + s0, v + b, z), pt(u + s1, v + b, z), pt(u + s1, v + b, z + h), pt(u + s0, v + b, z + h)]); c.fill(); }
}
function cone(c, u, v, r0, r1, z, h, c0, c1, top) {
  const [x, y0] = pt(u, v, z), rx0 = r0 * 1.2247, ry0 = r0 * 0.7071, rx1 = r1 * 1.2247, ry1 = r1 * 0.7071;
  c.beginPath(); c.moveTo(x + rx0, y0); c.ellipse(x, y0, rx0, ry0, 0, 0, Math.PI); c.lineTo(x - rx1, y0 - h); c.lineTo(x + rx1, y0 - h); c.closePath();
  const g = c.createLinearGradient(x - rx0, 0, x + rx0, 0); g.addColorStop(0, c0); g.addColorStop(1, c1);
  c.fillStyle = g; c.fill();
  if (top) { c.beginPath(); c.ellipse(x, y0 - h, rx1, ry1, 0, 0, Math.PI * 2); c.fillStyle = top; c.fill(); }
}
const cyl = (c, u, v, r, z, h, c0, c1, top) => cone(c, u, v, r, r, z, h, c0, c1, top);
function ring(c, u, v, r, z, col, lw) { const [x, y] = pt(u, v, z); c.strokeStyle = col; c.lineWidth = lw || 1.5; c.beginPath(); c.ellipse(x, y, r * 1.2247, r * 0.7071, 0, 0, Math.PI * 2); c.stroke(); }
function dome(c, u, v, r, z, c0, c1) {
  const [x, y] = pt(u, v, z), rx = r * 1.2247, ry = r * 0.7071;
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI); c.ellipse(x, y, rx, r * 1.05, 0, Math.PI, Math.PI * 2);
  const g = c.createRadialGradient(x - rx * 0.35, y - r * 0.6, r * 0.1, x, y, rx * 1.1); g.addColorStop(0, c0); g.addColorStop(1, c1);
  c.fillStyle = g; c.fill();
}
function glow(c, x, y, r, rgb, a) { // v3.06 (batch 6l): a crisp lit dot; the soft halo (2.2× its radius) is gone
  c.fillStyle = `rgba(${rgb},${Math.min(1, a * 1.15)})`; c.beginPath(); c.arc(x, y, r * 1.15, 0, 7); c.fill();
}
function beacon(c, u, v, z, T, t) { const [x, y] = pt(u, v, z); glow(c, x, y, 2, T.glow, 0.55 + 0.45 * Math.sin(t * 4)); }
function mast(c, u, v, z0, h, T, t) {
  const [x, y] = pt(u, v, z0);
  c.strokeStyle = M.h; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke();
  glow(c, x, y - h, 2, T.glow, 0.55 + 0.45 * Math.sin(t * 4 + u));
}
// Buildings (v2.7): each type has a static body, drawn once per tier and team into a cached bitmap (see BCACHE),
// and a few light animated parts drawn live on top (lights, guns, flags, crystal, flame). T1 is basic, T2 visibly
// reinforced, T3 a fortress. Every part stays on the building's pad and below its health bar (top ≥ −(half + h)).
const plinth = (c, half) => box(c, 0, 0, half + 2, half + 2, 0, 6, MAT.dark);
function trim(c, half, T, tier) { if (tier >= 2) sides(c, 0, 0, half + 2.2, half + 2.2, 1.5, tier >= 3 ? 3 : 1.6, T.face); } // team trim on the plinth
function pipe(c, a, b, w, col) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
function lamp(c, u, v, z, rgb, a, r = 1.8) { const [x, y] = pt(u, v, z); glow(c, x, y, r, rgb, a); }
const blink = (t, ph) => 0.5 + 0.5 * Math.sin(t * 4 + ph);
function gunAngle(b, x, y, def) { // screen angle from a gun's pivot (building-local x, y) to its target
  if (b && b.aim) { const s0 = P(b.u, b.v), d = P(b.aim.u, b.aim.v, b.aim.z); return Math.atan2(d.y - (s0.y + y * BS), d.x - (s0.x + x * BS)); }
  return b && b.side === 1 ? Math.PI - def : def;
}
function barrels(c, n, x0, len, gap, w) { for (let i = 0; i < n; i++) c.fillRect(x0, (i - (n - 1) / 2) * gap - w / 2, len, w); }

