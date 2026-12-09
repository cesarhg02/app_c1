// El historial, para las pantallas hondas que lo necesitan sin pasarlo módulo a módulo.
import { createContext } from 'react';
import type { TestRecord } from '../storage/types';

/** null si nadie lo ha puesto: mejor no celebrar nada que celebrar sin saber qué hay. */
export const TestsContext = createContext<readonly TestRecord[] | null>(null);
