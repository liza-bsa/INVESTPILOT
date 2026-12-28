// Modèle empirique : fréquences sur fenêtres glissantes, validation chronologique 70/30.
export const HORIZONS = {
  '10 minutes': { days: 1, step: 2 },
  '30 minutes': { days: 1, step: 6 },
  '1 heure': { days: 90, step: 1 },
  '4 heures': { days: 90, step: 4 },
  '24 heures': { days: 90, step: 24 },
  '7 jours': { days: 365, step: 7 },
  '30 jours': { days: 365, step: 30 }
};

function wilson(p, n) {
  const z = 1.96, d = 1 + z * z / n, c = p + z * z / (2 * n);
  const m = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n));
  return [Math.max(0, (c - m) / d), Math.min(1, (c + m) / d)];
}

export function simulate(prices, { amount, goal, maxLoss, fee, step }) {
  const net = (a, b) => amount * (1 - fee) ** 2 * b / a - amount;
  const w = [];
  for (let i = 0; i + step < prices.length; i++) {
    const s = prices[i], e = prices[i + step];
    w.push({ end: net(s, e), top: net(s, Math.max(...prices.slice(i + 1, i + step + 1))), ret: e / s - 1 });
  }
  const cut = Math.floor(w.length * 0.7);
  // Les fenêtres d'estimation ne recouvrent pas la période de test.
  const train = w.slice(0, Math.max(0, cut - step + 1));
  const test = w.slice(cut);
  const n = Math.floor(train.length / step);
  if (n < 30) return { ok: false, n };

  const events = {
    goal: x => x.end >= goal,
    touch: x => x.top >= goal,
    lose: x => x.end < 0,
    big: x => x.end <= -maxLoss
  };
  const freq = (a, f) => a.filter(f).length / a.length;
  const p = {};
  for (const k in events) {
    const v = freq(train, events[k]);
    p[k] = { train: v, test: freq(test, events[k]), ci: wilson(v, n) };
  }

  const ends = train.map(x => x.end).sort((a, b) => a - b);
  const q = [0.05, 0.5, 0.95].map(f => ends[Math.floor(f * (ends.length - 1))]);
  const mean = train.reduce((s, x) => s + x.ret, 0) / train.length;
  const vol = Math.sqrt(train.reduce((s, x) => s + (x.ret - mean) ** 2, 0) / (train.length - 1));
  const min = ends[0], max = ends[ends.length - 1], width = (max - min) / 24 || 1;
  const counts = Array(24).fill(0);
  ends.forEach(x => counts[Math.min(23, Math.floor((x - min) / width))]++);
  const top = Math.max(...counts);
  const bins = counts.map((count, i) => ({ count, mid: min + (i + 0.5) * width, h: count / top }));
  return { ok: true, n, p, q, vol, min, max, bins };
}
