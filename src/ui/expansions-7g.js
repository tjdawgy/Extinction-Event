/* ---------- Batch 7g (v3.17): expansions in the UI (src/sim/rework-7g.js) ----------
   - A tap on an expansion site's middle (nothing selected): its panel: the kind of site, who holds it, and a Claim button with the
     cost (tryExpand; the SIM checks a ground unit of yours stands on the site and no enemy does). Rebuild when your structure fell
     and your buildings still stand on its pads.
   - A tap on a free pad of your finished expansion: the build panel (the cards build there; signature buildings stay at home).
   - The structure's panel: health, what it does, Sell refused (it is the site), Repair as any building, and for the Outpost and the
     Hive Bud a button to use it as the Relay (drop pods, the tunnel exit).
   - Toasts: claimed, built, lost. */
function exTap7g(x, y) {
  if (!game || !game.ex7 || !MAP.sites) return false;
  const w = toWorld(x, y), me = myS();
  for (let i = 0; i < MAP.sites.length; i++) {
    const b = exB7g(game, i);
    for (let k = 1; k <= 4; k++) {
      const slot = EXP7 + i * 5 + k, p = exPos7(slot), q = P(p.u, p.v);
      if (!inDiamond(w.x, w.y, q.x, q.y, PAD_H) || exAt7(game, slot)) continue;
      if (b && b.side === me && b.built) { openPad(slot); return true; }
      toast(b && b.side === me ? `The ${bdOf(b).name} is still building` : 'Claim this expansion site first: tap its middle', ''); closePanel(); return true;
    }
    const S = MAP.sites[i], q = P(S.at[0], S.at[1]);
    if (!b && Math.hypot((w.x - q.x) / B7G.ex.r, (w.y - q.y) / (B7G.ex.r * DY)) <= 0.45) { openPad(EXP7 + i * 5); return true; }
  }
  return false;
}
const exName7g = i => { const S = MAP.sites[i]; return S.kind === 'safe' ? 'High-ground site' : 'Contested site'; };
// refreshPanel for an expansion slot: the site (k 0) or one of its pads
function exPanel7g() {
  const i = exSite7(selPad), j = exK7(selPad), me = myS(), b = exB7g(game, i), d = BD(pFac(), 'exp7');
  const hide = () => { $('bpSell').classList.add('hide'); $('bpRep').classList.add('hide'); $('bpHp').textContent = ''; setHTML($('bpPips'), ''); setHTML($('bpNext'), ''); };
  if (j > 0) { // a pad
    if (!b || b.side !== me || !b.built || exAt7(game, selPad)) { closePanel(); return; }
    $('bpName').textContent = 'Expansion pad'; $('bpPad').textContent = `${exName7g(i)}, pad ${j}`;
    $('bpNow').textContent = 'Pick a building below to build it here. Units made here come out at the expansion. Signature buildings stay at home.';
    $('bpUp').classList.add('hide'); hide(); return;
  }
  if (b) { closePanel(); return; }
  const c = expandCheck(game, me, i), mine = exPadsOf7(game, i).some(e => e.side === me), res = game.sides[me].res;
  $('bpName').textContent = exName7g(i); $('bpPad').textContent = MAP.sites[i].kind === 'safe' ? 'High ground: never floods' : 'Low ground: floods late';
  hide();
  $('bpNow').textContent = `${mine ? 'Rebuild' : 'Build'} ${/^[AEIOU]/.test(d.name) ? 'an' : 'a'} ${d.name} here for 4 more building pads. You need a ground unit on the site and no enemy units there.` + (c.ok ? '' : ` ${c.msg}.`);
  setHTML($('bpNext'), costHTML(d.cost, res) + `<span>${d.time}s</span>`);
  const up = $('bpUp'); up.classList.remove('hide', 'arm', 'soon'); up.disabled = false;
  up.textContent = `${mine ? 'Rebuild' : 'Claim'} · ${d.cost.c}/${d.cost.e}`; up.classList.toggle('poor', !c.ok);
}
// refreshPanel for the structure itself
function exStrPanel7g(b) {
  const d = bdOf(b), me = myS(), f = facOf(game.sides[me].faction), up = $('bpUp');
  $('bpName').textContent = d.name; $('bpPad').textContent = exName7g(b.ex7);
  setHTML($('bpPips'), ''); $('bpSell').classList.add('hide');
  $('bpHp').textContent = `${Math.ceil(b.hp)}/${Math.round(b.maxHp)}` + (b.maxShp ? ` · ${Math.ceil(b.shp)} sh` : '');
  const rep = $('bpRep'), hurt = b.built && b.hp < b.maxHp - 1; rep.classList.toggle('hide', !hurt);
  if (hurt) { if (b.repair > 0 && repairCost(b) < 1) { rep.disabled = true; rep.textContent = 'Repairing…'; } else { rep.disabled = false; rep.textContent = `Repair ${repairCost(b)}`; } }
  const twist = f === 'lastfist' ? 'A Relay for drop pods.' : f === 'bloomhost' ? 'Spreads creep; a tunnel exit.' : `Shields near it recharge ${Math.round((B7G.ex.anchor - 1) * 100)}% faster; a power field.`;
  $('bpNow').textContent = b.built ? `4 building pads. ${twist} If it falls, its buildings shut down until you rebuild it.` : `Under construction, ${Math.round(b.progress * 100)}%`;
  setHTML($('bpNext'), '');
  if (f === 'axiarchs' || !b.built || b.side !== me) { up.classList.add('hide'); return; }
  const key = f === 'lastfist' ? 'rl7' : 'tr7', on = game.sides[me][key] === EXR7 + b.ex7;
  up.classList.remove('hide', 'poor', 'arm', 'soon'); up.disabled = false;
  up.textContent = on ? (f === 'lastfist' ? 'Units: back to base' : 'Tunnel: back to the Ruinmaw') : (f === 'lastfist' ? 'Drop new units here' : 'Tunnel exits here');
}
// the panel's main button on an expansion: claim, or the Relay (true: handled)
function exUp7g() {
  if (!game || paused || !game.ex7) return false;
  if (selPad >= EXP7) {
    if (exK7(selPad)) return true;
    const r = tryExpand(game, myS(), exSite7(selPad));
    if (r.ok) { toast(r.msg, 'ok'); closePanel(); } else { toast(r.msg, 'bad'); shake($('bp')); }
    refreshUI(true); return true;
  }
  if (sel && sel.type === 'exp7') {
    const r = setRelay7(game, myS(), EXR7 + sel.ex7); toast(r.msg, r.ok ? 'ok' : 'bad'); refreshUI(true); return true;
  }
  return false;
}
function ex7Ui(e) {
  if (!game.ex7) return;
  const me = myS(), nm = MAP.sites[e.i] ? exName7g(e.i).toLowerCase() : 'site', d = BD(facOf(game.sides[e.side].faction), 'exp7');
  if (e.side === me) {
    if (e.k === 'built') toast(`${d.name} ready: 4 new pads at the ${nm}`, 'ok');
    else if (e.k === 'lost') toast(`Your ${d.name} at the ${nm} fell: its buildings shut down`, 'bad');
  }
}
