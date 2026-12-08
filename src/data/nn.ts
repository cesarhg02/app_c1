// Contenido de No / none / not, copiado de referencia/nn.js con las correcciones aprobadas por
// César (ver docs/dudas-contenido.md y engine/referencia.testutil.ts).

export type NnWord = 'no' | 'none' | 'not';
export type RuleId = 'nn' | 'nc' | 'nv' | 'na' | 'nq' | 'no';

export interface NnRule {
  /** Título; es también la etiqueta que se guarda en el historial */
  t: string;
  /** Color */
  c: string;
  d: string;
  ex: string;
}

export const W3: readonly NnWord[] = ['no', 'none', 'not'];

export const RULES: Record<RuleId, NnRule> = {
 nn:{t:'no + noun',c:'var(--n)',d:'No goes straight before a noun, with or without an adjective. It replaces a / any, so you never say “not idea” or “not great aptitude”.',ex:'no idea · no great aptitude · He’s no expert · no two people'},
 nc:{t:'no + comparative',c:'var(--a)',d:'No goes before comparatives and in a few fixed forms with them.',ex:'no longer · no sooner … than · no bigger than'},
 nv:{t:'not + verb',c:'var(--v)',d:'Not makes verbs negative, including infinitives and -ing forms, and it stands in for a whole clause in short answers.',ex:'tend not to · decided not to · not knowing · I hope not · whether or not'},
 na:{t:'not + adjective / adverb',c:'var(--rs)',d:'Not goes before adjectives, adverbs and phrases like as … as or at all.',ex:'not easy · not as difficult as · not at all · not very'},
 nq:{t:'not + a / quantifier',c:'var(--pv)',d:'Not goes before a / an and before quantifiers. It also starts some inversions.',ex:'not an expert · not a single · not many · not much · not all · not enough · not only · not until'},
 no:{t:'none',c:'var(--cl)',d:'None means “not any” or “not one”. It stands alone as a pronoun, or goes with of + the / my / them… before a plural OR an uncountable noun. It never goes straight before a noun.',ex:'none of my friends · none of the information · there was none left · “None.”'}};

/** Palabra errónea de "Spot the mistake" cuando la línea no indica otra. */
export const DEFW: Record<NnWord, NnWord> = { no: 'not', not: 'no', none: 'no' };

/** Otras palabras que también son correctas en una frase concreta. */
export const ALSO: Record<string, readonly NnWord[]> = {
  '"Any questions?" "__, thanks."': ['no'],
};

/* respuesta ¦ regla ¦ frase (__ = hueco) ¦ palabra errónea para "Spot the mistake" ¦
   x = fuera de "Spot the mistake" (el cambio seguiría siendo correcto) ¦ sg = sujeto singular */
export const NN_RAW = `
no¦nn¦There's __ point in [arguing with|trying to persuade|talking to] {So} once {s~have} made up {P} mind.¦¦¦sg
no¦nn¦{S} {~have} __ great aptitude for [fixing things|languages|maths|public speaking|remembering names].¦none
no¦nn¦{S} showed __ sign of being [nervous|tired|worried|upset] [before the interview|during the exam|at the meeting].
no¦nn¦{S} had __ choice but to [cancel the trip|call the police|start again|sell the car|accept the offer].
no¦nn¦__ [student|candidate] is allowed to leave before [the bell rings|the end of the exam].
no¦nn¦__ visitor is allowed to [take photos inside|touch the paintings|bring food into the museum].
no¦nn¦{S~be} __ expert, but {s} {~know} a lot about [wine|cars|football|computers|gardening].¦¦¦sg
no¦nn¦There was __ mention of [the price|the deadline|any extra costs|parking] in [the advert|the contract|the email].
no¦nn¦I've got __ idea [what you're talking about|where {N} is|why {N} left so early|how to fix this|what time it starts].
no¦nn¦It makes __ difference to [me|us|{N}] whether we [go today or tomorrow|take the bus or the train|eat in or out].
no¦nn¦__ two [people|students|language learners] [see the world|learn|think] in exactly the same way.
no¦nn¦In __ way does this [affect your contract|change our plans|mean you've failed].
no¦nn¦Under __ circumstances should you [open this door|share your password|leave the children alone|sign the contract today].
no¦nn¦There's __ need to [book in advance|bring anything|apologise|wait for me|dress up].
no¦nn¦The sign [outside the hospital|at the entrance|on the door] said "__ [parking|smoking|entry]".
no¦nn¦{S} {~was} __ fool: {s} knew exactly what was going on.¦¦¦sg
no¦nn¦There's __ such thing as [a free lunch|a perfect job|a stupid question|a perfect plan].
no¦nn¦{S~have} had __ time to [look at your report|reply to the email|call {N}|do the shopping] [yet|this week].
no¦nn¦__ one [answered the phone when I called|came to the meeting|replied to my message when I wrote].¦¦x
no¦nn¦__ [students|candidates] passed the [test|first round]; it was far too [hard|difficult].¦none
no¦nn¦It's __ problem, I can [do it tomorrow|pick you up|help you with that].
no¦nn¦I'm afraid there's __ easy [answer to that question|way to say this|solution].
no¦nn¦__ doubt {S~will} be late again, as usual.
no¦nn¦There's __ way {S~will} finish [by Friday|in time|before the deadline].
no¦nn¦{S} had __ intention of [staying long|paying for it|telling anyone].
no¦nn¦__ news is good news.
no¦nn¦We've had __ [complaints|problems|replies] so far.
no¦nn¦{S} {~have} __ friends in [this town|the new office|the class] yet.¦not
no¦nc¦{S} __ longer [{~work} for the company|{~live} in Madrid|{~play} in the band|{~eat} meat].
no¦nc¦__ sooner had {S} [arrived|sat down|left the house] than it started to [rain|snow].
no¦nc¦The new [flat is __ bigger than the old one, despite what the agent|office is __ bigger than the old one, despite what the agent|car is __ bigger than the old one, despite what the salesman] said.¦¦x
no¦nc¦{S} {~be} __ less talented than {P} [older sister|brother|cousin].¦¦x¦sg
no¦nc¦{S} can __ longer afford to [live in the city centre|eat out every week|run a car].
no¦nc¦__ sooner had the [film|meeting|concert] started than the [lights went out|fire alarm went off].
no¦nc¦The hotel was __ better than the one we stayed in last year.¦¦x
no¦nc¦{S~be} __ longer [interested in the project|angry with you|in charge of the team].
not¦nv¦{S~be} a great [listener|colleague|friend], but {s} {~tend} __ to [show {P} feelings|say what {s} {~think}|ask for help].¦¦¦sg
not¦nv¦{S} decided __ to [tell {X} about the accident|go to the party|take the job|buy the flat].
not¦nv¦__ knowing anyone at the [party|conference|wedding], {S} left early.
not¦nv¦Please try __ to be late [tomorrow|for the meeting|again].
not¦nv¦{N} asked me __ to [mention it to anyone|tell {Np} parents|call after ten].
not¦nv¦I'd rather __ [talk about it|go out tonight|discuss this now], if you don't mind.
not¦nv¦[You'd|We'd] better __ [forget the tickets|be late again|tell anyone].
not¦nv¦Whether you like it or __, the meeting is at [eight|nine|half past seven].¦¦x
not¦nv¦"Will it [rain|snow] tomorrow?" "I hope __."
not¦nv¦"Is {N} coming to the [dinner|party|meeting]?" "I'm afraid __."
not¦nv¦It's important __ to [panic|give up|rush] [in situations like this|when things go wrong].
not¦nv¦{N} pretended __ to [have seen me|know the answer|hear us].
not¦nv¦{S} promised __ to tell anyone about [the surprise party|the plan|what happened].
not¦nv¦{S} told {X} __ to [touch anything|worry about it|wait up].
not¦nv¦{S} {~seem} __ to [understand the question|care about the result|remember me].
not¦nv¦"Do you think {N} will come?" "Probably __."
not¦nv¦{N} warned us __ to [drink the tap water|walk home alone|park there].
not¦nv¦{S} {~be} used to __ having a car.¦no
not¦na¦The [exam|interview|journey] was __ as [difficult|long|bad] as [I had expected|everyone said].
not¦na¦It's __ easy to admit you were wrong.
not¦na¦{S} spoke firmly but __ unkindly.
not¦na¦{S~be} __ at all [surprised|worried] by the [result|news].
not¦na¦{S~be} __ particularly interested in [the offer|the job|politics|football].
not¦na¦The job is well paid but __ very [interesting|creative|flexible].
not¦na¦The [hotel|flat|restaurant] was __ cheap, but it was worth it.
not¦na¦{S} {~drive} carefully, but __ slowly.¦no
not¦na¦It was a [nice|good] idea, but __ a very practical one.
not¦nq¦{S~be} __ an expert, so don't expect too much.¦¦¦sg
not¦nq¦It's __ a problem, I can [do it tomorrow|pick you up later].
not¦nq¦__ a single person offered to help [us|me|{N}].
not¦nq¦There were __ many people at the [concert|party|meeting].
not¦nq¦__ all the candidates passed the first round.
not¦nq¦__ every student can afford to study abroad.
not¦nq¦There's __ enough room for everyone in the [car|flat|lift].
not¦nq¦__ only did {S} lose {P} job, but {P} car was stolen too.¦¦¦sg
not¦nq¦__ until {S} got home did {s} realise {s~had} lost {P} [keys|wallet|phone].
not¦nq¦__ once did {S} [say thank you|offer to help|apologise].
not¦nq¦__ many people know that [the café closes at six|the museum is free on Sundays].
not¦nq¦__ a word was said about [the accident|the money|the delay].
none¦no¦Luckily, the results included __ of my more negative characteristics.
none¦no¦__ of {P} friends could come to the [party|wedding|match].
none¦no¦{S} wanted some [cake|coffee|bread|milk], but there was __ left.
none¦no¦__ of the information they gave us was useful.
none¦no¦We invited [ten|twenty|thirty] people and __ of them replied.
none¦no¦"How many mistakes did you make?" "__, I think."¦not
none¦no¦__ of us knew the answer.
none¦no¦{S~have} had three jobs this year and {s} enjoyed __ of them.¦not¦¦sg
none¦no¦I looked for flats in the centre, but there were __ available.
none¦no¦__ of this would have happened if you had listened to me.
none¦no¦{S} {~have} __ of {P} [mother's|father's] patience.¦¦¦sg
none¦no¦Sorry, but where I was last night is __ of your business.
none¦no¦I asked for some advice, but they had __ to give me.
none¦no¦__ of the [shops|restaurants|museums] were open on Sunday.
none¦no¦{S} tried on five pairs of shoes, but __ of them fitted.¦not
none¦no¦__ of the [money|food|furniture] was left.
none¦no¦"Any questions?" "__, thanks."¦not
none¦no¦We needed [milk, but there was __ at home|petrol, but there was __ in the station|change, but there was __ in the till].`;
