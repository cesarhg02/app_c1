// Datos del motor de frases, copiados tal cual de referencia/lex.js.
// El orden de cada lista importa: el motor elige por posición.

/** Nombres masculinos */
export const NM_RAW =
  'Tom Marco David Jonas James Daniel Lucas Ben Leo Oliver Hugo Omar Max Pablo Felix Ethan Luca Noah Kenji Tariq Adam Sergio Matteo Liam Jack Samuel Rafael Nico Arjun Peter Mark Ryan Javier Stefan Thomas Carlos Martin Alex George Harry Ivan';

/** Nombres femeninos */
export const NF_RAW =
  'Anna Lucía Sarah Elena Priya Olivia Sophie Emma Mia Chloe Hannah Grace Isabel Nadia Zoe Laura Clara Rosa Amira Julia Fatima Yuki Alice Marta Carmen Lena Inés Kate Rachel Lisa Eva Paula Nora Helen Aisha Sofia Irene Beatriz Charlotte Maya';

/** Sintagmas nominales: texto:género (m f p, ? = al azar):marcas (k = niño, i = familiar) */
export const NP_RAW = `my brother:m:i|my sister:f:i|my mum:f:i|my dad:m:i|my uncle:m:i|my aunt:f:i|my grandmother:f:i|my grandfather:m:i|my boyfriend:m:i|my girlfriend:f:i|my husband:m:i|my wife:f:i|my cousin:?:i|my flatmate:?|my best friend:?|my boss:?|our manager:?|the new manager:?|a colleague of mine:?|my neighbour:?|our teacher:?|my partner:?|my brother-in-law:m|my sister-in-law:f|my nephew:m:k|my niece:f:k|my son:m:k|my daughter:f:k|my parents:p:i|my grandparents:p:i|our neighbours:p|my colleagues:p|my friends:p|my cousins:p:i|the kids:p:k|the children:p:k|the twins:p:k|my classmates:p|our new colleagues:p|the Smiths:p|my in-laws:p`;

/** Organizaciones: texto:género */
export const ORG_RAW = `the company:n|our company:n|the bank:n|the airline:n|the hotel:n|the shop:n|the council:n|the government:n|the university:n|the school:n|the restaurant:n|the supermarket:n|the club:n|the firm:n|the museum:n|the hospital:n|the gym:n|the two companies:p|the big banks:p|most airlines:p`;

/** Expresiones de tiempo por clase */
export const T = {
  habit: ['every day', 'every week', 'on Saturdays', 'at the weekend', 'twice a week', 'every morning', 'once a month', 'on Sundays'],
  now: ['at the moment', 'right now', 'this week', 'these days', 'today'],
  past: ['yesterday', 'last week', 'last night', 'two days ago', 'last month', 'on Monday', 'this morning', 'a few days ago', 'last year', 'on Friday'],
  fut: ['tomorrow', 'next week', 'soon', 'on Friday', 'next month', 'tonight', 'this weekend', 'later'],
  recent: ['yesterday', 'last night', 'this morning', 'on Monday', 'again'],
};
