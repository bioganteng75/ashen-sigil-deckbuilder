// Seeded RNG (mulberry32) and the branching run map for Ashen Sigil.
// Everything in a run — map layout, encounters, rewards, shop stock —
// is derived from one seed, so a seed string fully describes a run.
export function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function makeRng(seedStr) {
  let a = hashSeed(seedStr) || 1;
  const next = () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    shuffle(arr) {
      const a2 = arr.slice();
      for (let i = a2.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a2[i], a2[j]] = [a2[j], a2[i]];
      }
      return a2;
    },
  };
}

export const NODE_META = {
  battle: { icon: "⚔", label: "Battle" },
  elite:  { icon: "☠", label: "Elite" },
  rest:   { icon: "🔥", label: "Rest" },
  shop:   { icon: "🪙", label: "Shop" },
  boss:   { icon: "👑", label: "Boss" },
};

// 9 floors: floor 0 is a lone battle, floors 1-7 branch three wide,
// floor 8 is the boss. Edges connect each node to 1-2 nodes above it.
export function buildMap(rng) {
  const floors = [];
  const kindsByFloor = [
    ["battle"],
    ["battle", "battle", "shop"],
    ["battle", "rest", "battle"],
    ["elite", "battle", "battle"],
    ["battle", "shop", "rest"],
    ["battle", "elite", "battle"],
    ["rest", "battle", "shop"],
    ["elite", "rest", "battle"],
    ["boss"],
  ];
  kindsByFloor.forEach((kinds, f) => {
    const row = rng.shuffle(kinds).map((kind, i) => ({
      id: `${f}-${i}`, floor: f, col: i, kind, next: [], done: false,
    }));
    floors.push(row);
  });
  for (let f = 0; f < floors.length - 1; f++) {
    const here = floors[f], above = floors[f + 1];
    here.forEach((node, i) => {
      const targets = new Set();
      if (above.length === 1) targets.add(0);
      else {
        targets.add(Math.min(i, above.length - 1));
        if (rng.next() < 0.55) targets.add(Math.max(0, Math.min(above.length - 1, i + (rng.next() < 0.5 ? -1 : 1))));
      }
      node.next = [...targets].map((j) => above[j].id);
    });
    // Guarantee every node above is reachable from somewhere below.
    above.forEach((node, j) => {
      if (!here.some((n) => n.next.includes(node.id))) {
        here[Math.min(j, here.length - 1)].next.push(node.id);
      }
    });
  }
  return floors;
}

export function nodeById(floors, id) {
  for (const row of floors) for (const n of row) if (n.id === id) return n;
  return null;
}
