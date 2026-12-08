// Traducción, solo al mostrar, de textos de reglas que vienen del contenido y de los generadores.
// Lo que se guarda en el historial sigue en inglés. Los ejemplos y las formas inglesas no se tocan.
import type { RuleId } from '../data/nn';
import { RULES } from '../data/nn';
import { getLang, L } from './index';

const NN: Record<RuleId, { t: string; d: string }> = {
  nn: { t: 'no + sustantivo', d: 'No va justo delante de un sustantivo, lleve o no adjetivo. Ocupa el lugar de a / any, así que nunca se dice “not idea” ni “not great aptitude”.' },
  nc: { t: 'no + comparativo', d: 'No va delante de los comparativos y en algunas expresiones fijas que los usan.' },
  nv: { t: 'not + verbo', d: 'Not sirve para negar verbos, también infinitivos y formas en -ing, y en las respuestas cortas sustituye a una oración entera.' },
  na: { t: 'not + adjetivo / adverbio', d: 'Not va delante de adjetivos, adverbios y expresiones como as … as o at all.' },
  nq: { t: 'not + a / cuantificador', d: 'Not va delante de a / an y de los cuantificadores. También abre algunas frases con inversión.' },
  no: { t: 'none', d: 'None significa “ninguno” (not any, not one). Puede ir solo, como pronombre, o con of + the / my / them… delante de un plural O de un incontable. Nunca va pegado a un sustantivo.' },
};

const LABELS: Record<string, string> = {
  // Passive: tiempos
  'Present simple passive: am / is / are + pp': 'Pasiva en present simple: am / is / are + pp',
  'Present continuous passive: is / are being + pp': 'Pasiva en present continuous: is / are being + pp',
  'Present perfect passive: has / have been + pp': 'Pasiva en present perfect: has / have been + pp',
  'Past simple passive: was / were + pp': 'Pasiva en past simple: was / were + pp',
  'Past continuous passive: was / were being + pp': 'Pasiva en past continuous: was / were being + pp',
  'Past perfect passive: had been + pp': 'Pasiva en past perfect: had been + pp',
  'Future passive: will be + pp': 'Pasiva en futuro: will be + pp',
  'going to be + pp': 'going to be + pp',
  'Modal passive: can / must / should / might be + pp': 'Pasiva con modal: can / must / should / might be + pp',
  'have to be + pp (agrees with the new subject)': 'have to be + pp (concuerda con el nuevo sujeto)',
  'Future perfect passive: will have been + pp': 'Pasiva en future perfect: will have been + pp',
  'Modal perfect passive: must / should / might have been + pp': 'Pasiva con modal perfecto: must / should / might have been + pp',
  // Passive: reglas
  'No agent after someone / they / people': 'Con someone / they / people no se pone el agente',
  'Keep the agent: by + who did it': 'Mantén el agente: by + quien lo hizo',
  'Indirect object as subject (I was given / told…)': 'El objeto indirecto pasa a ser sujeto (I was given / told…)',
  'Object pronoun becomes subject (me → I)': 'El pronombre de objeto pasa a sujeto (me → I)',
  'Personal passive: X is said / believed… + to-infinitive': 'Pasiva personal: X is said / believed… + infinitivo con to',
  'Same time → to + infinitive': 'Mismo momento → to + infinitivo',
  'Ongoing action → to be + -ing': 'Acción en curso → to be + -ing',
  'Earlier action → to have + pp': 'Acción anterior → to have + pp',
  'Future (expect) → to + infinitive': 'Futuro (expect) → to + infinitivo',
  'Impersonal passive: It is said / believed… that + clause': 'Pasiva impersonal: It is said / believed… that + oración',
  'Causative: have + object + pp': 'Causativa: have + objeto + pp',
  "Possessive follows the new subject (my sister's → her)": "El posesivo concuerda con el nuevo sujeto (my sister's → her)",
  // Reported speech: reglas
  'Request → asked me + to-infinitive': 'Petición → asked me + infinitivo con to',
  'Negative imperative → told me not to': 'Imperativo negativo → told me not to',
  'Imperative → told me to': 'Imperativo → told me to',
  'Wh- question → statement word order': 'Pregunta con wh- → orden de frase enunciativa',
  'Yes/no question → if / whether': 'Pregunta de sí o no → if / whether',
  'Pronouns & possessives': 'Pronombres y posesivos',
  'should → should (no change)': 'should → should (no cambia)',
  // Alternativas de passive
  'the time phrase before the agent': 'la expresión de tiempo delante del agente',
  // Consignas
  'Rewrite in the passive': 'Reescribe en pasiva',
  'Rewrite with have + object + past participle': 'Reescribe con have + objeto + participio',
};

/**
 * Nombre de una regla o consigna en el idioma elegido. Lo que no esté en la lista se devuelve
 * igual: collocations, cambios de expresiones de tiempo (tomorrow → the next day)…
 */
export function ruleName(label: string): string {
  if (getLang() === 'en') return label;
  const nn = (Object.keys(NN) as RuleId[]).find((id) => RULES[id].t === label);
  if (nn) return NN[nn].t;
  const causative = /^have takes the tense \((.+)\): (.+)$/.exec(label);
  if (causative) return `have va en el tiempo del verbo original (${causative[1]}): ${causative[2]}`;
  const get = /^get instead of have \((.+)\)$/.exec(label);
  if (get) return `get en lugar de have (${get[1]})`;
  return Object.hasOwn(LABELS, label) ? LABELS[label] : label;
}

/** Explicación de una regla de no / none / not. */
export const ruleText = (id: RuleId): string => L(RULES[id].d, NN[id].d);

type Pair = [string, string];

const PV: Record<string, Pair> = {
  b: ['Pasiva básica', 'todos los tiempos, modales y agentes'],
  i: ['It is said / is said to…', 'say, believe, think, expect…'],
  c: ['Have something done', 'I had my car repaired'],
};

const RS: Record<string, Pair> = {
  s: ['Afirmaciones', '“I\'m ill” → she said she was ill'],
  q: ['Preguntas', 'asked me if / where…'],
  c: ['Órdenes y peticiones', 'told me (not) to…'],
};

/** Nombre y descripción de un tipo de ejercicio. */
export const pvType = (id: string, english: Pair): Pair => (getLang() === 'es' ? PV[id] : english);
export const rsType = (id: string, english: Pair): Pair => (getLang() === 'es' ? RS[id] : english);
