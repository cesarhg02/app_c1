/* Collocation sentence generator shared by Make / get / do and Give / make.
   Data line: verbs ¦ label ¦ tags ¦ subjects ¦ items separated by " ; "
   item = a complement that follows the verb (the engine builds the sentence around it)
        or "=" + a whole sentence template with the gap {V0}…{V4}/{Vs}
   "@tags:subjects " at the start of an item overrides the line's tags / subjects for that item
   tags: h habit (present simple) · c in progress · o one event (past, perfect, future, questions)
         i something you choose to do (plans, advice, decisions) · r a task (could you…, don't forget, I hate…)
         u something that goes wrong (keeps…, always…, try not to) · e "have you ever…?" · n no time phrase
   subjects: h people (default) · w adults · o organisations · ow both · or a list "plastic:n,smoking:n,these chemicals:p" */
(function(){
const L=window.__lex,{rnd,wpick,render,subject,PRON,chance}=L;
const TIMEW=/\b(yesterday|tomorrow|tonight|today|last (week|night|month|year|quarter)|next (week|month|year|Monday)|ago|this (week|morning|year|month|weekend|term)|on (Monday|Friday|Saturday|Sunday)|every (day|week|morning|evening)|later|soon|at weekends|at the weekend)\b/;
const EV='[the phone rang|the lights went out|the fire alarm went off|{N} called|the boss walked in|it started to rain]';
const SH=[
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
 ['i','{S} [decided|managed|tried|promised|finally managed|was hoping] to {V0} {C} {T?:past}',2],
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
].map(([t,f,w,o])=>({t,f,w,...(o||{})}));
function parse(RAW){return RAW.trim().split('\n').filter(l=>l.trim()&&!/^\s*#/.test(l)).map(l=>{
 const [v,lab,tags,subj,body]=l.split('¦').map(x=>x.trim());
 const items=body.split(' ; ').map(x=>{x=x.trim();let it={tags:null,subj:null};
  const m=x.match(/^@([a-zA-Z]*)(?::(\S+))?\s+/);if(m){it.tags=m[1]||null;it.subj=m[2]?m[2].replace(/_/g,' '):null;x=x.slice(m[0].length)}
  if(x[0]==='='){it.kind='f';it.text=x.slice(1).trim()}else{it.kind='c';it.text=x}return it});
 return{v:v.split('/'),lab,tags,subj,items}})}
function make(RAW,VF){
 const TPL=parse(RAW);
 function one(verbs){
  const pool=TPL.filter(t=>t.v.some(v=>verbs[v]));const t=rnd(pool);
  const fr=t.items.filter(i=>i.kind==='f'),cs=t.items.filter(i=>i.kind==='c');
  const it=fr.length&&(!cs.length||chance(.3+.4*fr.length/(fr.length+cs.length)))?rnd(fr):rnd(cs);
  const spec=it.subj||t.subj||'h';let S,tpl;
  if(it.kind==='f'){S=subject(spec);tpl=it.text}
  else{const tags=it.tags||t.tags,human=!/^o$/.test(spec)&&!spec.includes(':');
   const nonhum=spec.includes(':')||spec==='o';const ok=SH.filter(s=>!(s.f.startsWith('How often')&&/easily|quickly|wherever/.test(it.text))&&(tags.includes(s.t)||(s.t==='o'&&!s.fut&&tags.includes('P')))&&(!s.fix||human)&&!(s.hum&&nonhum&&!spec.includes('?')));
   const sh=wpick(ok);
   if(sh.fix)S={...PRON[sh.fix]};else{for(let k=0;k<20;k++){S=subject(spec);if(!sh.notP||!sh.notP.includes(S.p))break}}
   const ctext=L.alt(it.text);
   tpl=sh.f;if(/n/.test(tags)||TIMEW.test(ctext))tpl=tpl.replace(/\{T\??:\w+\}/g,'');
   if(/\b(again|twice|over and over)\b/.test(ctext))tpl=tpl.replace('[again|this time]','this time').replace(' [again|once again]','');
   tpl=tpl.replace('{C}',sh.neg?ctext.replace(/\b(some|a few)\b/g,'any'):ctext)}
  const r=render(tpl,{S});if(r.fi==null)return null;
  const forms=[...new Set(t.v.flatMap(v=>v==='get'&&r.fi===3?[VF[v][3],'gotten']:[VF[v][r.fi]]))];
  return{t,sent:r.s,fi:r.fi,forms,model:VF[t.v[0]][r.fi],lab:t.lab,verbs:t.v}}
 function gen(n,verbs){const seen=new Set(),labs={},out=[];let g=0;
  while(out.length<n&&g++<n*80){const x=one(verbs);if(!x||seen.has(x.sent))continue;
   if((labs[x.lab]||0)>=(g<n*40?1:3))continue;seen.add(x.sent);labs[x.lab]=(labs[x.lab]||0)+1;out.push(x)}return out}
 return{TPL,gen,one}}
window.__col={make,SH,parse};
})();
