// Textos de interfaz nuevos del rediseño, en los dos idiomas.
// De momento la app se muestra en inglés; la elección de idioma llega con los ajustes, y entonces
// se traen aquí también los textos anteriores. Los ejercicios no se traducen.

export type Lang = 'en' | 'es';

const TEXTS = {
  close: { en: 'Close', es: 'Cerrar' },
  back: { en: 'Back', es: 'Volver' },
  tabsLabel: { en: 'Sections', es: 'Secciones' },
  tabPractise: { en: 'Practise', es: 'Practicar' },
  tabReview: { en: 'Review', es: 'Repasar' },
  tabProgress: { en: 'Progress', es: 'Progreso' },
  resume: { en: 'Resume', es: 'Retomar' },
  continue: { en: 'Continue', es: 'Continuar' },
  grammar: { en: 'Grammar', es: 'Gramática' },
  vocabulary: { en: 'Vocabulary', es: 'Vocabulario' },
  notStarted: { en: 'Not started', es: 'Sin empezar' },
  noFinished: { en: 'No finished test', es: 'Ningún test terminado' },
  mastered: { en: 'mastered', es: 'dominado' },
  average: { en: 'average', es: 'media' },
  cards: { en: 'cards', es: 'tarjetas' },
  sentences: { en: 'sentences', es: 'frases' },
  of: { en: 'of', es: 'de' },
  finishLater: { en: 'Finish later', es: 'Terminar luego' },
  youWrote: { en: 'You wrote', es: 'Escribiste' },
  youChose: { en: 'You chose:', es: 'Elegiste:' },
  noAnswer: { en: 'No answer given', es: 'Sin respuesta' },
  correctAnswer: { en: 'Correct answer', es: 'Respuesta correcta' },
  modelAnswer: { en: 'Model answer', es: 'Respuesta modelo' },
  srYours: { en: 'your answer', es: 'tu respuesta' },
  srRight: { en: 'correct answer', es: 'respuesta correcta' },
  srCorrect: { en: 'Correct', es: 'Correcto' },
  srIncorrect: { en: 'Incorrect', es: 'Incorrecto' },
} satisfies Record<string, Record<Lang, string>>;

export type TextKey = keyof typeof TEXTS;

export const t = (key: TextKey, lang: Lang = 'en'): string => TEXTS[key][lang];
