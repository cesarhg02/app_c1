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
  nothingToReview: { en: 'Nothing to review. What you miss will show up here.', es: 'No hay nada que repasar. Lo que falles aparecerá aquí.' },
  cardsPending: { en: 'cards to review', es: 'tarjetas por repasar' },
  collocationsPending: { en: 'collocations to review', es: 'collocations por repasar' },
  rulesPending: { en: 'rules to review', es: 'reglas por repasar' },
  reviewRules: { en: 'Review these rules', es: 'Repasar estas reglas' },
  resumeFirst: { en: 'Finish the test in progress first', es: 'Termina antes el test a medias' },
  seeList: { en: 'See the list', es: 'Ver la lista' },
  reviewRule: { en: 'Vocabulary leaves this list after 3 correct answers in a row. A rule leaves after 2 tests in a row without missing it.', es: 'El vocabulario sale de la lista tras 3 aciertos seguidos. Una regla sale tras 2 tests seguidos sin fallarla.' },
  reviewLater: { en: 'Passive and reported speech review will come later.', es: 'El repaso de passive y reported speech llegará más adelante.' },
  toReview: { en: 'to review', es: 'por repasar' },
  exercise: { en: 'Exercise', es: 'Ejercicio' },
  lastThree: { en: 'Average of your last 3 finished tests', es: 'Media de tus 3 últimos tests terminados' },
  masteredOf: { en: 'Mastered', es: 'Dominado' },
  scores: { en: 'Scores', es: 'Notas' },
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
