/* ---------- Ferals (v3.18, batch 7h): the neutral guardians' art ----------
   Bone-coloured, no team colour, flat and crisp (one dark outline, no glow, blur or filters). Drawn live (at most 11 on a map): the
   Feral Brute, a hunched heavy beast with tusks and back plates; the Feral Howler, a lean long-necked spitter whose jaw opens as it
   fires. DRAW_U's signature (c, T, u): T is ignored. Origin at the feet, facing +x, up is -y. */
const FER7C = { bone: '#ddd3b8', shade: '#b3a585', dark: '#5a4d3a', line: '#2b241b', mark: '#7b5c3e', eye: '#1c1712' };
function fer7Path(c, pts) { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); }
function fer7Fill(c, pts, fill) { fer7Path(c, pts); c.fillStyle = fill; c.fill(); c.stroke(); }
DRAW_U.ferb7 = (c, T, u) => {
  const C = FER7C, w = u.moving ? Math.sin((u.anim || 0) * 9) * 2.2 : 0, r = Math.min(1, u.recoil || 0) * 3;
  c.lineJoin = 'round'; c.lineWidth = 1.3; c.strokeStyle = C.line;
  // far legs (shade), near legs (bone)
  fer7Fill(c, [[-12 - w, 0], [-8 - w, 0], [-7, -9], [-12, -9]], C.shade); fer7Fill(c, [[6 + w, 0], [10 + w, 0], [11, -9], [6, -9]], C.shade);
  fer7Fill(c, [[-9 + w, 0], [-4 + w, 0], [-3, -10], [-9, -10]], C.bone); fer7Fill(c, [[9 - w, 0], [14 - w, 0], [14, -10], [8, -10]], C.bone);
  // body: a high hump over the shoulders
  c.beginPath(); c.moveTo(-15, -9); c.quadraticCurveTo(-16, -19, -6, -24); c.quadraticCurveTo(6, -28, 13, -19); c.lineTo(15, -11); c.quadraticCurveTo(0, -6, -15, -9); c.closePath();
  c.fillStyle = C.bone; c.fill(); c.stroke();
  // back plates and rust marks
  for (const [x, y, h] of [[-9, -22, 5], [-3, -25, 6], [4, -26, 6]]) fer7Fill(c, [[x - 2.5, y + 1], [x + 2.5, y + 1], [x, y - h]], C.dark);
  c.fillStyle = C.mark; c.fillRect(-10, -15, 2, 4); c.fillRect(-5, -14, 2, 4); c.fillRect(0, -15, 2, 4);
  // head, low and forward (pushed back by a swing: recoil), jaw and tusks
  const hx = 14 + r;
  fer7Fill(c, [[hx - 3, -20], [hx + 7, -20], [hx + 10, -15], [hx + 8, -11], [hx - 2, -11]], C.bone);
  fer7Fill(c, [[hx - 1, -11], [hx + 8, -11], [hx + 6, -8], [hx, -8]], C.shade);
  fer7Fill(c, [[hx + 6, -12], [hx + 11, -14], [hx + 12, -19], [hx + 9, -14]], '#efe8d6');
  c.fillStyle = C.eye; c.fillRect(hx + 3, -18, 2.2, 1.6);
};
DRAW_U.ferh7 = (c, T, u) => {
  const C = FER7C, w = u.moving ? Math.sin((u.anim || 0) * 10) * 2.4 : 0, op = Math.min(1, (u.recoil || 0) * 1.4) * 4;
  c.lineJoin = 'round'; c.lineWidth = 1.2; c.strokeStyle = C.line;
  // tail
  fer7Fill(c, [[-8, -13], [-19, -17], [-21, -15], [-9, -10]], C.shade);
  // legs: two digitigrade legs
  fer7Fill(c, [[-6 - w, 0], [-2 - w, 0], [-2, -5], [0, -11], [-4, -11], [-6, -5]], C.shade);
  fer7Fill(c, [[1 + w, 0], [5 + w, 0], [5, -5], [7, -11], [3, -11], [1, -5]], C.bone);
  // lean body leaning forward, spines on the back
  c.beginPath(); c.moveTo(-9, -10); c.quadraticCurveTo(-8, -19, 2, -20); c.lineTo(9, -19); c.lineTo(8, -12); c.quadraticCurveTo(0, -8, -9, -10); c.closePath(); c.fillStyle = C.bone; c.fill(); c.stroke();
  for (const [x, y] of [[-6, -17], [-2, -19], [2, -20]]) fer7Fill(c, [[x - 1.6, y + 1], [x + 1.8, y + 0.5], [x - 1, y - 5]], C.dark);
  c.fillStyle = C.mark; c.fillRect(-4, -14, 6, 1.6);
  // long neck up and forward, the head with a jaw that drops as it spits
  fer7Fill(c, [[6, -19], [11, -26], [14, -25], [10, -17]], C.bone);
  fer7Fill(c, [[10, -29], [18, -27], [20, -24], [12, -23]], C.bone);
  fer7Fill(c, [[12, -23], [19, -23 + op], [17, -20 + op], [11, -21]], C.shade);
  c.fillStyle = C.eye; c.fillRect(13.5, -27, 2, 1.6);
};
