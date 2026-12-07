// Formas de frase de referencia/col.js (SH), con una corrección ({~was} hoping): [tag, plantilla, peso, opciones].

export interface ShapeOptions {
  neg?: number;
  hum?: number;
  fut?: number;
  fix?: 'you';
  notP?: string[];
}

const EV = '[the phone rang|the lights went out|the fire alarm went off|{N} called|the boss walked in|it started to rain]';

export const SHAPES: [string, string, number?, ShapeOptions?][] = [
 ['h','{S} [usually|always|often|sometimes|rarely|never|hardly ever] {Vs} {C}',4],
 ['H','{S} {Vs} {C} {T:habit}',2],
 ['h',"{S} {~don't} {V0} {C} very often",1,{neg:1}],
 ['h','How often {~do} {S} {V0} {C}?',1,{notP:['1s'],hum:1}],
 ['h','{S} used to {V0} {C}[ when {s} {~was} younger|]',1,{hum:1}],
 ['c','{S~be} {V4} {C} {T?:now}',3],
 ['c',"{S~isn't} {V4} {C} {T?:now}",1,{neg:1}],
 ['c','{S} {~was} {V4} {C} when '+EV,1],
 ['o','{S} {V2} {C} {T?:past}',5],
 ['o',"{S} didn't {V0} {C} {T?:past}",1,{neg:1}],
 ['o','Did {S} {V0} {C} {T?:past}?',1,{notP:['1s'],neg:1}],
 ['o','When did {S} {V0} {C}?',1,{notP:['1s','1p'],hum:1}],
 ['o','{S~have} [just|already|recently|finally|] {V3} {C}',4],
 ['y',"{S} {~hasn't} {V3} {C} yet",1,{neg:1}],
 ['y','{~have} {S} {V3} {C} yet?',1,{notP:['1s'],hum:1,neg:1}],
 ['o','{S~will} {V0} {C} {T?:fut}',2,{fut:1}],
 ['o',"{S} won't {V0} {C} {T?:fut}",1,{neg:1,fut:1}],
 ['o','{S~be} going to {V0} {C} {T?:fut}',2,{fut:1}],
 ["o","I'm [sure|pretty sure] {S~will} {V0} {C} {T?:fut}",1,{notP:['1s']}],
 ['o','{S} had already {V3} {C} by the time [{N} arrived|the meeting started|the others got there]',1],
 ['o','[Apparently,|According to {N},|I heard that] {S} {V2} {C} {T?:past}',1,{notP:['1s','1p','2']}],
 ['i','{S~be} [planning|hoping] to {V0} {C} {T?:fut}',2],
 ['i','{S~be} trying to {V0} {C}',1],
 ['i','{S} [{~want}|{~need}|{~have} decided|would like] to {V0} {C}',2],
 ['i','{S} [decided|managed|tried|promised|finally managed|{~was} hoping] to {V0} {C} {T?:past}',2],
 ['i','{S} [should|ought to|will have to|might|could|must] {V0} {C}',2],
 ['i',"Why don't you {V0} {C}?",1,{fix:'you'}],
 ['i','It\'s [about|high] time {S} {V2} {C}',1,{notP:['1s']}],
 ['i','{S~be} thinking [of|about] {V4} {C}',1],
 ['i','{S} {~was} about to {V0} {C} when '+EV,1],
 ['r','Could you {V0} {C}, please?',1,{fix:'you'}],
 ['r',"[Remember|Don't forget] to {V0} {C} {T?:fut}.",1,{fix:'you'}],
 ['r','{S} [forgot|offered|refused|agreed|remembered] to {V0} {C} {T?:recent}',2],
 ['r',"{S} [{~hate}|{~don't mind}|{~love}|{~can't stand}] {V4} {C}",1],
 ['r','{S~would} rather not {V0} {C} {T?:fut}',1,{neg:1}],
 ['u','{S} {~keep} {V4} {C}',2],
 ['u','{S~be} always {V4} {C}',2],
 ['u','Try not to {V0} {C} [again|this time].',1,{fix:'you',neg:1}],
 ["u","I hope {S} {~don't} {V0} {C} [again|this time]",1,{neg:1}],
 ['u',"It's the [second|third] time {S~have} {V3} {C} [this week|this month|today]",1],
 ['u','{S} {V2} {C} [again|once again]',1],
 ['e','Have you ever {V3} {C}?',2,{fix:'you',neg:1}],
 ['e','{S~have} never {V3} {C}',,{neg:1}],
];
