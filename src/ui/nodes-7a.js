/* ---------- Batch 7a (v3.07): node types in the UI (b7a; nothing here acts without game.n7) ----------
   A tap on a typed node (nothing selected) opens the info card: its type, holder, capture time and effect; on a Relay you hold, the
   faction's button (Last Fist: drop new units here; Axiarchs: warp in here; Bloomhost: the Tunnel order exits here). Toasts for
   captures and the Supply Cache; the layout banner at the start of a match. Every number is read from N7. */
const capS7 = t => Math.round(CAP7_T * N7[t].cap * 10) / 10;
const RELAY7_TXT = {
  lastfist: () => `The Red Oath: your production buildings can drop new units here by pod (${N7.relay.pod} s, a marker shows where they land).`,
  axiarchs: () => `Axiarchs: units can warp in here (the normal warp-in plus ${N7.relay.warp} s), not while enemies stand on it.`,
  bloomhost: () => 'The Thrum: it counts as creep and as a tunnel exit: the Tunnel order brings units on your creep out here (no eruption).',
};
const inc7 = t => N7[t].inc > 0 && N7[t].inc < 1 ? ` It also pays ${N7[t].inc === 0.5 ? 'half' : Math.round(N7[t].inc * 100) + '%'} of a Refinery's income.` : ''; // the share of a Refinery's income a lasting type pays
const NODE7_TXT = {
  ref: () => `Income: +${NODE_INC.c} credits and +${NODE_INC.e} energy a second for its holder (a rich node more).`,
  tower: () => `Its holder sees ${!game || game.over || rwB8a(game) ? B8A.tower : N7.tower.sight} around it (map watchtowers see further).` + inc7('tower'),
  forge: () => `All of its holder's production runs ${Math.round((N7.forge.prod - 1) * 100)}% faster. Two Forges don't stack.` + inc7('forge'),
  relay: () => 'A forward reinforcement point, used differently by each faction. Nothing arrives instantly, and every arrival can be seen.' + inc7('relay'),
  spring: () => `Its holder's units within ${N7.spring.r} heal ${Math.round(N7.spring.heal * 100)}% of their health a second (it doesn't stack with other healing: the larger applies).` + inc7('spring'),
  gun: () => `A heavy cannon that fires for its holder: range ${game ? gunR7(game) : N7.gun.range}, ${N7.gun.dmg} damage every ${N7.gun.cd} s, ground units only. It can't be destroyed, only captured, and doesn't fire while neutral.` + inc7('gun'),
  vault: () => `The Citadel's treasury, inside the fortress: it pays its holder ${N7.vault.inc} times a Refinery's income (+${NODE_INC.c * N7.vault.inc} credits and +${NODE_INC.e * N7.vault.inc} energy a second) and takes ${capS7('vault')} s to capture. The Gun Emplacement beside it covers both gates.`, // v3.13 (b7e)
  cache: () => `Pays ${N7.cache.c} credits and ${N7.cache.e} energy once, to whoever captures it first; then it is depleted. The long capture is the risk: your army has to stand there.`,
};
function nodeAt7(x, y) { // the typed node under a tap (its badge or its ground), canvas px
  if (!game || !game.n7) return null;
  let best = null, bd = 30;
  for (const n of game.nodes) {
    if (!n.t7) continue;
    for (const z of [0, n.t7 === 'tower' ? 84 : 62]) { const w = P(n.u, n.v, z), sx = (w.x - cam.x) * V.S + V.cw / 2, sy = (w.y - YB()) * V.S + V.A, d = Math.hypot(sx - x, sy - y); if (d < bd) { bd = d; best = n; } }
  }
  return best;
}
function nodeTap7(x, y) {
  let n = nodeAt7(x, y); if (n) n = nodesSeen(game).find(m => m.id === n.id) || n; // v3.39: on Farm, as last seen
  if (!n) return false;
  showNode7(n); return true;
}
function showNode7(n) {
  const g = game, me = myS(), t = n.t7, f = facOf(g.sides[me].faction), who = n.dp7 ? 'Depleted' : n.owner === null ? 'Neutral' : n.owner === me ? 'Yours' : 'Enemy';
  $('infoPb').classList.add('hide');
  $('infoName').textContent = N7[t].name; $('infoSub').textContent = `${who} · capture ${capS7(t)} s${t === 'tower' && n.type === 'watchtower' ? ' · map watchtower' : ''}`;
  let body = `<div>${NODE7_TXT[t]()}</div>`;
  if (t === 'relay') {
    body += `<div style="margin-top:5px;color:var(--muted)">${RELAY7_TXT[f]()}</div>`;
    if (n.owner === me) { const sd = g.sides[me], key = f === 'lastfist' ? 'rl7' : f === 'axiarchs' ? 'wr7' : 'tr7', on = sd[key] === n.id;
      body += `<button id="relay7" class="btn" style="margin-top:7px">${on ? (f === 'lastfist' ? 'Units: back to base' : f === 'axiarchs' ? 'Warp: back to the warp point' : 'Tunnel: back to the Ruinmaw') : f === 'lastfist' ? 'Drop new units here' : f === 'axiarchs' ? 'Warp in here' : 'Tunnel exits here'}</button>`; }
  }
  $('infoBody').innerHTML = body; $('info').classList.remove('hide');
  const b = $('relay7'); if (b) b.onclick = ev => { ev.stopPropagation(); const r = setRelay7(game, myS(), n.id); toast(r.msg, r.ok ? 'ok' : 'bad'); showNode7(n); };
}
// The capture and cache toasts (handleEvents): the type's name and what it gives
function nodeToast7(e) {
  const me = e.side === myS(), nm = N7[e.t7].name;
  if (game.m2 && !me) return; // v3.37: the rebels holding or losing their own fields is no news
  if (e.lost) toast(me ? `You lost a ${nm}` : `Enemy lost a ${nm}`, me ? 'warn' : 'ok');
  else if (game.m2) toast(`Field taken: ${nm}`, 'ok');
  else toast(me ? `${nm} captured${e.t7 === 'ref' ? `: +${NODE_INC.c} credits, +${NODE_INC.e} energy per second` : ''}` : `Enemy captured a ${nm}`, me ? 'ok' : 'warn');
}
// The layout at the start of a match: one line per side's half of the map, from your side outward
function layoutLine7(g) {
  if (!g || !g.n7) return '';
  const me = myS(), hx = MAP.bases[me].hq[0], seen = new Set(), parts = [];
  const ns = g.nodes.filter(n => n.t7).sort((a, b) => Math.abs(a.u - hx) - Math.abs(b.u - hx));
  for (const n of ns) { const k = n.t7; if (seen.has(k)) continue; seen.add(k); parts.push(`${N7[k].name} ×${ns.filter(m => m.t7 === k).length}`); }
  return `${g.n7.sh ? 'Shuffled nodes' : 'Nodes'}: ${parts.join(' · ')}`;
}
