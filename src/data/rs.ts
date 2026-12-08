// Datos de reported speech, copiados de referencia/rs.js.

export type RsType = 's' | 'q' | 'c';

/** Tipo de ejercicio: nombre y descripción */
export const TYPES: Record<RsType, [string, string]> = {s:["Statements","“I'm ill” → she said she was ill"],q:['Questions','asked me if / where…'],c:['Commands & requests','told me (not) to…']};

/**
 * base|3ª persona|pasado|participio|gerundio|complemento|marcas.
 * Marcas: c admite continuo · h hábito (presente simple + every day…) · s presente simple como estado ·
 * d durativo (perfecto continuo) · x de estado · n sin expresión de tiempo · k sin órdenes ·
 * b algo que no se planea (sin can/must/going to, solo órdenes negativas) · m sin modales ni órdenes
 */
export const VB_RAW = `finish|finishes|finished|finished|finishing|{P} report|c
look|looks|looked|looked|looking|for [a new flat/a job/{P} glasses]|cd
work|works|worked|worked|working|from home|chd
move|moves|moved|moved|moving|to [Zurich/Berlin/a smaller flat/the countryside]|c
start|starts|started|started|starting|a new job [on Monday/next month/]|ck
study|studies|studied|studied|studying|[German/Japanese/law/medicine]|chd
lose|loses|lost|lost|losing|{P} keys|b
visit|visits|visited|visited|visiting|{P} grandparents|chd
call|calls|called|called|calling|{ME}|ch
help|helps|helped|helped|helping|{YOU} with the move|c
sell|sells|sold|sold|selling|{P} car|c
buy|buys|bought|bought|buying|{this} flat|c
live|lives|lived|lived|living|{here}|csdn
stay|stays|stayed|stayed|staying|{here}|cd
meet|meets|met|met|meeting|{P} friends in town|ch
write|writes|wrote|written|writing|a book about [AI/{P} grandparents/the war]|cd
read|reads|read|read|reading|{this} book|cd
cook|cooks|cooked|cooked|cooking|[dinner for everyone/paella/lunch]|chd
train|trains|trained|trained|training|for a marathon|cd
plan|plans|planned|planned|planning|a trip to [Japan/Iceland/the mountains]|cd
save|saves|saved|saved|saving|money for a new car|cd
repair|repairs|repaired|repaired|repairing|the washing machine|c
paint|paints|painted|painted|painting|the kitchen|cd
apply|applies|applied|applied|applying|for a job [in Munich/at the bank/abroad]|c
pass|passes|passed|passed|passing|the driving test|k
fail|fails|failed|failed|failing|the exam|b
forget|forgets|forgot|forgotten|forgetting|{P} password|b
break|breaks|broke|broken|breaking|{P} phone|b
feel|feels|felt|felt|feeling|ill|csdm
know|knows|knew|known|knowing|the answer|xs
need|needs|needed|needed|needing|[a holiday/a new laptop/more time]|xs
want|wants|wanted|wanted|wanting|to quit {P} job|xs
understand|understands|understood|understood|understanding|the problem|xs
hate|hates|hated|hated|hating|{this} weather|xs
enjoy|enjoys|enjoyed|enjoyed|enjoying|{P} new job|cd
wait|waits|waited|waited|waiting|for the bus|chd
play|plays|played|played|playing|[tennis/football/the guitar/chess]|chd
learn|learns|learned|learned|learning|to drive|cd
take|takes|took|taken|taking|the train to work|ch
send|sends|sent|sent|sending|{YOU} the documents|c
tell|tells|told|told|telling|{YOU} the truth|c
invite|invites|invited|invited|inviting|{YOU} to the party|c
leave|leaves|left|left|leaving|{P} job|c
clean|cleans|cleaned|cleaned|cleaning|the flat|chd
rent|rents|rented|rented|renting|a car|c
spend|spends|spent|spent|spending|too much money|chd
get|gets|got|got|getting|a promotion|k
fix|fixes|fixed|fixed|fixing|{P} bike|c
bring|brings|brought|brought|bringing|the tickets|c
book|books|booked|booked|booking|[the flights/a table for four/the hotel/{this} restaurant]|c
change|changes|changed|changed|changing|[{P} phone number/jobs/the plan]|c
pay|pays|paid|paid|paying|[the bill/the rent/for dinner]|ch
order|orders|ordered|ordered|ordering|[a pizza/a taxi/new glasses]|c
cancel|cancels|cancelled|cancelled|cancelling|[the meeting/{P} gym membership/the trip]|c
organise|organises|organised|organised|organising|[a surprise party/the conference/a trip to the coast]|cd
borrow|borrows|borrowed|borrowed|borrowing|[{P} brother's car/some money/{this} book]|c
lend|lends|lent|lent|lending|{YOU} [the money/{P} bike/{this} laptop]|c
show|shows|showed|shown|showing|{YOU} [the photos/the new flat/how it works]|c
teach|teaches|taught|taught|teaching|[English/maths/yoga] [at a school/online]|chdk
drive|drives|drove|driven|driving|[to work/to Geneva/{P} parents to the airport]|chd
walk|walks|walked|walked|walking|[the dog/to work/home]|chd
run|runs|ran|run|running|[a marathon/in the park/{P} own business]|chd
swim|swims|swam|swum|swimming|[in the lake/at the sports centre]|chd
watch|watches|watched|watched|watching|[the match/{this} series/a film]|cd
listen|listens|listened|listened|listening|to [the radio/{this} podcast/music]|chd
join|joins|joined|joined|joining|[a gym/the choir/the team]|c
sign|signs|signed|signed|signing|[the contract/the form/the lease]|c
print|prints|printed|printed|printing|[the tickets/the report/the boarding passes]|c
check|checks|checked|checked|checking|[the emails/the figures/the train times]|ch
answer|answers|answered|answered|answering|[the phone/{P} emails/the question]|ch
prepare|prepares|prepared|prepared|preparing|[the presentation/dinner/for the exam]|cd
practise|practises|practised|practised|practising|[the piano/{P} German/the speech]|chd
improve|improves|improved|improved|improving|[{P} English/the website/{P} CV]|cd
decorate|decorates|decorated|decorated|decorating|[the living room/the flat/the Christmas tree]|cd
pack|packs|packed|packed|packing|[{P} suitcase/the boxes]|c
find|finds|found|found|finding|[{P} keys/a new flat/a cheap flight]|m
miss|misses|missed|missed|missing|[the bus/the train/the deadline]|b
win|wins|won|won|winning|[the match/the competition/a prize]|ck
arrive|arrives|arrived|arrived|arriving|[late/at the airport/in Zurich]|c
return|returns|returned|returned|returning|[{this} jacket/the books to the library]|c
believe|believes|believed|believed|believing|[the story/in ghosts]|xs
remember|remembers|remembered|remembered|remembering|[{P} PIN/the address/the way]|xs
like|likes|liked|liked|liking|[{this} city/the new boss/the food {here}]|xs
prefer|prefers|preferred|preferred|preferring|[tea/the old version/working from home]|xs
own|owns|owned|owned|owning|[a flat in Barcelona/two cars/a small café]|xs
have|has|had|had|having|[lunch with {P} boss/a meeting at nine/a party]|c
go|goes|went|gone|going|[to the gym/on holiday/to the doctor]|ch
come|comes|came|come|coming|[to the party/home late/to the meeting]|ch
see|sees|saw|seen|seeing|[the doctor/{P} cousins/{this} film]|c
speak|speaks|spoke|spoken|speaking|[to the manager/to {P} landlord]|c
give|gives|gave|given|giving|{YOU} [the keys/a lift/a hand]|c
reply|replies|replied|replied|replying|to [the email/{P} boss/the advert]|c
complain|complains|complained|complained|complaining|about [the noise/the food/the service]|bchd
argue|argues|argued|argued|arguing|with [{P} brother/the neighbours/the referee]|bchd
worry|worries|worried|worried|worrying|about [the exam/money/{P} job]|bchd
recommend|recommends|recommended|recommended|recommending|[{this} restaurant/the book/a good dentist]|c
hire|hires|hired|hired|hiring|[a car/a new assistant/a lawyer]|c
fly|flies|flew|flown|flying|[to Berlin/home/to Lisbon]|ch
celebrate|celebrates|celebrated|celebrated|celebrating|[{P} birthday/the anniversary/the new job]|c
open|opens|opened|opened|opening|[a bank account/a restaurant/the windows]|c
download|downloads|downloaded|downloaded|downloading|[the app/the files/{this} document]|c
translate|translates|translated|translated|translating|[the contract/the menu/{this} letter]|cd
choose|chooses|chose|chosen|choosing|[a new car/the wine/a university]|c
eat|eats|ate|eaten|eating|[meat/at home/too much sugar]|chd
drink|drinks|drank|drunk|drinking|[coffee/a lot of water]|ch
explain|explains|explained|explained|explaining|[the problem/the rules/everything] to {YOU}|c
apologise|apologises|apologised|apologised|apologising|[to {P} sister/for the delay/to the customer]|c`;

/** Personas para "my / our / your …": [nombre, m | f | p (plural) | ? (cualquiera)] */
export const NPX: [string, 'm' | 'f' | 'p' | '?'][] = [['brother','m'],['sister','f'],['boss','?'],['flatmate','?'],['cousin','?'],['mum','f'],['dad','m'],['neighbour','?'],['best friend','?'],['girlfriend','f'],['boyfriend','m'],['teacher','?'],['parents','p'],['kids','p'],['friends','p'],['colleagues','p'],['grandparents','p'],['flatmates','p'],['manager','?'],['landlord','m'],['landlady','f']];

/** [en estilo directo, equivalentes en estilo indirecto]; sin equivalentes, no cambia */
export type RsTime = [string, string[]?];
export type TimeClass = 'now' | 'habit' | 'perf' | 'dur' | 'past' | 'pastc' | 'fut';

export const TM: Record<TimeClass, RsTime[]> = {
 now:[['now',['then','at that moment','at that time','at the time']],['at the moment',['at that moment','at that time','at the time','then']],['today',['that day']],['this week',['that week']]],
 habit:[['every day'],['on Fridays'],['twice a week'],['every weekend'],['every morning'],['once a month']],
 perf:[['today',['that day']],['this week',['that week']],['this month',['that month']],['this year',['that year']]],
 dur:[['recently'],['lately'],['for a while']],
 past:[['three weeks ago',['three weeks before','three weeks earlier','three weeks previously']],['last year',['the year before','the previous year']],['this morning',['that morning']],['yesterday',['the day before','the previous day']],['last week',['the week before','the previous week']],['last night',['the night before','the previous night']],['two days ago',['two days before','two days earlier','two days previously']],['last month',['the month before','the previous month']]],
 pastc:[['when you called',['when I called','when I had called']],["at eight o'clock"]],
 fut:[['next year',['the following year','the year after','the next year']],['the day after tomorrow',['two days later','in two days\' time']],['tomorrow',['the next day','the following day','the day after','a day later']],['next week',['the following week','the week after','the next week']],['tonight',['that night','that evening']],['this weekend',['that weekend']],['next month',['the following month','the month after','the next month']],['later']]};

/* ---------- combinaciones sin sentido (docs/dudas-contenido.md) ---------- */

export interface RsSkip {
  /** Tiempos y modales que no salen */
  t?: string[];
  /** Expresiones de tiempo (en estilo directo) que no salen */
  tm?: string[];
  /** Preguntas que no salen: "when", "how often" o con su tiempo, "when will" */
  q?: string[];
  /** Órdenes: ninguna, solo negativas, sin negativas o solo el imperativo */
  cmd?: 'no' | 'neg' | 'pos' | 'imp';
  /** Sujetos que no salen (por cómo terminan) */
  s?: string[];
}

const SHORT_PAST = ['this morning', 'yesterday', 'last night', 'two days ago'];
const SHORT_FUT = ['the day after tomorrow', 'tomorrow', 'tonight', 'this weekend'];
const SHORT = [...SHORT_PAST, ...SHORT_FUT];
/** Un día o unas semanas: poco para escribir un libro o aprender a conducir */
const WEEKS = ['today', 'this week', 'last week', 'next week', 'three weeks ago'];
const LONG = ['next year', 'next month', 'last year', 'last month', 'this year', 'this month'];
const NIGHT = ['tonight', 'last night', 'this morning'];
const HABITS = TM.habit.map((t) => t[0]);
const ANY_TIME = Object.values(TM).flatMap((list) => list.map((t) => t[0]));
const EIGHT = "at eight o'clock";
/** Tiempos que suponen que algo se hace a propósito */
const PLANNED = ['can', 'must', 'goingto', 'haveto', 'should'];
/** Sujetos en plural que no comparten hermano, cumpleaños o CV */
const PLURAL = ['parents', 'kids', 'friends', 'colleagues', 'grandparents', 'flatmates'];

/** [verbo y complemento ya elegido, con sus huecos sin rellenar; lo que se quita] */
const RULES: [string[], RsSkip][] = [
  // El complemento ya lleva el cuándo.
  [['start a new job on Monday'], { t: ['pp'], tm: ANY_TIME, q: ['when'] }],
  [['start a new job next month'], { t: ['pp', 'past'], tm: ANY_TIME, q: ['when'] }],
  [['have a meeting at nine'], { tm: ['now', 'at the moment', 'this week', 'this month', 'this year', 'tonight', 'later', 'next year', 'next month', 'next week', 'this weekend', 'last night', 'last week', 'last year', 'last month'] }],

  // Cosas que llevan más que un rato.
  [['write a book about AI', 'write a book about the war', 'write a book about {P} grandparents'], { tm: [...SHORT, ...WEEKS] }],
  [['learn to drive'], { tm: [...SHORT, ...WEEKS] }],
  [['save money for a new car'], { tm: [...SHORT, EIGHT] }],
  [['run {P} own business'], { tm: [...HABITS, ...SHORT, EIGHT], q: ['how often'] }],
  [['own a flat in Barcelona', 'own two cars', 'own a small café'], { tm: [...SHORT, ...WEEKS, 'last month', 'next month', 'later'] }],
  [['move to Zurich', 'move to Berlin', 'move to a smaller flat', 'move to the countryside', 'open a restaurant', 'change jobs'], { tm: NIGHT }],

  // Cosas que no se hacen por costumbre.
  [['run a marathon'], { t: ['ps', 'ppc'], tm: ['tonight', 'last night'] }],
  [['go on holiday', 'come to the party', 'answer the question'], { t: ['ps'] }],
  [['pay the rent'], { tm: HABITS.filter((t) => t !== 'once a month') }],
  [['go to the doctor'], { tm: ['every day', 'every weekend', 'every morning'] }],
  [['fly to Berlin', 'fly home', 'fly to Lisbon', 'argue with the referee'], { tm: ['every day', 'every morning'] }],
  [['study law', 'study medicine'], { tm: ['once a month'] }],

  // Momentos que no pegan.
  [['cook dinner for everyone'], { tm: ['every morning', 'this morning'] }],
  [['cook paella'], { tm: ['every morning', 'this morning'] }],
  [['prepare dinner'], { tm: ['this morning'] }],
  [['pay for dinner'], { tm: ['every morning'] }],
  [
    [
      'cook dinner for everyone', 'cook lunch', 'prepare dinner', 'pay for dinner', 'order a pizza', 'order a taxi',
      'answer the phone', 'answer the question', 'answer {P} emails', 'check the emails', 'check the train times',
      'reply to the email', 'walk home', 'walk the dog', 'wait for the bus', 'miss the bus', 'miss the train',
      'look for {P} glasses', 'find {P} keys', 'open the windows', 'listen to music', 'watch a film', 'drink coffee',
      'apologise for the delay', 'apologise to {P} sister',
    ],
    { tm: LONG },
  ],
  [['answer the phone'], { tm: ['next week'] }],
  [['wait for the bus'], { tm: ['this week'] }],
  [['pass the driving test'], { tm: ['tonight', 'last night'] }],
  [['get a promotion'], { tm: ['tonight', 'this weekend', 'last night'] }],
  [['win a prize'], { t: ['pc'] }],

  // Cosas que no se planean, no se ordenan o no se piden así.
  [['feel ill'], { t: ['will'] }],
  [['live {here}'], { cmd: 'no' }],
  [['lose {P} keys', 'forget {P} password', 'break {P} phone'], { t: ['will'] }],
  [['arrive late', 'spend too much money', 'eat too much sugar'], { t: PLANNED, cmd: 'neg', q: ['when will'] }],
  [['come home late'], { cmd: 'neg' }],
  [['drink a lot of water'], { cmd: 'imp', q: ['when will'] }],
  [['borrow some money', 'improve {P} English', 'improve the website', 'improve {P} CV', 'recommend a good dentist'], { cmd: 'pos' }],
  [
    ['fail the exam', 'miss the bus', 'miss the train', 'miss the deadline', 'complain about the noise', 'complain about the food', 'complain about the service', 'argue with {P} brother', 'argue with the neighbours', 'argue with the referee', 'worry about the exam', 'worry about money', 'worry about {P} job', 'fly to Berlin', 'fly home', 'fly to Lisbon'],
    { q: ['when will'] },
  ],
  [['enjoy {P} new job'], { t: ['can', 'must', 'goingto', 'haveto'], tm: ['tonight', EIGHT, 'this morning', 'last night'], q: ['when'], cmd: 'no' }],

  // Gustos y creencias: sin momento concreto.
  [['hate {this} weather', 'like {this} city', 'like the food {here}', 'like the new boss', 'prefer tea', 'prefer the old version', 'prefer working from home'], { tm: ANY_TIME, q: ['when'] }],
  [['prefer tea', 'prefer the old version', 'prefer working from home'], { t: ['will'] }],
  [['believe in ghosts'], { t: ['will'], tm: ANY_TIME, q: ['when'] }],

  // Sujetos que chocan con el complemento.
  [['visit {P} grandparents', 'write a book about {P} grandparents'], { s: ['grandparents'] }],
  [['like the new boss'], { s: ['boss', 'manager'] }],
  [['speak to the manager'], { s: ['manager'] }],
  [['speak to {P} landlord'], { s: ['landlord', 'landlady'] }],
  [['borrow {P} brother\'s car', 'argue with {P} brother'], { s: [...PLURAL, 'brother'] }],
  [['apologise to {P} sister'], { s: [...PLURAL, 'sister'] }],
  [['meet {P} friends in town'], { s: ['friends'] }],
  [['celebrate {P} birthday', 'improve {P} CV'], { s: [...PLURAL, 'we'] }],
];

/** Por verbo y complemento. Las listas de varias reglas se suman. */
export const SKIP: Record<string, RsSkip> = {};
for (const [keys, rule] of RULES) {
  for (const key of keys) {
    const skip = (SKIP[key] ??= {});
    for (const list of ['t', 'tm', 'q', 's'] as const) {
      if (rule[list]) skip[list] = [...new Set([...(skip[list] ?? []), ...rule[list]])];
    }
    if (rule.cmd) skip.cmd = rule.cmd;
  }
}
