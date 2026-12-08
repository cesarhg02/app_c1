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
book|books|booked|booked|booking|the flights|c
fix|fixes|fixed|fixed|fixing|{P} bike|c
bring|brings|brought|brought|bringing|the tickets|c
book|books|booked|booked|booking|[a table for four/the hotel/{this} restaurant]|c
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
