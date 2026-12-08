// Datos de la voz pasiva, copiados de referencia/pv.js.
// Verbos: base|3ª persona|pasado|participio|gerundio.

export type PvType = 'b' | 'i' | 'c';
/** s / p = nombre en singular o plural; el resto son personas gramaticales */
export type Num = 's' | 'p' | '1s' | '3s' | '3p';

/** [sintagma, número] */
export type Agent = [string, Num];
/** [sintagma, número, pronombre sujeto, resto que va tras el verbo, agentes propios] */
export type PvObject = [string, Num, (string | null)?, (string | null)?, Agent[]?];

/** Tipo de ejercicio: nombre y descripción */
export const TYPES: Record<PvType, [string, string]> = {b:['Basic passive','all tenses, modals and agents'],i:['It is said / is said to…','say, believe, think, expect…'],c:['Have something done','I had my car repaired']};

/* ---------- 1. Pasiva básica ---------- */

/**
 * [verbo, objetos, agentes, marcas]. Marcas: v admite agente vago · h presente habitual ·
 * H solo hechos generales (presente simple) · P solo pasado y perfecto · Q solo pasado simple ·
 * X sin "should have"
 */
export const SC_RAW: [string, PvObject[], Agent[], string][] = [
 ['steal|steals|stole|stolen|stealing',[['my bike','s'],['my wallet','s'],['two laptops','p'],['our car','s'],['her passport','s'],['the paintings','p'],['his phone','s']],[['a gang of teenagers','s'],['two men in masks','p']],'vPX'],
 ['build|builds|built|built|building',[['a new bridge','s'],['these houses','p'],['the new stadium','s'],['a new hospital','s'],['the motorway','s']],[['a Swiss company','s'],['the council','s'],['a Chinese firm','s']],'v'],
 ['design|designs|designed|designed|designing',[['this building','s',null,null,[['a Japanese architect','s'],['a famous architect','s']]],['the new logo','s'],['the website','s'],['these chairs','p']],[['two students','p'],['a famous designer','s'],['my cousin','s']],''],
 ['write|writes|wrote|written|writing',[['this report','s'],['these emails','p'],['the speech','s',null,null,[['a ghostwriter','s'],['the president\'s team','s']]],['the song','s',null,null,[['the lead singer','s'],['two teenagers','p']]]],[['my manager','s'],['an AI tool','s']],''],
 ['repair|repairs|repaired|repaired|repairing',[['the lift','s'],['the roads','p',null,null,[['the council','s'],['a local company','s']]],['the roof','s'],['my laptop','s',null,null,[['a technician','s'],['my cousin','s']]]],[['a local company','s'],['the landlord','s']],'v'],
 ['clean|cleans|cleaned|cleaned|cleaning',[['the offices','p',null,null,[['a cleaning company','s']]],['the windows','p'],['the hotel rooms','p',null,null,[['a cleaning company','s']]],['the beach','s']],[['a cleaning company','s'],['volunteers','p']],'vh'],
 ['invite|invites|invited|invited|inviting',[['me','1s','I'],['us','3p','we'],['her','3s','she'],['them','3p','they'],['the whole class','s']],[['my colleagues','p'],['the director','s'],['the organisers','p'],['the bride and groom','p']],'v'],
 ['cancel|cancels|cancelled|cancelled|cancelling',[['the meeting','s',null,null,[['my boss','s']]],['all the flights','p',null,null,[['the airline','s']]],['the concert','s',null,null,[['the organisers','p']]],['the match','s',null,null,[['the referee','s']]]],[],'v'],
 ['interview|interviews|interviewed|interviewed|interviewing',[['the candidates','p',null,null,[['the HR team','s']]],['him','3s','he'],['the witnesses','p',null,null,[['the police','p']]],['the president','s',null,null,[['a famous journalist','s']]]],[['the HR team','s'],['a journalist','s']],'v'],
 ['translate|translates|translated|translated|translating',[['the contract','s'],['these documents','p'],['the novel','s'],['the website','s']],[['a professional translator','s'],['a team of students','s']],'v'],
 ['approve|approves|approved|approved|approving',[['the project','s'],['the new rules','p'],['the budget','s'],['my application','s']],[['the board','s'],['the government','s'],['the committee','s']],'v'],
 ['sell|sells|sold|sold|selling',[['the house','s'],['their old flat','s'],['the company','s'],['the paintings','p']],[['an American investor','s']],'v'],
 ['install|installs|installed|installed|installing',[['new software','s',null,null,[['the IT department','s']]],['solar panels','p',null,null,[['an engineer','s']]],['a new boiler','s',null,null,[['an engineer','s']]],['security cameras','p']],[['the IT department','s'],['an engineer','s']],'v'],
 ['fire|fires|fired|fired|firing',[['two employees','p'],['him','3s','he'],['the coach','s']],[['the new manager','s'],['the owners','p']],'v'],
 ['publish|publishes|published|published|publishing',[['the results','p'],['the article','s'],['her first novel','s',null,null,[['a small publisher','s']]],['the photos','p']],[['a local newspaper','s'],['a small publisher','s']],'v'],
 ['open|opens|opened|opened|opening',[['the new museum','s'],['the bridge','s'],['the new library','s']],[['the mayor','s'],['the Queen','s'],['a famous actor','s']],'v'],
 ['review|reviews|reviewed|reviewed|reviewing',[['your application','s'],['the contracts','p'],['the security rules','p']],[['a lawyer','s'],['the committee','s']],'v'],
 ['feed|feeds|fed|fed|feeding',[['the animals','p'],['the fish','p']],[['the zookeepers','p']],'vh'],
 ['check|checks|checked|checked|checking',[['passports','p',null,null,[['the inspector','s'],['the security staff','p']]],['the results','p',null,null,[['two engineers','p'],['the inspector','s']]],['the tickets','p',null,null,[['the inspector','s'],['the security staff','p']]],['all the bags','p',null,null,[['the inspector','s'],['the security staff','p']]]],[['two engineers','p'],['the inspector','s'],['the security staff','p']],'vh'],
 ['deliver|delivers|delivered|delivered|delivering',[['the parcel','s'],['the new furniture','s',null,null,[['a courier','s']]],['the letters','p'],['the pizzas','p',null,null,[['a courier','s']]]],[['a courier','s'],['the postman','s']],'v'],
 ['pay|pays|paid|paid|paying',[['the workers','p'],['the bill','s'],['the rent','s']],[['the company','s'],['my parents','p']],'vh'],
 ['record|records|recorded|recorded|recording',[['the conversation','s',null,null,[['a hidden camera','s']]],['every call','s'],['the album','s',null,null,[['the band','s']]],['the interview','s']],[],'vh'],
 ['speak|speaks|spoke|spoken|speaking',[['German','s',null,'in Zurich'],['four languages','p',null,'in Switzerland'],['Spanish','s',null,'in most of South America'],['English','s',null,'all over the world']],[],'vH'],
 ['make|makes|made|made|making',[['these watches','p',null,'in Switzerland'],['this cheese','s',null,'in the Alps'],['most phones','p',null,'in Asia'],['this wine','s',null,'from local grapes']],[],'vH'],
 ['use|uses|used|used|using',[['AI','s',null,'every day'],['this app','s',null,'all over the world'],['plastic','s',null,'in almost everything',[['many companies','p']]]],[['many companies','p'],['most students','p'],['millions of people','p']],'H'],
 ['grow|grows|grew|grown|growing',[['coffee','s',null,'in Colombia'],['rice','s',null,'in this region'],['olives','p',null,'all over Andalusia'],['tea','s',null,'in India']],[],'vH'],
 ['offer|offers|offered|offered|offering',[['me','1s','I','a job',[['a German company','s']]],['us','3p','we','a better contract',[['the club','s']]],['her','3s','she','a place at Oxford',[['the university','s']]],['him','3s','he','a pay rise',[['his boss','s']]]],[],'v'],
 ['give|gives|gave|given|giving',[['us','3p','we','a pay rise',[['the company','s']]],['her','3s','she','a second chance',[['her coach','s']]],['me','1s','I','the wrong information',[['the receptionist','s']]],['them','3p','they','a warning',[['the police','p']]]],[],'v'],
 ['tell|tells|told|told|telling',[['me','1s','I','to wait outside'],['us','3p','we','to arrive early'],['him','3s','he','to leave the building'],['her','3s','she','the truth']],[['the security guard','s'],['the teacher','s']],'v'],
 ['ask|asks|asked|asked|asking',[['me','1s','I','a lot of questions'],['him','3s','he','to leave'],['us','3p','we','to switch off our phones']],[['the police','p'],['the flight attendant','s']],'v'],
 ['arrest|arrests|arrested|arrested|arresting',[['the thief','s'],['two men','p'],['the suspect','s']],[['the police','p']],'v'],
 ['destroy|destroys|destroyed|destroyed|destroying',[['the old town','s'],['several houses','p'],['the crops','p']],[['the fire','s'],['the earthquake','s'],['the storm','s']],'PX'],
 ['damage|damages|damaged|damaged|damaging',[['the roof','s'],['several cars','p'],['the bridge','s']],[['the storm','s'],['the flood','s'],['a falling tree','s']],'PX'],
 ['paint|paints|painted|painted|painting',[['the walls','p',null,null,[['my uncle','s'],['the students','p']]],['this portrait','s'],['the kitchen','s',null,null,[['my uncle','s'],['the students','p']]]],[['a famous artist','s'],['my uncle','s'],['the students','p']],'v'],
 ['discover|discovers|discovered|discovered|discovering',[['a new planet','s',null,null,[['a team of scientists','s']]],['the treasure','s',null,null,[['two divers','p']]],['the mistake','s',null,null,[['an accountant','s']]]],[],'P'],
 ['invent|invents|invented|invented|inventing',[['the telephone','s'],['this machine','s'],['the game','s']],[['a Scottish engineer','s'],['two brothers','p']],'Q'],
 ['film|films|filmed|filmed|filming',[['the series','s'],['the wedding','s'],['the match','s']],[['a Spanish director','s'],['a professional crew','s']],'v'],
 ['organise|organises|organised|organised|organising',[['the conference','s'],['the festival','s'],['the trip','s']],[['the students','p'],['a local charity','s'],['the town council','s']],'v'],
 ['postpone|postpones|postponed|postponed|postponing',[['the exam','s',null,null,[['the university','s']]],['the wedding','s',null,null,[['the couple','s']]],['the launch','s',null,null,[['the company','s']]]],[],'v'],
 ['replace|replaces|replaced|replaced|replacing',[['the old windows','p',null,null,[['the landlord','s']]],['the broken screen','s',null,null,[['the shop','s']]],['the manager','s',null,null,[['the board','s']]]],[],'v'],
 ['close|closes|closed|closed|closing',[['the road','s',null,null,[['the police','p'],['the authorities','p']]],['the factory','s',null,null,[['the owners','p'],['the authorities','p']]],['the airport','s',null,null,[['the police','p'],['the authorities','p']]]],[['the police','p'],['the owners','p'],['the authorities','p']],'v'],
 ['serve|serves|served|served|serving',[['breakfast','s',null,'from seven to ten'],['dinner','s',null,'on the terrace']],[],'vH'],
 ['wash|washes|washed|washed|washing',[['the dishes','p'],['the car','s'],['the towels','p']],[['my brother','s'],['the hotel staff','p']],'vh'],
 ['print|prints|printed|printed|printing',[['the tickets','p'],['the report','s'],['the posters','p']],[['the secretary','s'],['a local printer','s']],'v'],
 ['hire|hires|hired|hired|hiring',[['three new nurses','p',null,null,[['the hospital','s']]],['a new chef','s',null,null,[['the restaurant','s']]],['a lawyer','s']],[['the hospital','s'],['the restaurant','s'],['my parents','p']],'v'],
 ['inspect|inspects|inspected|inspected|inspecting',[['the building','s'],['the kitchen','s',null,null,[['a health inspector','s']]],['the bridges','p',null,null,[['engineers','p']]]],[['a health inspector','s'],['engineers','p']],'vh'],
 ['recycle|recycles|recycled|recycled|recycling',[['the glass','s'],['most of the paper','s'],['old phones','p']],[],'vh'],
 ['launch|launches|launched|launched|launching',[['the new app','s'],['a new range of products','s'],['the campaign','s']],[['the company','s'],['a start-up','s']],'v'],
 ['update|updates|updated|updated|updating',[['the software','s',null,null,[['the IT team','s']]],['the timetable','s',null,null,[['the station staff','p']]],['the website','s',null,null,[['the IT team','s']]]],[['the IT team','s'],['the station staff','p']],'vh'],
 ['bite|bites|bit|bitten|biting',[['my brother','s'],['the postman','s'],['a child','s']],[['a dog','s'],['a snake','s'],['the neighbours\' cat','s']],'PX']
];

export const T1 = {
 now:['at the moment','right now'],habit:['every day','every week','twice a year'],perf:['recently','this week'],
 past:['yesterday','last week','two days ago'],pastc:['when we arrived',"at eight o'clock"],pperf:['before we arrived','by the time we got there'],
 fut:['tomorrow','next week','on Friday'],fperf:['by Friday','by the end of the month']
};

export type Tense = 'ps' | 'pc' | 'pp' | 'past' | 'pastc' | 'pperf' | 'will' | 'goingto' | 'modal' | 'haveto' | 'fperf' | 'mperf';

/* ---------- 2. It is said that / X is said to ---------- */

/** [sujeto, persona, 1 si es una persona, 1 si es un ladrón o un fugitivo] */
export const IS: [string, '3s' | '3p', 0 | 1, 1?][] = [['the company','3s',0],['the bank','3s',0],['the two companies','3p',0],['the club','3s',0],['the minister','3s',1],['the new CEO','3s',1],['the thieves','3p',1,1],['the singer','3s',1],['the actor','3s',1],['the footballer','3s',1],['the president','3s',1],['the businessman','3s',1],['the two brothers','3p',1],['the head teacher','3s',1],['the escaped prisoner','3s',1,1]];

/** [verbo, resto, marcas: h solo personas · n sin presente simple · x estado · w no con ladrones] */
export const IV_RAW: [string, string, string][] = [
['earn|earns|earned|earned|earning','a fortune',''],['lose|loses|lost|lost|losing','a lot of money',''],['plan|plans|planned|planned|planning','to move abroad',''],
 ['hide|hides|hid|hidden|hiding','in the mountains','hn'],['own|owns|owned|owned|owning','several hotels','x'],['prepare|prepares|prepared|prepared|preparing','a new product','wn'],
 ['leave|leaves|left|left|leaving','the country','hn'],['receive|receives|received|received|receiving','a huge bonus','hw'],['work|works|worked|worked|working','on a secret project','w'],
 ['be|is|was|been|being','in financial trouble','x'],['be|is|was|been|being','very rich','xh'],
 ['earn|earns|earned|earned|earning','over a million a year','w'],['live|lives|lived|lived|living','in a castle','h'],['speak|speaks|spoke|spoken|speaking','six languages','xh'],['know|knows|knew|known|knowing','the truth','xh'],
 ['negotiate|negotiates|negotiated|negotiated|negotiating','a deal with a Chinese firm','nw'],['consider|considers|considered|considered|considering','selling the business','wn'],['buy|buys|bought|bought|buying','a private island','n'],['escape|escapes|escaped|escaped|escaping','to Brazil','hn'],['have|has|had|had|having','serious money problems','x']
];

/** Verbos de comunicación: [base, 3ª persona, pasado y participio] */
export const RV: [string, string, string][] = [['say','says','said'],['believe','believes','believed'],['think','thinks','thought'],['report','reports','reported'],['expect','expects','expected']];

export const IA: [string, '3s' | '3p'][] = [['people','3p'],['everyone','3s'],['they','3p']];

/* ---------- 3. Have something done ---------- */

export interface Owner {
  /** Posesivo en la frase activa */
  a: string;
  /** Sujeto de la respuesta */
  s: string;
  p: '1s' | '3s' | '3p';
  /** Posesivo en la respuesta */
  r: string;
  /** Peso en el sorteo (1 si falta) */
  w?: number;
  /** El posesivo cambia al pasar a la respuesta */
  sw?: number;
}

/** Dueños fijos; el motor añade después nombres propios del léxico. */
export const OWNERS: Owner[] = [
 {a:'my',s:'I',p:'1s',r:'my',w:3},{a:'our',s:'we',p:'3p',r:'our',w:2},{a:"my sister's",s:'my sister',p:'3s',r:'her',sw:1},{a:"my parents'",s:'my parents',p:'3p',r:'their',sw:1},
 {a:"my brother's",s:'my brother',p:'3s',r:'his',sw:1},{a:"our neighbours'",s:'our neighbours',p:'3p',r:'their',sw:1},{a:"my boss's",s:'my boss',p:'3s',r:'her',sw:1},{a:"my grandfather's",s:'my grandfather',p:'3s',r:'his',sw:1},
];

/** [quién lo hace, verbo, cosa, marcas: h admite presente habitual · y solo una vez al año · m cada semana o cada mes ·
 * s dueño en singular · d sin fecha en pasado ni futuro] */
export const JOB_RAW: [string, string, string, string][] = [
['a hairdresser','cut|cuts|cut|cut|cutting','hair','hm'],['a mechanic','repair|repairs|repaired|repaired|repairing','car',''],['a painter','paint|paints|painted|painted|painting','house',''],
 ['a technician','fix|fixes|fixed|fixed|fixing','laptop',''],['the dentist','check|checks|checked|checked|checking','teeth','hy'],['a cleaner','clean|cleans|cleaned|cleaned|cleaning','flat','hm'],
 ['a tailor','shorten|shortens|shortened|shortened|shortening','trousers',''],['a photographer','take|takes|took|taken|taking','passport photos',''],
 ['a gardener','cut|cuts|cut|cut|cutting','grass','hm'],['the optician','test|tests|tested|tested|testing','eyes','hy'],['a delivery company','deliver|delivers|delivered|delivered|delivering','new sofa',''],
 ['a plumber','fix|fixes|fixed|fixed|fixing','sink',''],['an electrician','check|checks|checked|checked|checking','wiring',''],['the mechanic','service|services|serviced|serviced|servicing','car','hy'],
 ['a decorator','paint|paints|painted|painted|painting','living room',''],['a locksmith','change|changes|changed|changed|changing','locks',''],['the dry cleaner','clean|cleans|cleaned|cleaned|cleaning','suit','s'],
 ['the vet','vaccinate|vaccinates|vaccinated|vaccinated|vaccinating','dog','hy'],['a builder','repair|repairs|repaired|repaired|repairing','roof',''],['a carpenter','build|builds|built|built|building','kitchen cupboards',''],
 ['a translator','translate|translates|translated|translated|translating','CV','s'],['an architect','design|designs|designed|designed|designing','new house','d'],['a jeweller','repair|repairs|repaired|repaired|repairing','watch','s'],
 ['a hairdresser','dye|dyes|dyed|dyed|dyeing','hair',''],['an accountant','do|does|did|done|doing','tax return','hy'],['a technician','upgrade|upgrades|upgraded|upgraded|upgrading','computer',''],
 ['a removal company','move|moves|moved|moved|moving','furniture',''],['a photographer','print|prints|printed|printed|printing','wedding photos',''],['a tailor','take|takes|took|taken|taking','measurements','']
];

export type HaveTense = 'ps' | 'pc' | 'past' | 'pp' | 'will' | 'goingto';

export const CT: Record<HaveTense, { l: string; tm: string[] }> = {ps:{l:'present simple',tm:['every month','once a year','every week']},pc:{l:'present continuous',tm:['at the moment','this week']},past:{l:'past simple',tm:['last week','yesterday','two days ago']},
 pp:{l:'present perfect',tm:['recently','this week']},will:{l:'will',tm:['tomorrow','next week','on Friday']},goingto:{l:'going to',tm:['tomorrow','next week','on Friday']}};

/** Expresiones de tiempo que no pegan con un verbo o un objeto. */
const BUILDING_TIMES = ['yesterday', 'last week', 'two days ago', 'this week', 'tomorrow', 'next week', 'on Friday', 'by Friday'];
export const SKIP_TIME: Record<string, string[]> = {
  build: BUILDING_TIMES,
  'this building': BUILDING_TIMES,
  record: ['every day', 'every week', 'twice a year'],
  pay: ['every day'],
  feed: ['twice a year'],
  'the dishes': ['twice a year'],
};
