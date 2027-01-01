/* ---------- The Mars rebels' art (v3.33) ----------
   Farmers and miners: faded canvas, denim and tan, straw hats, caps, head wraps, goggles, welding masks, one or two mismatched bits of
   armour each, patched farm machines. Flat crisp shapes, one dark outline, no glow. Never a team colour: everyone carries the rebels' rust
   (TEAM_RB.main): an armband or a scarf on the people, a painted hand with one finger cut short on the machines. A person's look comes from
   its id (RBL), so a crowd never looks copied; each look and pose is cached like every other ground unit's (rbPose, from sprPose).
   Origin at the feet, facing +x, up is -y; people stand about 20 high beside the Marine's 26. */
const RBRUST = '#a8502a', TEAM_RB = { main: RBRUST, hull: '#5c2c18', dark: '#3d1d10', light: '#cf7a4c', glow: '168,80,42' };
const RBC = { line: '#1d1813', steel: '#a9ada8', steelD: '#5d605c', wood: '#8a5a33', tyre: '#2a2724', boot: '#3b2c20', straw: '#e3c477', strawD: '#b18e48', denim: '#7796ba', denimD: '#587391', tan: '#d8b880', canvas: '#c2b88e', olive: '#a3a970', cream: '#ece2c6', brown: '#9c7850', grey: '#a3a097' };
// hat: straw, cap, wrap, mask (a welding mask), hood; top: shirt or jacket; over: overalls or an apron over it; armour: shoulder, chest, knee; rust: band or scarf
const RBL = {
  rbhand: [
    { hat: 'straw', skin: '#a8714b', top: RBC.cream, over: RBC.denim, legs: RBC.denim, rust: 'scarf', tool: 'shovel' },
    { hat: 'cap', hatC: '#7796ba', skin: '#7d5238', top: RBC.olive, legs: RBC.brown, rust: 'band', armour: 'shoulder', tool: 'pipe' },
    { hat: 'mask', skin: '#94633f', top: RBC.tan, over: RBC.brown, legs: RBC.grey, rust: 'band', tool: 'pipe' },
    { hat: 'wrap', hatC: RBC.cream, goggles: 1, skin: '#8a5a3c', top: RBC.denim, legs: RBC.canvas, rust: 'scarf', armour: 'knee', tool: 'shovel' },
    { hat: 'straw', skin: '#c08a60', beard: '#b9b4a6', top: '#c99a3c', legs: RBC.denimD, rust: 'band', armour: 'chest', tool: 'pipe' } ],
  rbrifle: [
    { hat: 'straw', skin: '#94633f', top: RBC.tan, coat: 1, legs: RBC.denim, rust: 'scarf' },
    { hat: 'cap', hatC: '#c2b48c', skin: '#b07b55', beard: '#4a3626', top: RBC.denim, legs: RBC.canvas, rust: 'band', armour: 'shoulder' },
    { hat: 'wrap', hatC: '#c99a3c', goggles: 1, skin: '#7d5238', top: RBC.olive, coat: 1, legs: RBC.grey, rust: 'band' },
    { hat: 'hood', hatC: RBC.canvas, skin: '#a8714b', top: RBC.cream, over: RBC.brown, legs: RBC.brown, rust: 'scarf', armour: 'chest' } ],
  rbflame: [
    { hat: 'cap', hatC: '#7d7a70', goggles: 1, skin: '#94633f', top: RBC.canvas, over: RBC.brown, legs: RBC.denim, rust: 'scarf', bag: 1 },
    { hat: 'wrap', hatC: '#7f8a98', goggles: 1, skin: '#7d5238', top: '#c99a3c', legs: RBC.grey, rust: 'scarf', armour: 'chest', bag: 1 },
    { hat: 'mask', skin: '#a8714b', top: RBC.denim, over: RBC.tan, legs: RBC.brown, rust: 'band', bag: 1 } ],
  rbtruck: [{ body: '#8b9374', door: '#ddd2b4', hood: '#8b9374' }, { body: '#b59a62', door: '#ddd2b4', hood: '#6f8291' }],
  rbtractor: [{}],
};
const RB_BOX = { rbhand: [-16, -31, 36, 34], rbrifle: [-13, -28, 34, 31], rbflame: [-14, -33, 32, 36], rbtruck: [-27, -37, 54, 40], rbtractor: [-28, -54, 62, 57] };
Object.assign(UVIS, { rbhand: { h: 20, w: 6.5 }, rbrifle: { h: 20, w: 6.5 }, rbflame: { h: 20, w: 6.5 }, rbtruck: { h: 27, w: 18 }, rbtractor: { h: 43, w: 22 } });

const rbFill = (c, pts, fill, lw = 0.7) => { poly(c, pts); c.fillStyle = fill; c.fill(); c.strokeStyle = RBC.line; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); };
const rbDisc = (c, x, y, r, fill, lw = 0.7) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); if (lw) { c.strokeStyle = RBC.line; c.lineWidth = lw; c.stroke(); } };
function rbLimb(c, pts, w, col) { // an arm or a leg: a thick line with the dark outline round it
  c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  c.strokeStyle = RBC.line; c.lineWidth = w + 1.3; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.lineCap = 'butt';
}
// The rebels' mark: a painted hand, one finger cut short. (x, y) the wrist, s its height
function rbMark(c, x, y, s) {
  const k = s / 10; c.fillStyle = RBRUST; c.fillRect(x - 2.6 * k, y - 5.2 * k, 5.2 * k, 5.2 * k);
  [[-2.6, 4.2], [-1.25, 4.8], [0.1, 1.5], [1.45, 3.8]].forEach(([a, h]) => c.fillRect(x + a * k, y - (5.1 + h) * k, 1.1 * k, h * k));
  poly(c, [[x + 2.5 * k, y - 1.2 * k], [x + 5 * k, y - 4.6 * k], [x + 4 * k, y - 5.4 * k], [x + 2.5 * k, y - 3.6 * k]]); c.fill();
}
function rbHead(c, L, x, y) { // head, face and hat; (x, y) the chin's base
  rbDisc(c, x + 0.3, y - 2.5, 2.7, L.skin);
  if (L.beard) rbFill(c, [[x - 0.6, y - 2], [x + 2.9, y - 2.2], [x + 2.4, y + 0.9], [x + 0.6, y + 0.9]], L.beard, 0.5);
  if (L.hat === 'straw') { rbFill(c, [[x - 2.4, y - 4], [x - 1.9, y - 7.3], [x + 2.3, y - 7.3], [x + 2.9, y - 4]], RBC.straw); rbFill(c, [[x - 6.2, y - 3.3], [x - 2, y - 4.9], [x + 3, y - 4.9], [x + 7, y - 3.1], [x + 6.4, y - 2.4], [x - 5.6, y - 2.5]], RBC.straw); c.fillStyle = RBC.strawD; c.fillRect(x - 2.2, y - 5.6, 4.9, 0.9); }
  else if (L.hat === 'cap') { rbFill(c, [[x - 2.8, y - 3], [x - 2.3, y - 6], [x + 1.9, y - 6.2], [x + 3.1, y - 4.2], [x + 6, y - 3.5], [x + 5.8, y - 2.8], [x + 2.8, y - 3]], L.hatC); }
  else if (L.hat === 'wrap') { rbFill(c, [[x - 3, y - 1.6], [x - 3, y - 4.6], [x - 0.8, y - 6.4], [x + 2.2, y - 6], [x + 3.3, y - 3.8], [x - 1, y - 3.2], [x - 1.6, y + 0.6], [x - 4.6, y + 1.4]], L.hatC); }
  else if (L.hat === 'hood') { rbFill(c, [[x - 3.3, y + 0.8], [x - 3.2, y - 4.4], [x - 0.4, y - 6.5], [x + 2.8, y - 5.4], [x + 3, y - 4], [x + 0.6, y - 3.8], [x - 0.2, y + 0.8]], L.hatC); }
  else if (L.hat === 'mask') { rbFill(c, [[x - 2.8, y - 2.8], [x - 2.3, y - 5.6], [x + 1.4, y - 6]], RBC.brown); rbFill(c, [[x - 0.6, y - 6.2], [x + 3.2, y - 5.6], [x + 4.3, y - 1], [x + 2.8, y + 1.4], [x - 0.2, y + 0.4]], RBC.steel); c.fillStyle = '#16181a'; c.fillRect(x + 1, y - 4, 3, 1.5); }
  if (L.goggles) { c.fillStyle = RBC.line; c.fillRect(x - 2.4, y - 3.5, 5.2, 0.8); rbDisc(c, x + 2, y - 3, 1.3, '#cfe0d8', 0.6); }
}
// A person: legs (sw the stride), body, armour, head, mark. Returns nothing; the arms and what they hold are drawn by the caller after it
function rbPerson(c, L, sw, lean = 0) {
  const hip = -8.2, sh = -15.6;
  rbLimb(c, [[-0.9, hip], [-1 - sw * 0.5, -4.2], [-1.6 - sw, -0.9]], 2.3, shadeRb(L.legs)); rbFill(c, [[-3 - sw, 0], [-2.9 - sw, -1.8], [-0.5 - sw, -1.8], [1 - sw, 0]], RBC.boot, 0.5);
  rbLimb(c, [[1, hip], [1.4 + sw * 0.6, -4.3], [0.8 + sw, -0.9]], 2.4, L.legs); rbFill(c, [[-0.6 + sw, 0], [-0.5 + sw, -1.9], [2 + sw, -1.9], [3.5 + sw, 0]], RBC.boot, 0.5);
  if (L.armour === 'knee') rbFill(c, [[0.3 + sw * 0.5, -6.2], [3.3 + sw * 0.5, -5.6], [3 + sw * 0.5, -3], [0.4 + sw * 0.5, -3.2]], RBC.steel, 0.6);
  const low = L.coat ? -4.6 : -7.2;
  rbFill(c, [[-3 + lean, sh], [2.9 + lean, sh + 0.2], [3.6, hip + 0.6], [L.coat ? 4 : 3.3, low], [-3.9, low], [-3.6, hip]], L.top);
  if (L.over) { rbFill(c, [[-1 + lean, -13.2], [3.1 + lean, -13], [3.4, -7], [-3.7, -7], [-3.3, -10]], L.over, 0.55); c.strokeStyle = L.over; c.lineWidth = 1; c.beginPath(); c.moveTo(-0.4 + lean, -13); c.lineTo(-1.4 + lean, -15.4); c.stroke(); }
  if (L.armour === 'chest') rbFill(c, [[-1.4 + lean, -14.8], [3.6 + lean, -14.4], [3.9, -9.8], [-1, -9.4]], RBC.steel, 0.65);
  rbHead(c, L, 0.4 + lean, -15.9);
  if (L.rust === 'scarf') { rbFill(c, [[-2.9 + lean, -16.6], [3.2 + lean, -16.4], [2.8 + lean, -13.9], [-1 + lean, -14.2], [-6.2 + lean, -12.4], [-5.6 + lean, -14.8]], RBRUST, 0.6); }
  if (L.bag) rbFill(c, [[-6.2, -10.4], [-1.8, -10.4], [-1.6, -5.4], [-6.4, -5.4]], RBC.wood, 0.6);
}
function shadeRb(h) { const n = parseInt(h.slice(1), 16), f = 0.74; return `rgb(${(n >> 16) * f | 0},${((n >> 8) & 255) * f | 0},${(n & 255) * f | 0})`; } // the far side, darker
function rbArm(c, L, pts, near = 1) { // an arm with its armband or shoulder plate
  rbLimb(c, pts, 2.1, near ? L.top : shadeRb(L.top)); const h = pts[pts.length - 1]; rbDisc(c, h[0], h[1], 1.25, L.skin, 0.5);
  if (!near) return;
  const [a, b] = pts;
  if (L.rust === 'band') { const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, k = Math.atan2(b[1] - a[1], b[0] - a[0]); c.save(); c.translate(x, y); c.rotate(k); c.fillStyle = RBRUST; c.fillRect(-1.3, -1.9, 2.6, 3.8); c.strokeStyle = RBC.line; c.lineWidth = 0.5; c.strokeRect(-1.3, -1.9, 2.6, 3.8); c.restore(); }
  if (L.armour === 'shoulder') rbFill(c, [[a[0] - 2.8, a[1] + 1.4], [a[0] - 2, a[1] - 1.8], [a[0] + 1.6, a[1] - 2], [a[0] + 2.6, a[1] + 1]], RBC.steel, 0.65);
}
const rbLook = u => { const A = RBL[u.type]; return u.rbL ?? ((u.id || 0) % A.length); };
DRAW_U.rbhand = (c, T, u) => {
  const L = RBL.rbhand[u.rbL || 0], sw = u.moving ? Math.sin(u.anim * 9) * 3.4 : 0, r = Math.min(1, u.recoil || 0);
  const a = -1.95 + r * 2.1; // the tool: over the shoulder, swung down in front
  const hx = 3.6 + Math.cos(a) * 3, hy = -12 + Math.sin(a) * 3, ex = Math.cos(a), ey = Math.sin(a), tl = (d, n = 0) => [hx + ex * d - ey * n, hy + ey * d + ex * n];
  rbArm(c, L, [[1.4, -14], [3.4, -12.4], tl(-1.5)], 0);
  rbPerson(c, L, sw, 1 + r * 1.2);
  if (L.tool === 'shovel') { rbFill(c, [tl(-5, -0.6), tl(9, -0.6), tl(9, 0.6), tl(-5, 0.6)], RBC.wood, 0.5); rbFill(c, [tl(8.4, -1.9), tl(12, -2.3), tl(14.4, 0), tl(12, 2.3), tl(8.4, 1.9)], RBC.steel, 0.65); }
  else { rbFill(c, [tl(-4, -0.9), tl(11, -0.9), tl(11, 0.9), tl(-4, 0.9)], RBC.steel, 0.6); rbFill(c, [tl(9.6, -1.6), tl(12, -1.6), tl(12, 1.6), tl(9.6, 1.6)], RBC.steelD, 0.55); }
  rbArm(c, L, [[-0.6, -14.2], [1.8, -11.6], tl(1)]);
};
function rbGun(c, x, y, k = 1) { // a hunting rifle from the shoulder (x, y): wooden stock, a long thin barrel, a scope
  rbFill(c, [[x - 4 * k, y + 0.4], [x - 3.6 * k, y + 2.6], [x + 0.6, y + 1.2], [x + 6 * k, y + 1], [x + 6 * k, y - 0.6], [x, y - 0.6]], RBC.wood, 0.55);
  c.fillStyle = RBC.line; c.fillRect(x + 1, y - 1.2, 13.4 * k, 1.5); rbFill(c, [[x + 1.2, y - 2.6], [x + 5, y - 2.6], [x + 5, y - 1.1], [x + 1.2, y - 1.1]], RBC.steelD, 0.5);
}
DRAW_U.rbrifle = (c, T, u) => {
  const L = RBL.rbrifle[u.rbL || 0], sw = u.moving ? Math.sin(u.anim * 8) * 2.8 : 0, r = Math.min(1, u.recoil || 0) * 1.6, up = u.moving;
  rbPerson(c, L, sw, 0.2);
  c.save(); c.translate(1.4 - r, -13); if (up) c.rotate(0.3); // carried low on the move, level to shoot
  rbArm(c, L, [[0, -0.6], [3.4, 2.6], [6.4, 1.2]], 0); rbGun(c, 0, 0);
  rbArm(c, L, u.rbB ? [[-2.2, -0.8], [-0.4, 2.8], [2.4, -1.6]] : [[-2.2, -0.8], [-0.8, 3.2], [1.6, 1.4]]); // working the bolt: the hand up on it
  c.restore();
};
function rbBottleArt(c, x, y, a, s = 1, lit = 1, k = 0) { // a bottle with a burning rag, turned by a
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  rbFill(c, [[-1.5, 2.4], [1.5, 2.4], [1.5, -1], [0.7, -2], [0.7, -3.6], [-0.7, -3.6], [-0.7, -2], [-1.5, -1]], '#7ea38a', 0.5);
  if (lit) { rbFill(c, [[-1.5, -3.4], [1.5, -3.4], [1.9, -5.4], [0.4 + k, -8.6], [-0.6, -6.4], [-1.9, -5.6]], '#f0922b', 0.45); c.fillStyle = '#ffd35a'; poly(c, [[-0.7, -3.6], [0.8, -3.6], [0.2 + k * 0.6, -6.2]]); c.fill(); }
  c.restore();
}
DRAW_U.rbflame = (c, T, u) => {
  const L = RBL.rbflame[u.rbL || 0], sw = u.moving ? Math.sin(u.anim * 8.5) * 3 : 0, r = Math.min(1, u.recoil || 0);
  rbArm(c, L, [[1.2, -14], [4, -11.5], [5.6, -12.8]], 0);
  rbPerson(c, L, sw, r * 1.4);
  if (r > 0) rbArm(c, L, [[-0.6, -14.4], [3.4, -15.6], [7, -13.6]]); // just thrown
  else if (u.rbB) rbArm(c, L, [[-0.8, -14], [-2.2, -10.6], [-3.4, -8.6]]); // reaching into the bag for the next
  else { rbArm(c, L, [[-0.8, -14.4], [-4.8, -16.2], [-5.6, -20]]); rbBottleArt(c, -5.8, -22.4, -0.15); }
};
const rbWheel = (c, x, y, r, hub, a, n) => { // a tyre with lugs, a hub with bolts
  c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = RBC.tyre; c.strokeStyle = RBC.line; c.lineWidth = 0.8;
  c.beginPath(); for (let i = 0; i < n * 2; i++) { const q0 = i * Math.PI / n, q1 = (i + 1) * Math.PI / n, R = i % 2 ? r : r - r * 0.09; c.lineTo(Math.cos(q0) * R, Math.sin(q0) * R); c.lineTo(Math.cos(q1) * R, Math.sin(q1) * R); } c.closePath(); c.fill(); c.stroke();
  rbDisc(c, 0, 0, r * 0.58, hub); c.fillStyle = RBC.line; for (let i = 0; i < 5; i++) { const q = i * 1.2566; c.beginPath(); c.arc(Math.cos(q) * r * 0.36, Math.sin(q) * r * 0.36, r * 0.085, 0, 7); c.fill(); } rbDisc(c, 0, 0, r * 0.14, RBC.steelD, 0.4); c.restore();
};
DRAW_U.rbtruck = (c, T, u) => {
  const L = RBL.rbtruck[u.rbL || 0], a = u.moving ? u.anim * 8 : 0, r = Math.min(1, u.recoil || 0), g = u.rbA || 1, j = u.moving ? Math.sin(u.anim * 16) * 0.35 : 0;
  c.save(); c.scale(0.88, 0.88); c.translate(0, j);
  // the gunner and the gun on its post, turned to the side it fires at (about x = -9)
  c.save(); c.translate(-9, 0); c.scale(g, 1);
  const G = { ...RBL.rbrifle[1], hat: 'cap', hatC: '#c99a3c', top: RBC.cream, rust: 'scarf', armour: 0, beard: 0, goggles: 1 };
  rbFill(c, [[-8.4, -21], [-2.6, -21], [-2, -9], [-9, -9]], G.top); rbHead(c, G, -5.2, -21.4);
  rbFill(c, [[-8.6, -22], [-2.4, -21.8], [-2.8, -19.5], [-6, -19.8], [-11.4, -18], [-10.8, -20.6]], RBRUST, 0.6);
  c.fillStyle = RBC.line; c.fillRect(1.6, -22, 2, 12);
  c.save(); c.translate(-r * 1.4, 0); c.fillStyle = RBC.line; c.fillRect(-2, -25, 9, 3.6); c.fillRect(6, -24, 9.5, 1.9); rbFill(c, [[0.4, -22], [4, -22], [4, -18.2], [0.4, -18.2]], '#c99a3c', 0.55); c.restore();
  rbFill(c, [[4.6, -28.4], [7.2, -27.6], [7.2, -18], [4.6, -17.4]], RBC.steel, 0.7); // a welded plate for cover
  rbLimb(c, [[-4.4, -19.6], [-2.6, -17.6], [-0.8, -21.6]], 2, G.top); c.restore();
  // body: bed, cab, hood
  rbFill(c, [[-22, -14], [-1, -14], [-1, -5], [-22, -5]], L.body, 0.9);
  rbFill(c, [[-2, -5], [-2, -20.4], [7.6, -20.4], [11, -13.6], [11, -5]], L.body, 0.9);
  rbFill(c, [[10.4, -13.8], [20.6, -12.4], [21.6, -10], [21.6, -5], [10.4, -5]], L.hood, 0.9);
  rbFill(c, [[0.2, -19], [6.8, -19], [9.2, -14], [0.2, -14]], '#394347', 0.6); c.fillStyle = '#9fb3b4'; poly(c, [[1, -18.2], [3.4, -18.2], [1.8, -14.8], [1, -14.8]]); c.fill();
  rbFill(c, [[-0.8, -13.4], [9, -13.4], [9, -5.4], [-0.8, -5.4]], L.door, 0.6); rbMark(c, 3.6, -5.8, 7.2);
  rbFill(c, [[-20.4, -12.6], [-11.4, -13], [-11, -7.8], [-20, -7.4]], RBC.steelD, 0.6); // a plate bolted to the bed
  c.fillStyle = RBC.line; for (const [x, y] of [[-19.2, -11.6], [-12.8, -11.8], [-19, -8.6], [-12.6, -8.8]]) c.fillRect(x, y, 1, 1);
  c.fillStyle = '#8a4a2c'; c.fillRect(13, -7.4, 5, 1.6); c.fillRect(-9, -7.6, 4, 1.8); c.fillStyle = RBC.cream; c.fillRect(19.6, -10.6, 1.7, 2.6);
  rbFill(c, [[20.4, -5.6], [23.4, -5.6], [23.4, -3.2], [20.4, -3.2]], RBC.steel, 0.6); c.translate(0, -j);
  rbWheel(c, -13.4, -4.6, 5.1, '#a89a7c', a, 9); rbWheel(c, 14, -4.6, 5.1, '#a89a7c', a + 0.4, 9); c.restore();
};
DRAW_U.rbtractor = (c, T, u) => {
  const a = u.moving ? u.anim * 2.4 : 0, r = Math.min(1, u.recoil || 0) * 2.4, j = u.moving ? Math.sin(u.anim * 9.6) * 0.5 : 0, RED = '#c75a40';
  c.save(); c.scale(0.9, 0.9);
  // exhaust
  c.save(); c.translate(0, j);
  rbFill(c, [[11.6, -20], [11.6, -36], [13.8, -36], [13.8, -20]], RBC.steelD, 0.6); rbFill(c, [[10.8, -36], [14.6, -36], [15.2, -38], [10.4, -38]], RBC.steelD, 0.5);
  // the one behind, standing on the plates; the one on the hood
  const A = RBL.rbrifle[0], B = RBL.rbrifle[2];
  c.save(); c.translate(-10, -27); rbPerson(c, { ...A, coat: 0 }, 2.2, 0.4); c.translate(1.4, -12); rbArm(c, A, [[0, -0.6], [3.4, 2.6], [6.4, 1.2]], 0); rbGun(c, 0, 0, 0.9); rbArm(c, A, [[-2.2, -0.8], [-0.8, 3.2], [1.6, 1.4]]); c.restore();
  // engine and hood, patched
  rbFill(c, [[-1, -12], [-1, -23], [17.4, -21], [19, -18], [19, -11]], RED, 0.9);
  c.fillStyle = RBC.line; for (let i = 0; i < 4; i++) c.fillRect(12.6 + i * 1.5, -18.6, 0.7, 5.6);
  rbFill(c, [[0.6, -21.4], [10.4, -20.6], [10.2, -12.2], [0.8, -12]], RBC.cream, 0.7); rbMark(c, 5.2, -12.9, 7.4); c.fillStyle = RBC.line; for (const [x, y] of [[1.5, -20.3], [8.9, -19.7], [1.5, -14], [8.9, -14]]) c.fillRect(x, y, 1.1, 1.1);
  // kneeling on the hood, one hand on the plates
  c.save(); c.translate(3.4, -21.6); rbLimb(c, [[-1, -4], [2.6, -3.4], [1.8, -0.4]], 2.4, B.legs); rbLimb(c, [[-1.4, -4], [-4, -1]], 2.3, shadeRb(B.legs));
  rbFill(c, [[-3, -11.2], [2.8, -11], [2.4, -3.4], [-3.4, -3.4]], B.top); rbHead(c, B, 0.4, -11.6); c.translate(1.4, -8.8); rbGun(c, 0, 0, 0.85); rbArm(c, B, [[-2, -0.8], [-0.6, 3], [2.2, 1.4]]); c.restore();
  // the cab: mismatched plates round the seat
  rbFill(c, [[-21.4, -11], [-20.4, -29], [-9, -30.4], [-8.6, -11]], '#6f7f86', 0.9);
  rbFill(c, [[-9.6, -12], [-9.8, -28.6], [-0.4, -27.4], [0.8, -12]], RBC.cream, 0.9);
  rbFill(c, [[-20.2, -27.8], [-13.4, -28.6], [-13, -24.6], [-20.2, -24]], '#a5793f', 0.65); c.fillStyle = '#15181a'; c.fillRect(-8.2, -26.6, 6.4, 1.2);
  // arms to the blade, and the plow: a curved share with a worn bright edge
  rbFill(c, [[6, -9.4], [21, -8.4], [21, -5.6], [6, -6.2]], RBC.steelD, 0.7); c.restore();
  c.save(); c.translate(r, 0); c.beginPath(); c.moveTo(20.6, -18.6); c.quadraticCurveTo(18.6, -8, 29, -0.4); c.lineTo(22.4, 0); c.quadraticCurveTo(16.4, -6, 17.4, -18); c.closePath(); c.fillStyle = RBC.steel; c.fill(); c.strokeStyle = RBC.line; c.lineWidth = 0.9; c.stroke();
  c.fillStyle = '#d9dad2'; poly(c, [[22.4, -0.2], [29, -0.5], [26, -3]]); c.fill(); c.fillStyle = '#8a4a2c'; poly(c, [[18, -16], [19.8, -16.4], [19.6, -11.6], [18.2, -12]]); c.fill(); c.restore();
  rbWheel(c, 11.6, -5.8, 6.1, '#d0ad68', a * 2, 9); rbWheel(c, -12.4, -11.8, 12.2, '#d0ad68', a, 13);
  rbFill(c, [[-25, -18.6], [-21, -24.4], [-8.4, -25], [-0.6, -19], [-2, -17.6], [-9.6, -22.8], [-19.8, -22.2], [-23.4, -17.6]], RED, 0.8); c.restore(); // the mudguard
};
// The cached pose of a rebel (from sprPose): look, stride or wheel turn, recoil, bolt or bag, the truck's gun side
const RB_STEP = { rbhand: [9, 6], rbrifle: [8, 6], rbflame: [8.5, 6], rbtruck: [8, 6], rbtractor: [2.4, 24] };
function rbPose(u) {
  const box = RB_BOX[u.type]; if (!box) return null;
  if (u.type === 'rbbarn') { const D = m2BarnStep(u); return { key: 'rbbarn.' + D, box, u: { rbD: D } }; } // v3.39: mission 2's barn
  const rc = u.recoil > 0.02 ? Math.ceil(u.recoil * 4) / 4 : 0, L = rbLook(u), A = u.rbA || 1, cd = u.cd || 0;
  const B = u.type === 'rbrifle' ? (cd > 0.55 && cd < 1.45 ? 1 : 0) : u.type === 'rbflame' ? (cd > 1 && !rc ? 1 : 0) : 0;
  let q = 0, anim = 0;
  if (u.moving) { const [k, n] = RB_STEP[u.type], c = ((Math.round(u.anim * k / (2 * Math.PI) * n) % n) + n) % n; q = 1 + c; anim = c * 2 * Math.PI / n / k; }
  return { key: `${u.type}.${q}L${L}${B ? 'b' : ''}${A < 0 ? 'm' : ''}${rc ? 'f' + rc : ''}`, box, u: { anim, moving: q > 0, recoil: rc, rbL: L, rbB: B, rbA: A } };
}
// Black smoke from the Tractor's pipe: flat puffs that swell, drift back and shrink away; its engine is heard while it drives
const RB_ENG = new WeakMap();
function drawRbSmoke(c, u, w, t) {
  const x = w.x + u.face * 11.4 * US, y = w.y - 35.5 * US, n = u.moving ? 5 : 3, per = u.moving ? 1.3 : 2;
  for (let i = 0; i < n; i++) {
    const k = ((t / per + i / n + u.id * 0.37) % 1), R = (1.6 + 5.4 * k) * (k > 0.7 ? (1 - k) / 0.3 : 1) * US; if (R < 0.5) continue;
    c.beginPath(); c.arc(x - u.face * (k * k * 26 + Math.sin(i * 2.4) * 2 * k) * US, y - k * 20 * US, R, 0, 7); c.fillStyle = i % 2 ? '#3d3835' : '#544d48'; c.fill(); c.strokeStyle = '#151210'; c.lineWidth = 0.8; c.stroke();
  }
  if (u.moving) { const s = Math.floor(u.anim / 0.56); if (RB_ENG.get(u) !== s) { RB_ENG.set(u, s); sfx('rbengine', w.x); } }
}
// A burning patch: scorched ground and flat tongues of flame in three colours, dying down in its last second
function drawRbFire(c, a, t) {
  const w = P(a.u, a.v), R = RBF.r, ry = R * DY, grow = clamp((t - a.t0) / 0.25, 0, 1), h = grow * clamp((a.end - t) / 1.2, 0, 1);
  c.fillStyle = '#2a1c14'; c.beginPath(); c.ellipse(w.x, w.y, R * (0.5 + 0.5 * grow), ry * (0.5 + 0.5 * grow), 0, 0, 7); c.fill();
  c.strokeStyle = '#c4481c'; c.lineWidth = 1.4; c.stroke(); if (h <= 0) return;
  for (let i = 0; i < 17; i++) { // back to front
    const f = i / 16 * 2 - 1, q = (i * 0.618 + a.u * 0.013) % 1, x = w.x + (q * 2 - 1) * R * 0.88 * Math.sqrt(1 - f * f * 0.9), y = w.y + f * ry * 0.84;
    const H = (9 + 9 * ((i * 0.37) % 1) + 3.5 * Math.sin(t * 9 + i * 2.3)) * h, W = 4.6, l = Math.sin(t * 6 + i * 1.7) * 2.4;
    for (const [k, col] of [[1, '#cf451b'], [0.66, '#f0922b'], [0.34, '#ffd35a']]) { c.fillStyle = col; poly(c, [[x - W * k, y], [x - W * k * 0.7, y - H * k * 0.4], [x + l * k, y - H * k], [x + W * k * 0.8, y - H * k * 0.35], [x + W * k, y]]); c.fill(); }
  }
}
function drawRbProj(c, p, a, b) {
  if (p.weapon === 'rbbottle') {
    const k = clamp(p.t / p.T, 0, 1), e = P(p.tu, p.tv, 0), s = P(p.u, p.v, 0);
    c.strokeStyle = RBRUST; c.lineWidth = 1.3; c.setLineDash([4, 3]); c.beginPath(); c.ellipse(e.x, e.y, RBF.r, RBF.r * DY, 0, 0, 7); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(s.x, s.y, 3.4, 1.4, 0, 0, 7); c.fill();
    rbBottleArt(c, b.x, b.y, k * 9 * (p.tu >= p.su ? 1 : -1), 1.35, 1, Math.sin(p.t * 20)); return;
  }
  const mg = p.weapon === 'rbmg', d = Math.hypot(b.x - a.x, b.y - a.y) || 1, l = mg ? 9 : 16;
  c.strokeStyle = mg ? '#ffcf7a' : '#fff0c0'; c.lineWidth = mg ? 1.2 : 1.5; c.beginPath(); c.moveTo(b.x - (b.x - a.x) / d * l, b.y - (b.y - a.y) / d * l); c.lineTo(b.x, b.y); c.stroke();
}
Object.assign(FX6H, {
  rbgun(c, f) { // a muzzle flash off a vehicle: a flat star; the riders' rifles are heard here (the truck's gun from onFire)
    if (!f.sn) { f.sn = 1; if (f.rd) sfx('rbrifle', f.x); }
    const s = f.w === 'rbmg' ? 4.5 : 6; c.fillStyle = '#ffd35a'; poly(c, [[f.x, f.y - 1.5], [f.x + f.d * s * 0.5, f.y - s * 0.5], [f.x + f.d * s * 1.7, f.y], [f.x + f.d * s * 0.5, f.y + s * 0.5], [f.x, f.y + 1.5]]); c.fill();
  },
  rbram(c, f) { // the blade bites: clods thrown ahead along the strip
    const k = f.t / f.life; c.fillStyle = '#7b4a2c'; c.strokeStyle = RBC.line; c.lineWidth = 0.7;
    for (let i = 0; i < 9; i++) { const q = (i * 0.618) % 1, x = f.x + f.d * (26 + (10 + q * 30) * k) * 1.1, y = f.y + (i - 4) * 2.4 - Math.sin(k * Math.PI) * (8 + q * 14), s = (2.6 - 1.4 * k) * (0.8 + q * 0.6); poly(c, [[x - s, y], [x, y - s], [x + s, y], [x, y + s]]); c.fill(); c.stroke(); }
  },
  rbglass(c, f) { // glass everywhere, and the fuel catches
    if (!f.sn) { f.sn = 1; sfx('rbglass', f.x); }
    const k = f.t / f.life, R = 8 + 26 * k; c.fillStyle = k < 0.35 ? '#ffd35a' : '#f0922b';
    if (k < 0.6) { const pts = []; for (let i = 0; i < 18; i++) { const q = i * Math.PI / 9, r = (i % 2 ? 0.55 : 1) * R * (1 - k * 0.5); pts.push([f.x + Math.cos(q) * r, f.y - 4 + Math.sin(q) * r * 0.6]); } poly(c, pts); c.fill(); }
    c.fillStyle = '#cfe8d6'; for (let i = 0; i < 8; i++) { const q = i * 0.785 + 0.3, r = R * 1.25; poly(c, [[f.x + Math.cos(q) * r, f.y - 6 - Math.abs(Math.sin(q)) * r * (1 - k)], [f.x + Math.cos(q) * r + 2.4, f.y - 5 - Math.abs(Math.sin(q)) * r * (1 - k)], [f.x + Math.cos(q) * r + 0.6, f.y - 8.4 - Math.abs(Math.sin(q)) * r * (1 - k)]]); c.fill(); }
  },
});
