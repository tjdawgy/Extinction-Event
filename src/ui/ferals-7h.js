/* ---------- Batch 7h (v3.18) UI: Feral toasts, the Codex's Neutral page (the Sharpness setting: src/ui/core.js, SHARP7) ---------- */
// The info card's strong / weak lines (showInfo, the Codex)
Object.assign(UNIT_TIPS, { ferb7: ['Light ground units that close to melee', 'Ranged units and aircraft (it hits ground only)'], ferh7: ['Aircraft and light units', 'Tanks and heavy armour'] });
// A Feral pack cleared: the bounty toast (the side that landed the last blow)
function fer7Ui(e) {
  if (!game || !game.x7h) return;
  const P = game.x7h.pk[e.i], where = !P ? 'a rich spot' : P.site >= 0 ? `the ${exName7g(P.site).toLowerCase()}` : 'the Supply Cache';
  if (e.side === myS()) toast(`Feral pack cleared at ${where}: +${e.c} credits`, 'ok');
  else if (e.side === 1 - myS()) toast(`The enemy cleared the Ferals at ${where}`, 'warn');
}
// The Codex's Neutral page (with batch 7h): what Ferals are, where they stand, the two kinds (pictures from DRAW_U)
function cxNeutral7() {
  const F = B7H.f, mk = k => F.make[k].map(([t, n]) => `${n} ${UDEF[t].name}${n > 1 ? 's' : ''}`).join(' and ');
  const card = t => { const d = UDEF[t], reach = d.melee ? 'Melee' : `Range <b>${cxN(d.range)}</b>`;
    const facts = [`HP <b>${cxN(d.hp)}</b>`, `Damage <b>${cxN(d.dmg)}</b> every ${cxN(d.cd)} s`, reach, `Hits ${d.hitsAir ? 'ground and air' : 'ground only'}`, `Armour ${cxArmor(d.armor)}`, `Speed <b>${cxN(d.speed)}</b>`];
    return `<article class="cxcard" id="cx-u-${t}"><canvas class="cxi u" data-k="u" data-f="neutral" data-t="${t}"></canvas><div class="cxt"><h3>${cxEsc(d.name)}</h3><p>${cxEsc(d.desc)}</p><div class="cxfacts">${facts.map(x => `<span>${x}</span>`).join('')}</div></div></article>`; };
  return `<h2 id="cx-mech">Neutral: Ferals</h2><p>Packs of wild beasts guard the richest spots on the open maps: each <b>contested expansion site</b> and the <b>Supply Cache</b> on Frontier, and the crater's <b>Supply Cache</b> on Dust Basin. They belong to no side and attack anyone who comes within ${F.aggro} of their spot.</p>`
    + `<div class="cxmech"><b>How they guard</b><p>A guarded node can't be captured and a guarded site can't be claimed while any Feral of its pack lives. They chase no further than ${F.leash} from their spot, then walk back and heal ${cxPct(F.heal)} of their health a second while no enemy is near. Hazards never hurt them; once killed they never come back. The side that lands the last hit on a pack gets <b>${F.bounty} credits</b>.</p>`
    + `<p class="cxlive">A contested site's pack: ${mk('site')}. A Supply Cache's pack: ${mk('node')}.</p></div>`
    + `<h3>The Ferals</h3>${FERAL7.map(card).join('')}`;
}
