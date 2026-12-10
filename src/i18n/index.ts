// Idioma de la interfaz. Los textos van aquí (t) o junto a donde se usan, en las dos versiones (L).
// Los ejercicios no se traducen: frases, respuestas, collocations y ejemplos siguen en inglés.

export type Lang = 'en' | 'es';
export const LANGS: readonly Lang[] = ['en', 'es'];
/** Cada idioma se llama a sí mismo. */
export const LANG_NAME: Record<Lang, string> = { en: 'English', es: 'Español' };

export const asLang = (value: string | null): Lang => (value === 'es' ? 'es' : 'en');

let current: Lang = 'en';
export const getLang = (): Lang => current;

/** Cambiarlo no repinta nada por sí solo: quien lo llama actualiza el estado de la app. */
export function setLang(lang: Lang): void {
  current = lang;
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
}

/** Lo que produzca «build» sale en «lang», sin cambiar el idioma de la app. Solo para código síncrono. */
export function withLang<T>(lang: Lang, build: () => T): T {
  const previous = current;
  current = lang;
  try {
    return build();
  } finally {
    current = previous;
  }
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
  continue: { en: 'Continue', es: 'Continuar' },
  grammar: { en: 'Grammar', es: 'Gramática' },
  vocabulary: { en: 'Vocabulary', es: 'Vocabulario' },
  notStarted: { en: 'Not started', es: 'Sin empezar' },
  noFinished: { en: 'No finished test', es: 'Ningún test terminado' },
  mastered: { en: 'mastered', es: 'dominado' },
  average: { en: 'average', es: 'media' },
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
  help: { en: 'Help', es: 'Ayuda' },
  appHelpTitle: { en: 'How the app works', es: 'Cómo funciona la app' },
  about: { en: 'About this exercise', es: 'Sobre este ejercicio' },
  showAll: { en: 'Show all', es: 'Ver todos' },
  showLess: { en: 'Show fewer', es: 'Ver menos' },
  theme: { en: 'Theme', es: 'Tema' },
  language: { en: 'Language', es: 'Idioma' },
  themeSystem: { en: 'Like the phone', es: 'Como el móvil' },
  themeLight: { en: 'Light', es: 'Claro' },
  themeDark: { en: 'Dark', es: 'Oscuro' },
  vibration: { en: 'Vibration', es: 'Vibración' },
  vibrationWhy: { en: 'A short buzz when you are right, two when you are wrong.', es: 'Un toque corto al acertar y dos al fallar.' },
  backup: { en: 'Backup copy', es: 'Copia de seguridad' },
  backupWhy: { en: 'Your progress lives only on this device. Save a copy from time to time and keep it somewhere else; restoring it adds what is missing and deletes nothing.', es: 'Tu progreso está solo en este dispositivo. Guarda una copia de vez en cuando en otro sitio; al restaurarla se añade lo que falte y no se borra nada.' },
  saveCopy: { en: 'Save a copy', es: 'Guardar copia' },
  restoreCopy: { en: 'Restore a copy', es: 'Restaurar copia' },
  copySaved: { en: 'Check that the copy is in your downloads.', es: 'Comprueba que la copia está en tus descargas.' },
  restored: { en: 'Restored. Tests added:', es: 'Restaurada. Tests añadidos:' },
  restoreInvalid: { en: 'That file is not a valid copy. Nothing has changed.', es: 'Ese archivo no es una copia válida. No ha cambiado nada.' },
  restoreNewer: { en: 'That copy was made with a newer version of the app. Nothing has changed.', es: 'Esa copia es de una versión más nueva de la app. No ha cambiado nada.' },
  restoreWrite: { en: 'This device would not let the app save. Nothing has changed.', es: 'El dispositivo no deja guardar. No ha cambiado nada.' },
  legalTitle: { en: 'Privacy and terms', es: 'Privacidad y condiciones' },
  privacy: { en: 'Privacy', es: 'Privacidad' },
  terms: { en: 'Terms', es: 'Condiciones' },
  contact: { en: 'Contact:', es: 'Contacto:' },
  lastUpdated: { en: 'Last updated:', es: 'Última actualización:' },
  deleteTitle: { en: 'Your data', es: 'Tus datos' },
  deleteWhy: { en: 'Remove your test history and settings from this device.', es: 'Quita de este dispositivo tu historial de tests y tus ajustes.' },
  deleteAll: { en: 'Delete all my data', es: 'Borrar todos mis datos' },
  deleteAsk: { en: 'Delete all your data?', es: '¿Borrar todos tus datos?' },
  deleteWarn: { en: 'Your test history and settings will be removed from this device. This cannot be undone. Backup files you saved are not deleted.', es: 'Se borrarán de este dispositivo tu historial de tests y tus ajustes. No se puede deshacer. Las copias que hayas guardado como archivo no se borran.' },
  deleteConfirm: { en: 'Delete everything', es: 'Borrar todo' },
  cancel: { en: 'Cancel', es: 'Cancelar' },
  deleteFailed: { en: 'Not everything could be deleted. Clear this site’s data in your browser’s settings.', es: 'No se ha podido borrar todo. Borra los datos de este sitio en los ajustes del navegador.' },
  installTitle: { en: 'Install the app', es: 'Instala la app' },
  installWhy: { en: 'It opens from its own icon, full screen, and works without a connection.', es: 'Se abre desde su propio icono, a pantalla completa, y funciona sin conexión.' },
  installWhyIos: { en: 'Without installing, Safari can delete your progress after 7 days without use.', es: 'Sin instalarla, Safari puede borrar tu progreso tras 7 días sin usarla.' },
  installButton: { en: 'Install', es: 'Instalar' },
  installShort: { en: 'Tap Share, then «Add to Home Screen».', es: 'Toca Compartir y luego «Añadir a pantalla de inicio».' },
  installHow: { en: 'Show the steps', es: 'Ver los pasos' },
  installOpenSafari: { en: 'To install it, open this page in Safari.', es: 'Para instalarla, abre esta página en Safari.' },
  installIosShare: { en: 'Tap Share. If you don’t see it, tap the three dots (•••) first.', es: 'Toca Compartir. Si no lo ves, toca antes los tres puntos (•••).' },
  installBrowserShare: { en: 'Tap Share. In Chrome it is in the address bar; if you don’t see it, look in the menu (⋯).', es: 'Toca Compartir. En Chrome está en la barra de direcciones; si no lo ves, búscalo en el menú (⋯).' },
  installIosAdd: { en: 'Choose «Add to Home Screen» (scroll down if needed).', es: 'Elige «Añadir a pantalla de inicio» (baja si no lo ves).' },
  installIosDone: { en: 'Tap «Add» and open the app from its new icon.', es: 'Toca «Añadir» y abre la app desde su icono nuevo.' },
  installCopyFirst: { en: 'The installed app can start empty: save a copy first (in Settings) and restore it there.', es: 'La app instalada puede empezar vacía: guarda antes una copia (en Ajustes) y restáurala allí.' },
  installedHere: { en: 'You are using the installed app.', es: 'Ya estás usando la app instalada.' },
  installedNow: { en: 'Installed. Open it from its icon.', es: 'Instalada. Ábrela desde su icono.' },
  installManual: { en: 'Open your browser’s menu and look for «Install app» or «Add to Home screen». If it is not there, this browser cannot install it, or it is already installed.', es: 'Abre el menú del navegador y busca «Instalar aplicación» o «Añadir a pantalla de inicio». Si no aparece, este navegador no puede instalarla o ya está instalada.' },
  skip: { en: 'Skip', es: 'Saltar' },
  next: { en: 'Next', es: 'Siguiente' },
  start: { en: 'Start', es: 'Empezar' },
  firstLangTitle: { en: 'Language · Idioma', es: 'Idioma · Language' },
  firstLangNote: { en: 'The exercises are always in English. You can change this later in Settings.', es: 'Los ejercicios son siempre en inglés. Puedes cambiarlo luego en Ajustes.' },
  firstTabsTitle: { en: 'Three tabs', es: 'Tres pestañas' },
  firstPractise: { en: 'Choose an exercise, or carry on where you left off.', es: 'Elige un ejercicio o sigue donde lo dejaste.' },
  firstReview: { en: 'What you got wrong, ready to practise again.', es: 'Lo que has fallado, listo para volver a practicarlo.' },
  firstProgress: { en: 'Your scores and past tests.', es: 'Tus notas y los tests que has hecho.' },
  firstSavedTitle: { en: 'Your progress stays here', es: 'Tu progreso se queda aquí' },
  firstSaved: { en: 'It is saved only on this device. There is no account and nothing is sent anywhere.', es: 'Se guarda solo en este dispositivo. No hay cuenta y no se envía nada a ningún sitio.' },
  firstCopy: { en: 'Save a backup copy from time to time: Settings → Backup copy.', es: 'Guarda una copia de seguridad de vez en cuando: Ajustes → Copia de seguridad.' },
  finishLater: { en: 'Finish later', es: 'Terminar luego' },
  youWrote: { en: 'You wrote', es: 'Escribiste' },
  youChose: { en: 'You chose:', es: 'Elegiste:' },
  noAnswer: { en: 'No answer given', es: 'Sin respuesta' },
  correctAnswer: { en: 'Correct answer', es: 'Respuesta correcta' },
  reportMistake: { en: 'Report a mistake', es: 'Avisar de un error' },
  modelAnswer: { en: 'Model answer', es: 'Respuesta modelo' },
  srYours: { en: 'your answer', es: 'tu respuesta' },
  srRight: { en: 'correct answer', es: 'respuesta correcta' },
  srCorrect: { en: 'Correct', es: 'Correcto' },
  srIncorrect: { en: 'Incorrect', es: 'Incorrecto' },
} satisfies Record<string, Record<Lang, string>>;

export type TextKey = keyof typeof TEXTS;

export const t = (key: TextKey, lang: Lang = current): string => TEXTS[key][lang];
