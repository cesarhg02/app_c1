// Texto de ayuda de cada módulo, en un trozo aparte: solo se descarga al abrirla.
// La ventana (HelpModal) no es perezosa, para que «atrás» y Escape funcionen mientras carga.
import { COL, type ColId } from '../modules/collocations/config';
import { ColHelp } from '../modules/collocations/help';
import { NnHelp } from '../modules/nn/help';
import { PrepHelp } from '../modules/prepositions/help';
import { PvHelp } from '../modules/pv/help';
import { RsHelp } from '../modules/rs/help';

export type HelpKey = 'prep' | 'nn' | 'pv' | 'rs' | ColId;

export function ExerciseHelp({ help }: { help: HelpKey }) {
  return help === 'prep' ? <PrepHelp /> : help === 'nn' ? <NnHelp /> : help === 'pv' ? <PvHelp /> : help === 'rs' ? <RsHelp /> : <ColHelp mod={COL[help]} />;
}
