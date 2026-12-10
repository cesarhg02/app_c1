// Textos de Privacy y Terms en los dos idiomas. Describen lo que la app hace HOY: si se añade
// algo que guarde o envíe datos (analítica, cuentas, servidor), hay que cambiarlos antes.
// Pendientes de revisión por César o un abogado (docs/decisiones-pendientes.md).
import type { Lang } from '../i18n';
import { hasEmail, type Owner } from './owner';

export type LegalPage = 'privacy' | 'terms';

export interface LegalSection {
  heading: string;
  text?: string[];
  list?: string[];
  /** Párrafos que van después de la lista */
  after?: string[];
  /** Termina con el correo de contacto */
  contact?: boolean;
}

export interface LegalDoc {
  intro: string;
  sections: LegalSection[];
}

type Build = (owner: Owner, app: string) => LegalDoc;

const privacy: Record<Lang, Build> = {
  en: (owner, app) => ({
    intro: `${app} does not collect your data: what you do in it stays on your device.`,
    sections: [
      { heading: 'Who is responsible', text: [`This app is run by ${owner.name} (${owner.country.en}).`], contact: true },
      {
        heading: 'What the app does not have',
        list: ['No accounts or sign-up.', 'No server that receives your answers or your progress.', 'No analytics, ads or tracking.', 'No cookies.'],
      },
      {
        heading: 'What is saved on your device',
        text: ['The app keeps this in your browser’s storage, only on this device:'],
        list: [
          'Your test history: when you did each test, how long it took, what came up, your score and the answers you got wrong.',
          'Your settings: language, theme, vibration, what you had selected, the date of your last backup copy and a few notes such as whether you closed the install card.',
          'The exercises you have not finished, with what you had answered, so that you can continue them.',
          'A copy of the app’s own files, so that it works without a connection.',
        ],
        after: ['None of your history or settings is sent to us. We cannot see them.'],
      },
      {
        heading: 'Where the app comes from',
        text: [`The app’s files are downloaded from ${owner.host}. Like any web host, it receives technical data such as your IP address when your device downloads the app or checks for a new version, and handles it under its own privacy policy. It does not receive your history or your answers.`],
      },
      ...(hasEmail(owner.email)
        ? [{ heading: 'Reporting a mistake', text: ['“Report a mistake” opens your own email app with a message already written: the exercise, your answer, the expected one, the app version and the language. Nothing is sent unless you send it, and if you do we will see your email address.'] }]
        : []),
      {
        heading: 'Backup copies',
        text: ['You can save your history and settings to a file. The app never uploads it: you decide where to keep it and who gets it. If you send it to a cloud service or another app, that service’s rules apply.'],
      },
      {
        heading: 'How to delete your data',
        list: [
          'In the app: Settings → Delete all my data.',
          'Or clear this site’s data in your browser’s settings. Removing the app’s icon may not be enough.',
          'Delete any backup files you saved yourself.',
        ],
      },
      {
        heading: 'Your rights',
        text: ['Because your history never reaches us, you control it yourself on your device. If you write to us by email, we use your address and your message only to answer you and to fix the app, and you can ask us to delete them.'],
        contact: true,
      },
      { heading: 'Changes', text: ['If the way the app handles data changes, this page will change and show a new date.'] },
    ],
  }),
  es: (owner, app) => ({
    intro: `${app} no recoge tus datos: lo que haces en ella se queda en tu dispositivo.`,
    sections: [
      { heading: 'Quién responde', text: [`Esta app la publica ${owner.name} (${owner.country.es}).`], contact: true },
      {
        heading: 'Lo que la app no tiene',
        list: ['No hay cuentas ni registro.', 'No hay ningún servidor que reciba tus respuestas ni tu progreso.', 'No hay analítica, publicidad ni rastreo.', 'No hay cookies.'],
      },
      {
        heading: 'Qué se guarda en tu dispositivo',
        text: ['La app guarda esto en el almacenamiento del navegador, solo en este dispositivo:'],
        list: [
          'Tu historial de tests: cuándo hiciste cada uno, cuánto tardaste, qué salió, tu nota y las respuestas que fallaste.',
          'Tus ajustes: idioma, tema, vibración, lo que tenías marcado, la fecha de tu última copia de seguridad y algunas anotaciones, como si cerraste la tarjeta de instalar.',
          'Los ejercicios que no has terminado, con lo que habías respondido, para que puedas continuarlos.',
          'Una copia de los archivos de la propia app, para que funcione sin conexión.',
        ],
        after: ['No se nos envía nada de tu historial ni de tus ajustes. No podemos verlos.'],
      },
      {
        heading: 'De dónde se descarga la app',
        text: [`Los archivos de la app se descargan de ${owner.host}. Como cualquier alojamiento web, recibe datos técnicos, como tu dirección IP, cuando tu dispositivo descarga la app o busca una versión nueva, y los trata según su propia política de privacidad. No recibe tu historial ni tus respuestas.`],
      },
      ...(hasEmail(owner.email)
        ? [{ heading: 'Avisar de un error', text: ['«Avisar de un error» abre tu propia app de correo con un mensaje ya escrito: el ejercicio, tu respuesta, la esperada, la versión de la app y el idioma. No se envía nada si no lo envías tú, y si lo haces veremos tu dirección de correo.'] }]
        : []),
      {
        heading: 'Copias de seguridad',
        text: ['Puedes guardar tu historial y tus ajustes en un archivo. La app nunca lo sube a ningún sitio: tú decides dónde guardarlo y a quién dárselo. Si lo envías a un servicio en la nube o a otra app, se aplican las normas de ese servicio.'],
      },
      {
        heading: 'Cómo borrar tus datos',
        list: [
          'En la app: Ajustes → Borrar todos mis datos.',
          'O borra los datos de este sitio en los ajustes del navegador. Quitar el icono de la app puede no ser suficiente.',
          'Borra también las copias que hayas guardado como archivo.',
        ],
      },
      {
        heading: 'Tus derechos',
        text: ['Como tu historial nunca nos llega, lo controlas tú en tu dispositivo. Si nos escribes por correo, usamos tu dirección y tu mensaje solo para contestarte y para corregir la app, y puedes pedirnos que los borremos.'],
        contact: true,
      },
      { heading: 'Cambios', text: ['Si cambia la forma en que la app trata los datos, esta página cambiará y mostrará una fecha nueva.'] },
    ],
  }),
};

const terms: Record<Lang, Build> = {
  en: (owner, app) => ({
    intro: `By using ${app} you accept these terms. If you do not agree with them, please do not use it.`,
    sections: [
      { heading: 'Who runs the app', text: [`${owner.name} (${owner.country.en}).`], contact: true },
      { heading: 'Personal use', text: ['You may use the app for your own study. Please do not copy or redistribute the app.'] },
      {
        heading: 'No guarantee about the exam',
        text: ['This is practice material. Using it does not guarantee that you will pass the exam or get any particular score. The scores and the “mastered” figures are only a guide to your own practice.'],
      },
      {
        heading: 'Mistakes and availability',
        text: [
          'Exercises and automatic corrections can contain mistakes.',
          'The app is offered as it is: it may change, stop working or be withdrawn. Your progress can be lost if the browser deletes it, so save backup copies.',
          'As far as the law allows, we are not responsible for losses caused by using the app. Nothing here takes away the rights that the law gives you.',
        ],
      },
      { heading: 'Content', text: ['The sentences in the exercises are generated by the app. The word lists and grammar points are based on reference material for studying English, and no authorship of that reference material is claimed. None of it is official exam material.'] },
      {
        heading: 'Not affiliated with Cambridge',
        text: [
          'This app is not affiliated with, approved by or endorsed by Cambridge University Press & Assessment.',
          '“Cambridge” and “C1 Advanced” are trademarks of their respective owners. They are mentioned only to say which exam the app helps you practise for.',
        ],
      },
      { heading: 'Changes', text: ['These terms may change. The date on this page shows the latest version.'] },
    ],
  }),
  es: (owner, app) => ({
    intro: `Al usar ${app} aceptas estas condiciones. Si no estás de acuerdo, no la uses.`,
    sections: [
      { heading: 'Quién publica la app', text: [`${owner.name} (${owner.country.es}).`], contact: true },
      { heading: 'Uso personal', text: ['Puedes usar la app para tu propio estudio. No copies ni redistribuyas la app.'] },
      {
        heading: 'Sin garantías sobre el examen',
        text: ['Es material de práctica. Usarlo no garantiza que apruebes el examen ni que saques una nota concreta. Las notas y lo «dominado» solo orientan sobre tu propia práctica.'],
      },
      {
        heading: 'Errores y disponibilidad',
        text: [
          'Los ejercicios y las correcciones automáticas pueden tener errores.',
          'La app se ofrece tal como está: puede cambiar, dejar de funcionar o retirarse. Tu progreso puede perderse si el navegador lo borra, así que guarda copias de seguridad.',
          'En la medida en que la ley lo permita, no respondemos de las pérdidas causadas por usar la app. Nada de esto te quita los derechos que te da la ley.',
        ],
      },
      { heading: 'Contenido', text: ['Las frases de los ejercicios las genera la app. Las listas de vocabulario y los puntos de gramática se basan en material de referencia para el estudio del inglés, y no se reclama la autoría de ese material. Nada de ello es material oficial del examen.'] },
      {
        heading: 'Sin relación con Cambridge',
        text: [
          'Esta app no está afiliada, aprobada ni respaldada por Cambridge University Press & Assessment.',
          '«Cambridge» y «C1 Advanced» son marcas de sus respectivos dueños. Se mencionan solo para decir qué examen ayuda a preparar la app.',
        ],
      },
      { heading: 'Cambios', text: ['Estas condiciones pueden cambiar. La fecha de esta página indica la última versión.'] },
    ],
  }),
};

export const legalDoc = (page: LegalPage, lang: Lang, owner: Owner, app: string): LegalDoc =>
  (page === 'privacy' ? privacy : terms)[lang](owner, app);
