// Sirve las frases del banco revisado (src/data/bank) en lugar de generarlas al jugar.
import { parse, type Sentence, type VerbForms, type VerbSelection } from '../../engine/col';
import type { Rng } from '../../engine/rng';

/** Cada línea es "forma|frase|otros verbos válidos"; "# collocation" abre un grupo. */
export function readBank(bank: string, raw: string, vf: VerbForms): Sentence[] {
  const byLabel = new Map(parse(raw).map((c) => [c.lab, c]));
  const out: Sentence[] = [];
  let lab = '';
  for (const line of bank.trim().split('\n')) {
    if (line.startsWith('# ')) {
      lab = line.slice(2);
      continue;
    }
    const t = byLabel.get(lab);
    if (!t) throw new Error(`Collocation desconocida en el banco: ${lab}`);
    const [form, sent, also] = line.split('|');
    const fi = Number(form);
    const verbs = also ? [...t.v, ...also.split(',')] : t.v;
    // Mismas variantes que el generador (col.ts): "gotten" vale como participio de get.
    const forms = [...new Set(verbs.flatMap((v) => (v === 'get' && fi === 3 ? [vf[v][3], 'gotten'] : [vf[v][fi]])))];
    out.push({ t, sent, fi, forms, model: vf[t.v[0]][fi], lab, verbs });
  }
  return out;
}

function shuffle<T>(list: T[], rng: Rng): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Una frase al azar por cada collocation pedida, en orden aleatorio, hasta n. */
export function pickFor(sentences: Sentence[], labels: readonly string[], n: number, rng: Rng = Math.random): Sentence[] {
  return shuffle([...labels], rng)
    .flatMap((lab) => {
      const own = sentences.filter((s) => s.lab === lab);
      return own.length ? [own[Math.floor(rng() * own.length)]] : [];
    })
    .slice(0, n);
}

/** Hasta n frases distintas; primero una por collocation y después hasta tres, como el original. */
export function createGen(sentences: Sentence[], rng: Rng = Math.random) {
  return (n: number, verbs: VerbSelection): Sentence[] => {
    const groups = new Map<string, Sentence[]>();
    // El filtro mira el verbo propio de la collocation, no las alternativas que se admiten.
    for (const x of sentences.filter((s) => s.t.v.some((v) => verbs[v]))) {
      groups.set(x.lab, [...(groups.get(x.lab) ?? []), x]);
    }
    const queues = [...groups.values()].map((g) => shuffle(g, rng));
    const seen = new Set<string>();
    const out: Sentence[] = [];
    for (let round = 0; round < 3 && out.length < n; round++) {
      for (const queue of shuffle(queues, rng)) {
        if (out.length >= n) break;
        let x = queue.pop();
        while (x && seen.has(x.sent)) x = queue.pop();
        if (!x) continue;
        seen.add(x.sent);
        out.push(x);
      }
    }
    return out;
  };
}
