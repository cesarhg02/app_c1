// Lo que el usuario tenía marcado al empezar (categorías, tipos o verbos), como texto: "v,n".

export const writeSelection = (selection: Readonly<Record<string, boolean>>): string =>
  Object.keys(selection)
    .filter((key) => selection[key])
    .join(',');

/** null si no hay nada guardado que sirva. */
export function readSelection<K extends string>(value: string | null, keys: readonly K[]): Record<K, boolean> | null {
  const marked = value?.split(',') ?? [];
  if (!keys.some((key) => marked.includes(key))) return null;
  return Object.fromEntries(keys.map((key) => [key, marked.includes(key)])) as Record<K, boolean>;
}
