// Idioma de la interfaz. Los textos van aquí (t) o junto a donde se usan, en las dos versiones (L).
// Los ejercicios no se traducen: frases, respuestas, collocations y ejemplos siguen en inglés.

export type Lang = 'en' | 'es';
export const LANGS: readonly Lang[] = ['en', 'es'];

export const asLang = (value: string | null): Lang => (value === 'es' ? 'es' : 'en');

let current: Lang = 'en';
export const getLang = (): Lang => current;

/** Cambiarlo no repinta nada por sí solo: quien lo llama actualiza el estado de la app. */
export function setLang(lang: Lang): void {
  current = lang;
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
}

/** El texto en el idioma elegido. */
export const L = <T>(en: T, es: T): T => (current === 'es' ? es : en);

const TEXTS = {
  close: { en: 'Close', es: 'Cerrar' },
  updateAvailable: { en: 'New version available', es: 'Hay una versión nueva' },
  update: { en: 'Update', es: 'Actualizar' },
  loading: { en: 'Loading…', es: 'Cargando…' },
  loadFailed: { en: 'This screen could not be loaded. Check your connection and try again.', es: 'No se ha podido cargar esta pantalla. Comprueba la conexión y vuelve a intentarlo.' },
  reload: { en: 'Try again', es: 'Reintentar' },
  backupDue: { en: 'Your progress lives only on this device. Time to save a copy.', es: 'Tu progreso está solo en este dispositivo. Toca guardar una copia.' },
  lastCopy: { en: 'Last copy:', es: 'Última copia:' },
  noCopyYet: { en: 'No copy saved yet.', es: 'Aún no has guardado ninguna copia.' },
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
  reviewLater: { en: 'Passive and reported speech review will come later.', es: 'El repaso de Pasiva y Estilo indirecto llegará más adelante.' },
  toReview: { en: 'to review', es: 'por repasar' },
  exercise: { en: 'Exercise', es: 'Ejercicio' },
  lastThree: { en: 'Average of your last 3 finished tests (reviews not counted)', es: 'Media de tus 3 últimos tests terminados (sin repasos)' },
  masteredOf: { en: 'Mastered', es: 'Dominado' },
  scores: { en: 'Scores', es: 'Notas' },
  settings: { en: 'Settings', es: 'Ajustes' },
  about: { en: 'About this exercise', es: 'Sobre este ejercicio' },
  showAll: { en: 'Show all', es: 'Ver todos' },
  showLess: { en: 'Show fewer', es: 'Ver menos' },
  theme: { en: 'Theme', es: 'Tema' },
  language: { en: 'Language', es: 'Idioma' },
  themeSystem: { en: 'Like the phone', es: 'Como el móvil' },
  themeLight: { en: 'Light', es: 'Claro' },
  themeDark: { en: 'Dark', es: 'Oscuro' },
  backup: { en: 'Backup copy', es: 'Copia de seguridad' },
  backupWhy: { en: 'Your progress lives only on this device. Save a copy from time to time and keep it somewhere else; restoring it adds what is missing and deletes nothing.', es: 'Tu progreso está solo en este dispositivo. Guarda una copia de vez en cuando en otro sitio; al restaurarla se añade lo que falte y no se borra nada.' },
  saveCopy: { en: 'Save a copy', es: 'Guardar copia' },
  restoreCopy: { en: 'Restore a copy', es: 'Restaurar copia' },
  copySaved: { en: 'Check that the copy is in your downloads.', es: 'Comprueba que la copia está en tus descargas.' },
  restored: { en: 'Restored. Tests added:', es: 'Restaurada. Tests añadidos:' },
  restoreInvalid: { en: 'That file is not a valid copy. Nothing has changed.', es: 'Ese archivo no es una copia válida. No ha cambiado nada.' },
  restoreNewer: { en: 'That copy was made with a newer version of the app. Nothing has changed.', es: 'Esa copia es de una versión más nueva de la app. No ha cambiado nada.' },
  restoreWrite: { en: 'This device would not let the app save. Nothing has changed.', es: 'El dispositivo no deja guardar. No ha cambiado nada.' },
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

export const t = (key: TextKey, lang: Lang = current): string => TEXTS[key][lang];
