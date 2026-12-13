// Ashen Sigil — game state, screens and combat. Plain ES modules, no build
// step, no network: open game/index.html in a browser and play.
import { CARDS, STARTER_DECK, REWARD_POOL, RELICS, cardStats } from "./cards.js";
import { ENEMIES, ENCOUNTERS, intentText } from "./enemies.js";
import { makeRng, buildMap, nodeById, NODE_META } from "./map.js";

const stage = document.getElementById("stage");
const statsEl = document.getElementById("runstats");
const hintEl = document.getElementById("hintbar");
const overlay = document.getElementById("overlay");

let run = null;      // persistent run state (hp, deck, gold, map, relics)
let combat = null;   // transient combat state
let screen = "title";
let pendingNode = null;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function randomSeed() {
  const words = ["EMBER", "ASH", "SIGIL", "CINDER", "HOLLOW", "PYRE", "GRAVE", "FLAME"];
  return words[Math.floor(Math.random() * words.length)] + "-" + Math.floor(100 + Math.random() * 900);
}

function newRun(seed) {
  const rng = makeRng(seed);
  run = {
    seed, rng,
    hp: 72, maxHp: 72, gold: 60,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [],
    floors: buildMap(rng),
    currentId: null,
    available: new Set(),
    battlesWon: 0, cardsPlayed: 0, damageDealt: 0,
  };
  run.available.add(run.floors[0][0].id);
  combat = null;
  showMap("The Hollow King waits at the top of the pyre. Choose your first step.");
}

function hasRelic(id) { return run && run.relics.includes(id); }

function renderStats() {
  if (!run) { statsEl.innerHTML = ""; return; }
  const floor = run.currentId ? nodeById(run.floors, run.currentId).floor + 1 : 0;
  statsEl.innerHTML =
    `<span class="stat-hp">♥ <b>${run.hp}/${run.maxHp}</b></span>` +
    `<span class="stat-gold">🪙 <b>${run.gold}</b></span>` +
    `<span>🂡 Deck <b>${run.deck.length}</b></span>` +
    `<span>Floor <b>${floor}/9</b></span>` +
    `<span>Seed <b>${esc(run.seed)}</b></span>` +
    (run.relics.length ? `<span title="${run.relics.map((r) => RELICS[r].name).join(", ")}">${run.relics.map((r) => RELICS[r].icon).join(" ")}</span>` : "");
}

function cardHtml(entry, opts = {}) {
  const s = cardStats(entry);
  const cls = ["card", s.type, opts.cls || ""].join(" ");
  return `<div class="${cls}" ${opts.attrs || ""}>
    <div class="cost">${s.cost}</div>
    <div class="cname">${esc(s.label)}</div>
    <div class="ctype">${s.type}</div>
    <div class="cart">${s.art}</div>
    <div class="ctext">${esc(s.body)}</div>
    ${opts.price !== undefined ? `<div class="price">🪙 ${opts.price}</div>` : ""}
    ${opts.key ? `<div class="ckey">[${opts.key}]</div>` : ""}
  </div>`;
}

/* ---------------- title ---------------- */
function showTitle() {
  screen = "title"; run = null; combat = null; renderStats();
  const showcase = ["flameWave", "sigilEmbers", "twinFangs"].map((id) =>
    cardHtml({ id, up: false }, { cls: "static" })).join("");
  stage.innerHTML = `<div class="title-wrap">
    <div class="title-sigil">✦</div>
    <h1 class="game-title">ASHEN SIGIL</h1>
    <p class="tagline">A roguelike deckbuilder. Climb the pyre, forge a deck from
    embers and iron, and dethrone the Hollow King — or burn trying.</p>
    <div class="title-cards">${showcase}</div>
    <button class="bigbtn" id="btn-start">BEGIN THE CLIMB</button>
    <div class="seedrow">
      <label for="seed-input">Run seed</label>
      <input id="seed-input" value="${randomSeed()}" maxlength="24" spellcheck="false">
      <button class="ghost" id="btn-reroll">↻ Random</button>
    </div>
    <div class="features">
      <div class="feature"><h3>⚔ READ THE INTENTS</h3><p>Every enemy telegraphs its next move. Spend your 3 energy where it hurts them most.</p></div>
      <div class="feature"><h3>🗺 CHOOSE YOUR PATH</h3><p>Branching floors of battles, elites, rests and shops. Greed is a strategy; so is survival.</p></div>
      <div class="feature"><h3>✦ BUILD THE DECK</h3><p>Draft from 16 reward cards, upgrade at campfires, and stack powers until the King kneels.</p></div>
    </div>
  </div>`;
  hintEl.textContent = "Mouse / touch to play · keys 1–9 play cards · E ends the turn · same seed, same climb";
  document.getElementById("btn-start").onclick = () => {
    const seed = document.getElementById("seed-input").value.trim().toUpperCase() || randomSeed();
    newRun(seed);
  };
  document.getElementById("btn-reroll").onclick = () => {
    document.getElementById("seed-input").value = randomSeed();
  };
}

/* ---------------- map ---------------- */
function showMap(message) {
  screen = "map"; combat = null; renderStats();
  const rows = run.floors.slice().reverse();
  const rowHtml = rows.map((row) => `<div class="map-row">${row.map((n) => {
    const meta = NODE_META[n.kind];
    const cls = ["node", n.kind,
      n.done ? "done" : "",
      n.id === run.currentId ? "current" : "",
      run.available.has(n.id) ? "avail" : ""].join(" ");
    return `<div class="${cls}" data-node="${n.id}" title="${meta.label} — floor ${n.floor + 1}">${meta.icon}<small>${meta.label}</small></div>`;
  }).join("")}</div>`).join("");
  stage.innerHTML = `<div class="screen-head"><h2>THE PYRE</h2>
    <p>${esc(message || "Choose the next room. The King is watching.")}</p></div>
    <div class="map-wrap" id="mapwrap"><svg id="mapedges"></svg>${rowHtml}</div>
    <div class="legend">${Object.values(NODE_META).map((m) => `<span>${m.icon} ${m.label}</span>`).join("")}</div>`;
  hintEl.textContent = "Glowing rooms are reachable. Elites guard relics; rests heal or upgrade; the crown is the Hollow King.";
  requestAnimationFrame(drawEdges);
  stage.querySelectorAll(".node.avail").forEach((el) => {
    el.onclick = () => enterNode(el.dataset.node);
  });
}

function drawEdges() {
  const wrap = document.getElementById("mapwrap");
  const svg = document.getElementById("mapedges");
  if (!wrap || !svg) return;
  const wr = wrap.getBoundingClientRect();
  const center = (id) => {
    const el = wrap.querySelector(`[data-node="${id}"]`);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left - wr.left + r.width / 2, y: r.top - wr.top + r.height / 2 };
  };
  let lines = "";
  for (const row of run.floors) for (const n of row) for (const nx of n.next) {
    const a = center(n.id), b = center(nx);
    if (!a || !b) continue;
    const live = run.available.has(nx) && n.id === run.currentId;
    lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${live ? "#4fd1c5" : "#5c4433"}" stroke-width="${live ? 3 : 2}" stroke-dasharray="5 6" opacity="0.85"/>`;
  }
  svg.setAttribute("viewBox", `0 0 ${wr.width} ${wr.height}`);
  svg.innerHTML = lines;
}

function enterNode(id) {
  const node = nodeById(run.floors, id);
  if (!node || !run.available.has(id)) return;
  pendingNode = node;
  run.currentId = id;
  run.available = new Set();
  if (node.kind === "rest") showRest();
  else if (node.kind === "shop") showShop();
  else startCombat(node);
}

function finishNode(message) {
  pendingNode.done = true;
  run.available = new Set(pendingNode.next);
  pendingNode = null;
  showMap(message);
}

/* ---------------- combat ---------------- */
function encounterFor(node) {
  if (node.kind === "boss") return ENCOUNTERS.boss[0];
  if (node.kind === "elite") return run.rng.pick(ENCOUNTERS.elite);
  const tier = node.floor <= 1 ? "early" : node.floor <= 4 ? "mid" : "late";
  return run.rng.pick(ENCOUNTERS[tier]);
}

function startCombat(node) {
  screen = "combat";
  const ids = encounterFor(node);
  combat = {
    node, turn: 0, busy: false, selected: -1,
    enemies: ids.map((id) => {
      const def = ENEMIES[id];
      const hp = run.rng.int(def.hp[0], def.hp[1]);
      return { id, def, hp, maxHp: hp, block: 0, strength: 0,
               poison: 0, weak: 0, vuln: 0, moveIdx: run.rng.int(0, def.moves.length - 1) };
    }),
    draw: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    energy: 3, block: hasRelic("ironCharm") ? 8 : 0,
    strength: hasRelic("warDrum") ? 1 : 0,
    weak: 0, vuln: 0, powers: { strength: 0, thorns: 0, veil: 0 },
    log: node.kind === "boss" ? "The Hollow King rises from his throne of bones."
      : node.kind === "elite" ? "An elite guardian bars the way. Its relic will be yours."
      : "Embers stir. The fight begins.",
  };
  startTurn(true);
}

function drawCards(n) {
  for (let i = 0; i < n; i++) {
    if (!combat.draw.length) {
      if (!combat.discard.length) return;
      combat.draw = run.rng.shuffle(combat.discard);
      combat.discard = [];
    }
    combat.hand.push(combat.draw.pop());
  }
}

function startTurn(first) {
  combat.turn++;
  combat.energy = 3;
  if (!first) combat.block = 0;
  combat.block += combat.powers.veil;
  combat.strength += combat.powers.strength;
  drawCards(5 + (first && hasRelic("swiftBoots") ? 1 : 0));
  renderCombat();
}

function aliveEnemies() { return combat.enemies.filter((e) => e.hp > 0); }

function floater(el, text, cls = "") {
  if (!el) return;
  const r = el.getBoundingClientRect();
  const d = document.createElement("div");
  d.className = "floater " + cls;
  d.textContent = text;
  d.style.left = (r.left + r.width / 2) + "px";
  d.style.top = (r.top + 30) + "px";
  document.getElementById("floaters").appendChild(d);
  setTimeout(() => d.remove(), 1050);
}

function damageEnemy(enemy, raw, el) {
  let amount = raw + combat.strength;
  if (combat.weak > 0) amount = Math.floor(amount * 0.75);
  if (enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  amount = Math.max(0, amount);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  run.damageDealt += dealt;
  if (el) { el.classList.remove("hit"); void el.offsetWidth; el.classList.add("hit"); }
  floater(el, blocked && !dealt ? "Blocked" : "-" + dealt, blocked && !dealt ? "block" : "");
  return dealt;
}

function damagePlayer(raw, sourceEl) {
  let amount = raw;
  if (combat.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(combat.block, amount);
  combat.block -= blocked;
  const dealt = amount - blocked;
  run.hp -= dealt;
  floater(document.querySelector(".hero"), blocked && !dealt ? "Blocked" : "-" + dealt,
          blocked && !dealt ? "block" : "");
  if (dealt > 0 && combat.powers.thorns > 0 && sourceEl) {
    const idx = Number(sourceEl.dataset.enemy);
    const enemy = combat.enemies[idx];
    if (enemy && enemy.hp > 0) {
      enemy.hp -= combat.powers.thorns;
      floater(sourceEl, "-" + combat.powers.thorns, "");
    }
  }
  return dealt;
}

function playCard(handIdx, targetIdx) {
  if (!combat || combat.busy) return;
  const entry = combat.hand[handIdx];
  if (!entry) return;
  const s = cardStats(entry);
  if (s.cost > combat.energy) { combat.log = "Not enough energy for " + s.label + "."; renderCombat(); return; }
  const needsTarget = s.type === "attack" && !s.all;
  if (needsTarget && aliveEnemies().length > 1 && targetIdx === undefined) {
    combat.selected = combat.selected === handIdx ? -1 : handIdx;
    combat.log = combat.selected >= 0 ? "Choose a target for " + s.label + "." : combat.log;
    renderCombat();
    return;
  }
  combat.selected = -1;
  combat.energy -= s.cost;
  combat.hand.splice(handIdx, 1);
  run.cardsPlayed++;
  const targets = s.all ? aliveEnemies()
    : [combat.enemies[targetIdx !== undefined ? targetIdx : combat.enemies.findIndex((e) => e.hp > 0)]].filter(Boolean);
  if (s.type === "attack") {
    for (const t of targets) {
      const el = stage.querySelector(`[data-enemy="${combat.enemies.indexOf(t)}"]`);
      for (let h = 0; h < (s.hits || 1); h++) if (t.hp > 0) damageEnemy(t, s.dmg, el);
      if (t.hp > 0) {
        if (s.poison) t.poison += s.poison;
        if (s.weak) t.weak += s.weak;
        if (s.vuln) t.vuln += s.vuln;
      }
    }
    combat.log = s.label + " strikes true.";
  }
  if (s.block) { combat.block += s.block; floater(document.querySelector(".hero"), "+" + s.block + " 🛡", "block"); }
  if (s.strength) combat.strength += s.strength;
  if (s.heal) { run.hp = clamp(run.hp + s.heal, 0, run.maxHp); floater(document.querySelector(".hero"), "+" + s.heal + " ♥", "heal"); }
  if (s.selfDmg) run.hp -= s.selfDmg;
  if (s.energy) combat.energy += s.energy;
  if (s.power) { combat.powers[s.power] += s.powerAmt; combat.log = s.label + " takes hold."; }
  if (s.draw) drawCards(s.draw);
  (s.exhaust || s.type === "power" ? combat.exhaust : combat.discard).push(entry);
  if (checkCombatEnd()) return;
  renderCombat();
}

function checkCombatEnd() {
  if (run.hp <= 0) { run.hp = 0; showEnd(false); return true; }
  if (aliveEnemies().length === 0) {
    run.battlesWon++;
    if (hasRelic("bloodVial")) run.hp = clamp(run.hp + 3, 0, run.maxHp);
    if (combat.node.kind === "boss") { showEnd(true); return true; }
    showReward();
    return true;
  }
  return false;
}

function endTurn() {
  if (!combat || combat.busy) return;
  combat.busy = true;
  combat.selected = -1;
  combat.discard.push(...combat.hand);
  combat.hand = [];
  // Poison ticks before enemies act.
  for (const e of aliveEnemies()) {
    if (e.poison > 0) {
      e.hp -= e.poison;
      floater(stage.querySelector(`[data-enemy="${combat.enemies.indexOf(e)}"]`), "-" + e.poison + " ☠", "heal");
      e.poison = Math.max(0, e.poison - 1);
    }
  }
  renderCombat();
  if (checkCombatEnd()) return;
  const actors = aliveEnemies();
  let i = 0;
  const step = () => {
    if (i >= actors.length) {
      for (const e of combat.enemies) {
        e.block = 0;
        e.weak = Math.max(0, e.weak - 1);
        e.vuln = Math.max(0, e.vuln - 1);
        e.moveIdx = (e.moveIdx + 1) % e.def.moves.length;
      }
      combat.weak = Math.max(0, combat.weak - 1);
      combat.vuln = Math.max(0, combat.vuln - 1);
      combat.busy = false;
      combat.log = "Your move. Turn " + (combat.turn + 1) + ".";
      startTurn(false);
      return;
    }
    const e = actors[i++];
    if (e.hp > 0) enemyAct(e);
    renderCombat();
    if (checkCombatEnd()) return;
    setTimeout(step, 520);
  };
  setTimeout(step, 420);
}

function enemyAct(e) {
  const move = e.def.moves[e.moveIdx];
  const el = stage.querySelector(`[data-enemy="${combat.enemies.indexOf(e)}"]`);
  combat.log = e.def.name + ": " + move.label + ".";
  if (move.kind === "attack") {
    let each = move.dmg + e.strength;
    if (e.weak > 0) each = Math.floor(each * 0.75);
    for (let h = 0; h < (move.hits || 1); h++) damagePlayer(each, el);
  } else if (move.kind === "defend") {
    e.block += move.block;
    floater(el, "+" + move.block + " 🛡", "block");
  } else if (move.kind === "buff") {
    e.strength += move.strength;
    floater(el, "▲ +" + move.strength, "gold");
  } else if (move.kind === "hex") {
    if (move.weak) combat.weak += move.weak;
    if (move.vuln) combat.vuln += move.vuln;
    floater(document.querySelector(".hero"), "✦ hexed", "");
  }
}

function badgesHtml(o, isPlayer) {
  const b = [];
  if (o.block > 0) b.push(`<span class="badge block">🛡 ${o.block}</span>`);
  if (o.strength) b.push(`<span class="badge str">▲ Str ${o.strength}</span>`);
  if (o.poison) b.push(`<span class="badge poison">☠ ${o.poison}</span>`);
  if (o.weak) b.push(`<span class="badge weak">Weak ${o.weak}</span>`);
  if (o.vuln) b.push(`<span class="badge vuln">Vuln ${o.vuln}</span>`);
  if (isPlayer) {
    if (combat.powers.thorns) b.push(`<span class="badge">🌵 ${combat.powers.thorns}</span>`);
    if (combat.powers.veil) b.push(`<span class="badge">🌫 ${combat.powers.veil}</span>`);
    if (combat.powers.strength) b.push(`<span class="badge">✦ +${combat.powers.strength}/turn</span>`);
  }
  return b.join("");
}

function renderCombat() {
  renderStats();
  const node = combat.node;
  const targeting = combat.selected >= 0;
  const enemiesHtml = combat.enemies.map((e, i) => {
    const move = e.def.moves[e.moveIdx];
    const pct = clamp((e.hp / e.maxHp) * 100, 0, 100);
    return `<div class="enemy ${e.def.boss ? "boss" : ""} ${e.hp <= 0 ? "dead" : ""} ${targeting && e.hp > 0 ? "targetable" : ""}" data-enemy="${i}">
      <span class="intent" title="Next move: ${esc(move.label)}">${intentText(move, e.strength)}</span>
      <span class="sprite">${e.def.art}</span>
      <div class="name">${esc(e.def.name)}</div>
      <div class="hpbar"><div style="width:${pct}%"></div><span>${Math.max(0, e.hp)} / ${e.maxHp}</span></div>
      <div class="badges">${badgesHtml(e, false)}</div>
    </div>`;
  }).join("");
  const handHtml = combat.hand.map((entry, i) => {
    const s = cardStats(entry);
    const playable = s.cost <= combat.energy && !combat.busy;
    return cardHtml(entry, {
      cls: (playable ? "playable" : "unplayable") + (combat.selected === i ? " selected" : ""),
      attrs: `data-hand="${i}"`, key: i + 1,
    });
  }).join("");
  stage.innerHTML = `<div class="arena">
      <div class="floor-tag">Floor ${node.floor + 1} · ${NODE_META[node.kind].label} · Turn ${combat.turn}</div>
      <div class="enemies">${enemiesHtml}</div>
      <div class="player-row">
        <div class="hero">
          <span class="sprite">🧝</span>
          <div class="name">THE ASHEN ONE</div>
          <div class="hpbar"><div style="width:${clamp((run.hp / run.maxHp) * 100, 0, 100)}%"></div><span>${run.hp} / ${run.maxHp}</span></div>
          <div class="badges">${badgesHtml(combat, true)}</div>
        </div>
        <div class="energy">${combat.energy}<small>ENERGY</small></div>
        <div class="piles">
          <div class="pile" title="Draw pile">🂠<b>${combat.draw.length}</b>draw</div>
          <div class="pile" title="Discard pile">♻<b>${combat.discard.length}</b>discard</div>
          <div class="pile" title="Exhausted cards">✦<b>${combat.exhaust.length}</b>exhaust</div>
        </div>
        <button id="btn-end" ${combat.busy ? "disabled" : ""}>End turn ⏎</button>
      </div>
      <div class="logline">${esc(combat.log)}</div>
    </div>
    <div class="hand">${handHtml || '<p style="color:var(--dim);padding-top:60px">No cards in hand.</p>'}</div>`;
  hintEl.textContent = targeting
    ? "Click an enemy to strike it, or click the card again to cancel."
    : "Click a card to play it. Attacks ask for a target when several enemies stand. Block fades at the start of your turn.";
  stage.querySelectorAll("[data-hand]").forEach((el) => {
    el.onclick = () => playCard(Number(el.dataset.hand));
  });
  stage.querySelectorAll("[data-enemy]").forEach((el) => {
    el.onclick = () => {
      if (combat.selected >= 0) playCard(combat.selected, Number(el.dataset.enemy));
    };
  });
  document.getElementById("btn-end").onclick = endTurn;
}

/* ---------------- reward / rest / shop / end ---------------- */
function showReward() {
  screen = "reward"; renderStats();
  const node = combat.node;
  let gold = node.kind === "elite" ? run.rng.int(38, 55) : run.rng.int(14, 26);
  if (hasRelic("luckyCoin")) gold = Math.round(gold * 1.4);
  run.gold += gold;
  let relicHtml = "";
  if (node.kind === "elite") {
    const unowned = Object.keys(RELICS).filter((r) => !run.relics.includes(r));
    if (unowned.length) {
      const relic = run.rng.pick(unowned);
      run.relics.push(relic);
      if (relic === "emberHeart") { run.maxHp += 12; run.hp = clamp(run.hp + 12, 0, run.maxHp); }
      relicHtml = `<div class="relic-row"><span class="relic">${RELICS[relic].icon} Relic claimed: ${RELICS[relic].name} — ${RELICS[relic].text}</span></div>`;
      renderStats();
    }
  }
  const choices = run.rng.shuffle(REWARD_POOL).slice(0, 3);
  stage.innerHTML = `<div class="panel">
    <div class="end-sigil">🏆</div>
    <h2>VICTORY</h2>
    <p>The embers settle. You claim <b style="color:var(--gold)">🪙 ${gold} gold</b>${node.kind === "elite" ? " from the elite's hoard" : ""}.
    Choose one card to add to your deck, or travel light.</p>
    ${relicHtml}
    <div class="choice-row">${choices.map((id) =>
      cardHtml({ id, up: false }, { attrs: `data-reward="${id}"` })).join("")}</div>
    <button class="ghost skipbtn" id="btn-skip">Skip — keep the deck lean</button>
  </div>`;
  hintEl.textContent = "A smaller deck draws its best cards more often. Skipping is a real strategy.";
  stage.querySelectorAll("[data-reward]").forEach((el) => {
    el.onclick = () => {
      run.deck.push({ id: el.dataset.reward, up: false });
      finishNode(CARDS[el.dataset.reward].name + " joins your deck. Onward, upward.");
    };
  });
  document.getElementById("btn-skip").onclick = () =>
    finishNode("You leave the spoils in the ash. The climb continues.");
}

function showRest() {
  screen = "rest"; renderStats();
  const healAmt = Math.round(run.maxHp * 0.3);
  const upgradable = run.deck.some((c) => !c.up);
  stage.innerHTML = `<div class="panel">
    <div class="end-sigil">🔥</div>
    <h2>CAMPFIRE</h2>
    <p>A quiet fire in a hollow of the pyre. Rest your wounds, or hone a card
    in the coals until it glows.</p>
    <div class="choice-row">
      <button class="option-btn" id="rest-heal"><span class="big">🌿</span>Rest
        <small>Heal ${healAmt} HP (${run.hp} → ${clamp(run.hp + healAmt, 0, run.maxHp)}).</small></button>
      <button class="option-btn" id="rest-upgrade" ${upgradable ? "" : "disabled"}><span class="big">🔨</span>Forge
        <small>Upgrade one card in your deck, permanently.</small></button>
    </div>
  </div>`;
  hintEl.textContent = "One choice only — the fire will not wait.";
  document.getElementById("rest-heal").onclick = () => {
    run.hp = clamp(run.hp + healAmt, 0, run.maxHp);
    finishNode("Warmth returns to your limbs. Back to the climb.");
  };
  const upBtn = document.getElementById("rest-upgrade");
  if (upBtn) upBtn.onclick = () => pickFromDeck("Choose a card to upgrade", (entry) => {
    entry.up = true;
    closeOverlay();
    finishNode(cardStats(entry).label + " gleams with fresh fire.");
  }, (entry) => !entry.up);
}

function showShop() {
  screen = "shop"; renderStats();
  const stock = run.rng.shuffle(REWARD_POOL).slice(0, 3)
    .map((id) => ({ id, price: run.rng.int(45, 85), sold: false }));
  let healed = false, removed = false;
  const render = () => {
    renderStats();
    stage.innerHTML = `<div class="panel">
      <div class="end-sigil">🪙</div>
      <h2>THE ASH MERCHANT</h2>
      <p>"Everything must burn, friend. Cards, curses, coin — name your price."
      You carry <b style="color:var(--gold)">🪙 ${run.gold}</b>.</p>
      <div class="choice-row">${stock.map((item, i) =>
        cardHtml({ id: item.id, up: false }, {
          price: item.sold ? "SOLD" : item.price,
          cls: item.sold || run.gold < item.price ? "unplayable" : "",
          attrs: `data-buy="${i}"`,
        })).join("")}</div>
      <div class="choice-row">
        <button class="option-btn" id="shop-heal" ${healed || run.gold < 25 ? "disabled" : ""}>
          <span class="big">🌿</span>Ember tonic<small>Heal 18 HP · 🪙 25</small></button>
        <button class="option-btn" id="shop-remove" ${removed || run.gold < 60 || run.deck.length <= 5 ? "disabled" : ""}>
          <span class="big">✂</span>Burn a card<small>Remove one card from your deck · 🪙 60</small></button>
      </div>
      <button class="bigbtn skipbtn" id="shop-leave">Leave the stall</button>
    </div>`;
    hintEl.textContent = "Removing a weak basic is often worth more than buying a shiny card.";
    stage.querySelectorAll("[data-buy]").forEach((el) => {
      el.onclick = () => {
        const item = stock[Number(el.dataset.buy)];
        if (item.sold || run.gold < item.price) return;
        run.gold -= item.price; item.sold = true;
        run.deck.push({ id: item.id, up: false });
        render();
      };
    });
    const healBtn = document.getElementById("shop-heal");
    if (healBtn) healBtn.onclick = () => {
      if (healed || run.gold < 25) return;
      run.gold -= 25; healed = true;
      run.hp = clamp(run.hp + 18, 0, run.maxHp);
      render();
    };
    const rmBtn = document.getElementById("shop-remove");
    if (rmBtn) rmBtn.onclick = () => pickFromDeck("Choose a card to burn away", (entry) => {
      run.deck.splice(run.deck.indexOf(entry), 1);
      run.gold -= 60; removed = true;
      closeOverlay(); render();
    }, () => true);
    document.getElementById("shop-leave").onclick = () =>
      finishNode("The merchant bows into the smoke. The climb continues.");
  };
  render();
}

function showEnd(won) {
  screen = "end"; renderStats();
  const floor = run.currentId ? nodeById(run.floors, run.currentId).floor + 1 : 0;
  stage.innerHTML = `<div class="panel">
    <div class="end-sigil">${won ? "👑" : "💀"}</div>
    <h2>${won ? "THE KING IS ASH" : "THE PYRE CLAIMS YOU"}</h2>
    <p>${won
      ? "The Hollow King's crown cracks, and dawn breaks over a quieter mountain. Your sigil burns bright — this climb is yours."
      : "Your cards scatter on the wind. Somewhere below, another Ashen One is already shuffling."}</p>
    <div class="stats-grid">
      <div><b>${floor}/9</b><span>Floor reached</span></div>
      <div><b>${run.battlesWon}</b><span>Battles won</span></div>
      <div><b>${run.cardsPlayed}</b><span>Cards played</span></div>
      <div><b>${run.damageDealt}</b><span>Damage dealt</span></div>
      <div><b>${run.deck.length}</b><span>Deck size</span></div>
    </div>
    <p>Seed <b>${esc(run.seed)}</b> — share it, and anyone can climb the same pyre.</p>
    <div class="choice-row">
      <button class="bigbtn" id="btn-again">CLIMB AGAIN</button>
      <button class="ghost" id="btn-title">Title screen</button>
    </div>
  </div>`;
  hintEl.textContent = won ? "Victory. Try a harder seed, or a leaner deck." : "Every death teaches the deck. One more climb?";
  document.getElementById("btn-again").onclick = () => newRun(randomSeed());
  document.getElementById("btn-title").onclick = showTitle;
}

/* ---------------- overlays ---------------- */
function closeOverlay() { overlay.classList.add("hidden"); overlay.innerHTML = ""; }
overlay.addEventListener("click", (e) => { if (e.target === overlay) closeOverlay(); });

function pickFromDeck(title, onPick, filter) {
  const entries = run.deck.filter(filter);
  overlay.innerHTML = `<div class="sheet"><h2>${esc(title)}</h2>
    <div class="deck-grid">${entries.map((entry) => {
      const idx = run.deck.indexOf(entry);
      return cardHtml(entry, { cls: "playable", attrs: `data-pick="${idx}"` });
    }).join("") || "<p>Nothing to choose.</p>"}</div>
    <p style="margin-top:16px"><button class="ghost" id="ov-close">Cancel</button></p></div>`;
  overlay.classList.remove("hidden");
  overlay.querySelectorAll("[data-pick]").forEach((el) => {
    el.onclick = () => onPick(run.deck[Number(el.dataset.pick)]);
  });
  document.getElementById("ov-close").onclick = closeOverlay;
}

function showDeck() {
  if (!run) return;
  const sorted = run.deck.slice().sort((a, b) =>
    CARDS[a.id].type.localeCompare(CARDS[b.id].type) || CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  overlay.innerHTML = `<div class="sheet"><h2>YOUR DECK (${run.deck.length})</h2>
    ${run.relics.length ? `<div class="relic-row" style="justify-content:flex-start">${run.relics.map((r) =>
      `<span class="relic">${RELICS[r].icon} ${RELICS[r].name} — ${RELICS[r].text}</span>`).join("")}</div>` : ""}
    <div class="deck-grid">${sorted.map((e) => cardHtml(e, { cls: "static" })).join("")}</div>
    <p style="margin-top:16px"><button class="ghost" id="ov-close">Close</button></p></div>`;
  overlay.classList.remove("hidden");
  document.getElementById("ov-close").onclick = closeOverlay;
}

function showHelp() {
  overlay.innerHTML = `<div class="sheet"><h2>HOW TO PLAY</h2>
    <p>Climb nine floors of the pyre and defeat <b>The Hollow King</b>. Your HP and deck
    persist between rooms; death ends the run.</p>
    <ul>
      <li><b>Combat:</b> each turn you draw 5 cards and gain 3 energy. Click a card to play it;
      attacks ask for a target when several enemies stand. Press <b>End turn</b> (or E) when done.</li>
      <li><b>Intents:</b> the badge above each enemy is exactly what it will do next — plan your Block around it.</li>
      <li><b>Block</b> absorbs damage, then fades at the start of your turn. <b>Strength</b> adds damage to every hit.
      <b>Weak</b> cuts damage dealt by 25%; <b>Vulnerable</b> raises damage taken by 50%; <b>Poison</b> ticks each round.</li>
      <li><b>Powers</b> stay in play for the whole combat. <b>Exhaust</b> cards leave the fight after one use.</li>
      <li><b>Map:</b> battles pay gold and offer 1 of 3 cards; elites also drop a relic; campfires heal or upgrade;
      the merchant sells cards, healing, and card removal.</li>
      <li><b>Seeds:</b> the same seed always builds the same map, encounters and rewards.</li>
    </ul>
    <p><button class="ghost" id="ov-close">Close</button></p></div>`;
  overlay.classList.remove("hidden");
  document.getElementById("ov-close").onclick = closeOverlay;
}

document.getElementById("btn-deck").onclick = showDeck;
document.getElementById("btn-help").onclick = showHelp;
document.getElementById("btn-new").onclick = showTitle;
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { closeOverlay(); if (combat) { combat.selected = -1; if (screen === "combat") renderCombat(); } return; }
  if (screen !== "combat" || !combat || combat.busy) return;
  if (e.key === "e" || e.key === "E" || e.key === "Enter") endTurn();
  const n = Number(e.key);
  if (n >= 1 && n <= combat.hand.length) playCard(n - 1);
});

/* ---------------- screenshot presets + boot ---------------- */
const params = new URLSearchParams(location.search);
const shot = params.get("shot");
if (shot === "map" || shot === "combat" || shot === "boss") {
  newRun("ASHEN-13");
  if (shot !== "map") {
    // A mid-run combat tableau: some deck growth, a relic, real intents.
    run.deck.push({ id: "flameWave", up: false }, { id: "sigilEmbers", up: true },
                  { id: "secondWind", up: false }, { id: "twinFangs", up: false });
    run.relics.push("warDrum");
    run.hp = 54; run.gold = 118;
    const node = shot === "boss" ? run.floors[8][0] : run.floors[3][0];
    node.kind = shot === "boss" ? "boss" : "battle";
    run.currentId = node.id;
    pendingNode = node;
    startCombat(node);
    if (shot === "combat") {
      combat.hand = [
        { id: "flameWave", up: false }, { id: "strike", up: true },
        { id: "sigilEmbers", up: true }, { id: "guard", up: false },
        { id: "twinFangs", up: false },
      ];
      combat.block = 5;
      combat.turn = 3;
      combat.log = "Turn 3. The warden raises its shield — burn them down before the imp stokes its flames.";
      renderCombat();
    }
  }
} else {
  showTitle();
}
window.__shotReady = true;
