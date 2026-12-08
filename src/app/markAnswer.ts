// Marca qué palabras de una respuesta escrita se apartan de la respuesta aceptada más parecida.
// Es solo presentación: decidir si está bien o mal sigue siendo cosa del corrector de cada módulo.

export interface Marked {
  /** Palabra tal como la escribió el usuario */
  t: string;
  /** No coincide con la respuesta aceptada más parecida */
  wrong: boolean;
}

export interface MarkOptions {
  /** Principio dado de la frase; si el usuario lo repite, no se marca */
  frame: string;
  /** Respuestas aceptadas, ya normalizadas con la misma función norm */
  acc: readonly string[];
  norm: (s: string) => string;
  /** Reported speech: el "that" inicial de las afirmaciones es opcional */
  optionalThat?: boolean;
  /** Passive: un "by X" de más (hasta 4 palabras) se tolera */
  extraBy?: boolean;
}

interface Word {
  w: string;
  /** Índice de la palabra escrita de la que sale */
  from: number;
}

/** Posiciones de a que forman parte de la subsecuencia común más larga con b. */
function common(a: readonly string[], b: readonly string[]): Set<number> {
  const len = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      len[i][j] = a[i] === b[j] ? len[i + 1][j + 1] + 1 : Math.max(len[i + 1][j], len[i][j + 1]);
    }
  }
  const kept = new Set<number>();
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (a[i] === b[j]) {
      kept.add(i);
      i++;
      j++;
    } else if (len[i + 1][j] >= len[i][j + 1]) i++;
    else j++;
  }
  return kept;
}

export function markAnswer(raw: string, { frame, acc, norm, optionalThat, extraBy }: MarkOptions): Marked[] {
  const typed = raw.trim().split(/\s+/).filter(Boolean);
  let words: Word[] = typed.flatMap((t, from) =>
    norm(t).split(' ').filter(Boolean).map((w) => ({ w, from })),
  );

  const dropThat = () => {
    if (optionalThat && words[0]?.w === 'that') words = words.slice(1);
  };
  dropThat();
  const given = norm(frame).split(' ').filter(Boolean);
  if (given.length && words.length > given.length && given.every((w, i) => words[i].w === w)) {
    words = words.slice(given.length);
    dropThat();
  }

  // "it's been" es "it has been" (la pasiva lo acepta así).
  words = words.flatMap((x, i) =>
    /'s$/.test(x.w) && words[i + 1]?.w === 'been' ? [{ ...x, w: x.w.slice(0, -2) }, { ...x, w: 'has' }] : [x],
  );

  // 'd puede ser had o would: se prueban las dos lecturas, como hace el corrector.
  const readings = words.some((x) => /'d$/.test(x.w))
    ? ['had', 'would'].map((aux) =>
        words.flatMap((x) => (/'d$/.test(x.w) ? [{ ...x, w: x.w.slice(0, -2) }, { ...x, w: aux }] : [x])),
      )
    : [words];

  const candidates: Word[][] = [...readings];
  if (extraBy) {
    for (const reading of readings) {
      for (let i = 0; i < reading.length; i++) {
        if (reading[i].w !== 'by') continue;
        for (let n = 1; n <= 4 && i + n < reading.length; n++) {
          candidates.push(reading.slice(0, i).concat(reading.slice(i + 1 + n)));
        }
      }
    }
  }

  // Gana la combinación con menos palabras sobrantes o ausentes; a igualdad, la primera.
  let best: { cost: number; wrong: Set<number> } | null = null;
  for (const candidate of candidates) {
    const mine = candidate.map((x) => x.w);
    for (const answer of acc) {
      const target = answer.split(' ');
      const kept = common(mine, target);
      const cost = mine.length - kept.size + (target.length - kept.size);
      if (best && cost >= best.cost) continue;
      best = { cost, wrong: new Set(candidate.filter((_, i) => !kept.has(i)).map((x) => x.from)) };
    }
  }

  return typed.map((t, i) => ({ t, wrong: best?.wrong.has(i) ?? false }));
}
