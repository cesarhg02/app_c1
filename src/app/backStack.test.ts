import { describe, expect, it } from 'vitest';
import { createBackStack, LEVEL } from './backStack';

function fake(entries: unknown[] = [null]) {
  let at = entries.length - 1;
  const tasks: (() => void)[] = [];
  const stack = createBackStack(
    () => ({
      get state() {
        return entries[at];
      },
      pushState(data: unknown) {
        entries.splice(at + 1, entries.length, data);
        at++;
      },
      go(delta: number) {
        at += delta;
        tasks.push(() => stack.popped());
      },
    }),
    (task) => tasks.push(task),
  );
  const flush = () => {
    while (tasks.length) tasks.shift()!();
  };
  /** El usuario pulsa «atrás». */
  const back = () => {
    at--;
    stack.popped();
    flush();
  };
  return { stack, flush, back, depth: () => at };
}

describe('backStack', () => {
  it('avisa a la capa de más nivel aunque se registrara antes', () => {
    const { stack, flush, back, depth } = fake();
    const calls: string[] = [];
    stack.add(LEVEL.exercise, () => calls.push('ejercicio'));
    stack.add(LEVEL.screen, () => calls.push('pantalla'));
    flush();
    expect(depth()).toBe(2);
    back();
    expect(calls).toEqual(['ejercicio']);
    // La capa sigue abierta: la entrada se repone.
    expect(depth()).toBe(2);
  });

  it('al cerrar una capa desde la app retira su entrada sin avisar a nadie', () => {
    const { stack, flush, depth } = fake();
    const calls: string[] = [];
    stack.add(LEVEL.screen, () => calls.push('pantalla'));
    const close = stack.add(LEVEL.modal, () => calls.push('ventana'));
    flush();
    close();
    flush();
    expect(depth()).toBe(1);
    expect(calls).toEqual([]);
  });

  it('atrás cierra capas de una en una hasta el principio', () => {
    const { stack, flush, back, depth } = fake();
    const closeScreen = stack.add(LEVEL.screen, () => closeScreen());
    const closeSub = stack.add(LEVEL.sub, () => closeSub());
    flush();
    back();
    expect(depth()).toBe(1);
    back();
    expect(depth()).toBe(0);
  });

  it('al recargar dentro de una pantalla retira las entradas sobrantes', () => {
    const { flush, depth } = fake([null, { depth: 1 }, { depth: 2 }]);
    flush();
    expect(depth()).toBe(0);
  });

  it('cerrar varias capas a la vez retrocede de golpe', () => {
    const { stack, flush, depth } = fake();
    const a = stack.add(LEVEL.screen, () => {});
    const b = stack.add(LEVEL.exercise, () => {});
    const c = stack.add(LEVEL.modal, () => {});
    flush();
    c();
    b();
    a();
    flush();
    expect(depth()).toBe(0);
  });
});
