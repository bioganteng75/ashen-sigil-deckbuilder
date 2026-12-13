// Card definitions for Ashen Sigil. Every card is plain data; combat.js
// interprets the effect fields. `up` is the upgraded version of the numbers.
export const CARDS = {
  strike:      { name: "Strike",        type: "attack", cost: 1, art: "⚔", dmg: 6,  up: { dmg: 9 },
                 text: "Deal 6 damage.", upText: "Deal 9 damage." },
  guard:       { name: "Guard",         type: "skill",  cost: 1, art: "🛡", block: 5, up: { block: 8 },
                 text: "Gain 5 Block.", upText: "Gain 8 Block." },
  emberJab:    { name: "Ember Jab",     type: "attack", cost: 0, art: "🔥", dmg: 3, up: { dmg: 5 },
                 text: "Deal 3 damage.", upText: "Deal 5 damage." },
  heavyCleave: { name: "Heavy Cleave",  type: "attack", cost: 2, art: "🪓", dmg: 14, up: { dmg: 19 },
                 text: "Deal 14 damage.", upText: "Deal 19 damage." },
  twinFangs:   { name: "Twin Fangs",    type: "attack", cost: 1, art: "🐺", dmg: 4, hits: 2, up: { dmg: 6 },
                 text: "Deal 4 damage twice.", upText: "Deal 6 damage twice." },
  flameWave:   { name: "Flame Wave",    type: "attack", cost: 2, art: "🌋", dmg: 8, all: true, up: { dmg: 11 },
                 text: "Deal 8 damage to ALL enemies.", upText: "Deal 11 damage to ALL enemies." },
  venomDart:   { name: "Venom Dart",    type: "attack", cost: 1, art: "☠", dmg: 3, poison: 4, up: { dmg: 5, poison: 6 },
                 text: "Deal 3 damage. Apply 4 Poison.", upText: "Deal 5 damage. Apply 6 Poison." },
  frostShard:  { name: "Frost Shard",   type: "attack", cost: 1, art: "❄", dmg: 5, weak: 2, up: { dmg: 7, weak: 3 },
                 text: "Deal 5 damage. Apply 2 Weak.", upText: "Deal 7 damage. Apply 3 Weak." },
  sunder:      { name: "Sunder",        type: "attack", cost: 1, art: "💥", dmg: 7, vuln: 2, up: { dmg: 10, vuln: 3 },
                 text: "Deal 7 damage. Apply 2 Vulnerable.", upText: "Deal 10 damage. Apply 3 Vulnerable." },
  ironSkin:    { name: "Iron Skin",     type: "skill",  cost: 2, art: "🏰", block: 14, up: { block: 19 },
                 text: "Gain 14 Block.", upText: "Gain 19 Block." },
  secondWind:  { name: "Second Wind",   type: "skill",  cost: 1, art: "🌬", block: 4, draw: 2, up: { block: 7, draw: 2 },
                 text: "Gain 4 Block. Draw 2 cards.", upText: "Gain 7 Block. Draw 2 cards." },
  battleFocus: { name: "Battle Focus",  type: "skill",  cost: 0, art: "🎯", draw: 2, exhaust: true, up: { draw: 3 },
                 text: "Draw 2 cards. Exhaust.", upText: "Draw 3 cards. Exhaust." },
  bloodPact:   { name: "Blood Pact",    type: "skill",  cost: 0, art: "🩸", selfDmg: 3, energy: 2, exhaust: true, up: { selfDmg: 2, energy: 2 },
                 text: "Lose 3 HP. Gain 2 Energy. Exhaust.", upText: "Lose 2 HP. Gain 2 Energy. Exhaust." },
  rally:       { name: "Rally",         type: "skill",  cost: 1, art: "📯", strength: 2, exhaust: true, up: { strength: 3 },
                 text: "Gain 2 Strength. Exhaust.", upText: "Gain 3 Strength. Exhaust." },
  mend:        { name: "Mend",          type: "skill",  cost: 1, art: "🌿", heal: 7, exhaust: true, up: { heal: 11 },
                 text: "Heal 7 HP. Exhaust.", upText: "Heal 11 HP. Exhaust." },
  sacrifice:   { name: "Sacrifice",     type: "skill",  cost: 1, art: "🕯", draw: 3, energy: 1, exhaust: true, up: { draw: 4, energy: 1 },
                 text: "Draw 3 cards. Gain 1 Energy. Exhaust.", upText: "Draw 4 cards. Gain 1 Energy. Exhaust." },
  sigilEmbers: { name: "Sigil of Embers", type: "power", cost: 1, art: "✦", power: "strength", up: { powerAmt: 2 },
                 text: "Power: gain 1 Strength at the start of each turn.", upText: "Power: gain 2 Strength at the start of each turn." },
  thornWard:   { name: "Thorn Ward",    type: "power", cost: 1, art: "🌵", power: "thorns", up: { powerAmt: 5 },
                 text: "Power: whenever you are attacked, deal 3 damage back.", upText: "Power: whenever you are attacked, deal 5 damage back." },
  ashVeil:     { name: "Ash Veil",      type: "power", cost: 2, art: "🌫", power: "veil", up: { powerAmt: 6 },
                 text: "Power: gain 4 Block at the start of each turn.", upText: "Power: gain 6 Block at the start of each turn." },
};

export const STARTER_DECK = [
  "strike", "strike", "strike", "strike", "strike",
  "guard", "guard", "guard", "guard", "emberJab",
];

// Reward / shop pool: everything that is not a starter basic.
export const REWARD_POOL = [
  "heavyCleave", "twinFangs", "flameWave", "venomDart", "frostShard", "sunder",
  "ironSkin", "secondWind", "battleFocus", "bloodPact", "rally", "mend",
  "sacrifice", "sigilEmbers", "thornWard", "ashVeil",
];

export const RELICS = {
  emberHeart:  { name: "Ember Heart",  icon: "♥", text: "+12 Max HP, heal 12." },
  warDrum:     { name: "War Drum",     icon: "◉", text: "Start each combat with 1 Strength." },
  ironCharm:   { name: "Iron Charm",   icon: "⬢", text: "Start each combat with 8 Block." },
  bloodVial:   { name: "Blood Vial",   icon: "♦", text: "Heal 3 HP after each combat." },
  luckyCoin:   { name: "Lucky Coin",   icon: "◎", text: "Gain 40% more gold." },
  swiftBoots:  { name: "Swift Boots",  icon: "»", text: "Draw 1 extra card on turn 1." },
};

// Resolve a deck entry {id, up} into flat numbers for display and combat.
export function cardStats(entry) {
  const base = CARDS[entry.id];
  const s = { ...base, id: entry.id, upgraded: !!entry.up };
  if (entry.up && base.up) Object.assign(s, base.up);
  if (s.type === "power" && s.powerAmt === undefined) {
    s.powerAmt = entry.id === "sigilEmbers" ? 1 : entry.id === "thornWard" ? 3 : 4;
  }
  s.label = base.name + (entry.up ? "+" : "");
  s.body = entry.up && base.upText ? base.upText : base.text;
  return s;
}
