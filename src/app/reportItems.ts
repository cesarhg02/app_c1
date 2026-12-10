// De cada ejercicio, lo que va en el aviso de error. Solo lee: no decide qué está bien.
import type { Sentence } from '../engine/col';
import { L } from '../i18n';
import { fit, splitGap, type NnItem, type NnMode } from '../engine/nn';
import type { PvItem } from '../engine/pv';
import type { RsItem } from '../engine/rs';
import type { ColMode } from '../modules/collocations/colReducer';
import { rightAnswers, answerLabel, type NnAnswer } from '../modules/nn/nnReducer';
import { slotsOf, type Card } from '../modules/prepositions/cards';
import { PASS } from '../modules/prepositions/testReducer';
import type { Mistake } from './report';

const GAP = '___';

export function cardMistake(module: string, card: Card, given: string): Mistake {
  let sentence = card.segments.map((part) => ('slot' in part ? GAP : part.text)).join('');
  if (card.hint) sentence += ` (${card.hint})`;
  return {
    module,
    sentence,
    answer: given === PASS ? '' : given,
    expected: slotsOf(card).map((slot) => slot.join(' / ')).join(' … '),
  };
}

export function colMistake(module: string, item: Sentence, mode: ColMode, answer: string): Mistake {
  return {
    module,
    sentence: item.sent.replace('{V}', GAP),
    answer,
    // Eligiendo verbo valen los verbos (con la forma del hueco, si es otra); escribiendo, las formas.
    expected: mode === 'type' ? item.forms.join(' / ') : item.verbs.join(' / ') + (item.verbs.includes(item.model) ? '' : ` (${item.model})`),
  };
}

export function nnMistake(module: string, item: NnItem, mode: NnMode, answer: NnAnswer | null): Mistake {
  const [before, after] = splitGap(item);
  // Igual que en pantalla: «la frase ya estaba bien» se dice en el idioma de la interfaz.
  const shown = (word: NnAnswer) => (word === 'ok' ? L(answerLabel(word), 'Está bien') : fit(item, word));
  return {
    module,
    // En «Spot the mistake» va entre corchetes la palabra que salía subrayada.
    sentence: `${before}${mode === 'pick' ? GAP : `[${fit(item, item.shown || item.a)}]`}${after}`,
    answer: answer ? shown(answer) : '',
    expected: rightAnswers(mode, item).map(shown).join(' / '),
  };
}

export function pvMistake(module: string, item: PvItem, answer: string): Mistake {
  return {
    module,
    sentence: `${item.d} → ${item.frame} …`,
    answer,
    expected: `${item.frame} ${item.parts.map((part) => part.t).join(' ')}`,
  };
}

export function rsMistake(module: string, item: RsItem, answer: string): Mistake {
  return {
    module,
    sentence: `${item.who}: ${item.d} → ${item.frame} …`,
    answer,
    expected: `${item.frame} ${item.parts.map((group) => group.map((run) => run.t).join('')).join(' ')}`,
  };
}
