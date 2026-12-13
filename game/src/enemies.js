// Enemy roster for Ashen Sigil. Each enemy has a move pattern; the intent
// shown to the player is always the move it will actually take.
// Move kinds: attack (dmg, hits), defend (block), buff (strength),
// hex (weak/vuln on the player), summon handled by the boss pattern.
export const ENEMIES = {
  ashImp: {
    name: "Ash Imp", art: "👺", hp: [24, 30],
    moves: [
      { kind: "attack", dmg: 6, label: "Scratch" },
      { kind: "attack", dmg: 4, hits: 2, label: "Double scratch" },
      { kind: "buff", strength: 2, label: "Stoke the flames" },
    ],
  },
  hollowHound: {
    name: "Hollow Hound", art: "🐺", hp: [30, 38],
    moves: [
      { kind: "attack", dmg: 8, label: "Bite" },
      { kind: "hex", weak: 1, label: "Dread howl" },
      { kind: "attack", dmg: 11, label: "Lunge" },
    ],
  },
  cinderCultist: {
    name: "Cinder Cultist", art: "🧙", hp: [28, 36],
    moves: [
      { kind: "buff", strength: 3, label: "Dark rite" },
      { kind: "attack", dmg: 7, label: "Ember bolt" },
      { kind: "defend", block: 9, label: "Ash shroud" },
      { kind: "attack", dmg: 9, label: "Ember bolt" },
    ],
  },
  graveWarden: {
    name: "Grave Warden", art: "💀", hp: [44, 54],
    moves: [
      { kind: "attack", dmg: 10, label: "Rusty blade" },
      { kind: "defend", block: 12, label: "Raise shield" },
      { kind: "hex", vuln: 2, label: "Grave chill" },
      { kind: "attack", dmg: 7, hits: 2, label: "Twin cuts" },
    ],
  },
  stoneGolem: {
    name: "Stone Golem", art: "🗿", hp: [78, 92], elite: true,
    moves: [
      { kind: "attack", dmg: 14, label: "Slam" },
      { kind: "defend", block: 16, label: "Harden" },
      { kind: "buff", strength: 3, label: "Gather stone" },
      { kind: "attack", dmg: 18, label: "Crush" },
    ],
  },
  pyreKnight: {
    name: "Pyre Knight", art: "♞", hp: [70, 84], elite: true,
    moves: [
      { kind: "attack", dmg: 9, hits: 2, label: "Flame arcs" },
      { kind: "hex", weak: 2, label: "Smoking visor" },
      { kind: "attack", dmg: 16, label: "Execution" },
      { kind: "defend", block: 14, label: "Ember guard" },
    ],
  },
  hollowKing: {
    name: "The Hollow King", art: "👑", hp: [150, 150], boss: true,
    moves: [
      { kind: "attack", dmg: 13, label: "Sceptre of ash" },
      { kind: "hex", vuln: 2, weak: 1, label: "Royal decree" },
      { kind: "attack", dmg: 8, hits: 3, label: "Thousand embers" },
      { kind: "buff", strength: 3, label: "Crown of cinders" },
      { kind: "attack", dmg: 20, label: "King's ruin" },
      { kind: "defend", block: 18, label: "Throne of bones" },
    ],
  },
};

// Encounter tables by depth. Each entry is a list of enemy ids.
export const ENCOUNTERS = {
  early: [
    ["ashImp"], ["hollowHound"], ["ashImp", "ashImp"], ["cinderCultist"],
  ],
  mid: [
    ["graveWarden"], ["ashImp", "cinderCultist"], ["hollowHound", "hollowHound"],
    ["graveWarden", "ashImp"], ["cinderCultist", "hollowHound"],
  ],
  late: [
    ["graveWarden", "cinderCultist"], ["hollowHound", "graveWarden"],
    ["ashImp", "ashImp", "cinderCultist"], ["graveWarden", "graveWarden"],
  ],
  elite: [["stoneGolem"], ["pyreKnight"]],
  boss: [["hollowKing"]],
};

export function intentText(move, strength) {
  if (move.kind === "attack") {
    const each = move.dmg + strength;
    return move.hits > 1 ? `⚔ ${each}×${move.hits}` : `⚔ ${each}`;
  }
  if (move.kind === "defend") return `🛡 Block ${move.block}`;
  if (move.kind === "buff") return `▲ Strength +${move.strength}`;
  if (move.kind === "hex") {
    const parts = [];
    if (move.weak) parts.push(`Weak ${move.weak}`);
    if (move.vuln) parts.push(`Vulnerable ${move.vuln}`);
    return `✦ ${parts.join(", ")}`;
  }
  return move.label;
}
