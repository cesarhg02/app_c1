/* Shared sentence engine: people, agreement, templates.
   Template language
   [a|b|c]        pick one (can nest, empty option allowed: [just|])
   {S}            subject as written (I, Tom, my sister, the company)
   {So}           subject in object position (me, Tom, him…)
   {s} {O} {P} {R} subject pronoun · object pronoun · possessive · reflexive of the subject
   {S~be} {S~have} {S~will} {S~isn't} {S~would}  subject + auxiliary (contracted at random for pronouns)
   {s~have} {s~be} {s~will} {s~had}             subject pronoun + auxiliary, always contracted
   {~verb}        present simple agreeing with the subject (want → wants), also {~be} {~was} {~don't} {~isn't} {~hasn't} {~wasn't}
   {X} {Xp} {Xs} {Xo}  another person (object form, possessive, subject pronoun, object pronoun)
   {N} {Np} {Ns} {No}  a first name different from the subject
   {V0}…{V4} {Vs}  the gap: base, 3rd person, past, past participle, -ing; Vs agrees with the subject
   {T:past} {T?:past}  time phrase of that class (with ? it may be left out) */
(function(){
const rnd=a=>a[Math.random()*a.length|0],chance=p=>Math.random()<p,cap=s=>s.replace(/^(["“‘']?)(\w)/,(m,q,c)=>q+c.toUpperCase());
function wpick(a){const t=a.reduce((s,x)=>s+(x.w==null?1:x.w),0);let r=Math.random()*t;for(const x of a){r-=x.w==null?1:x.w;if(r<0)return x}return a[a.length-1]}
const NM='Tom Marco David Jonas James Daniel Lucas Ben Leo Oliver Hugo Omar Max Pablo Felix Ethan Luca Noah Kenji Tariq Adam Sergio Matteo Liam Jack Samuel Rafael Nico Arjun Peter Mark Ryan Javier Stefan Thomas Carlos Martin Alex George Harry Ivan'.split(' ');
const NF='Anna Lucía Sarah Elena Priya Olivia Sophie Emma Mia Chloe Hannah Grace Isabel Nadia Zoe Laura Clara Rosa Amira Julia Fatima Yuki Alice Marta Carmen Lena Inés Kate Rachel Lisa Eva Paula Nora Helen Aisha Sofia Irene Beatriz Charlotte Maya'.split(' ');
const P3={m:['he','him','his','himself'],f:['she','her','her','herself'],p:['they','them','their','themselves'],n:['it','it','its','itself']};
const mk=(d,g,kind,x)=>{const [so,op,pos,refl]=P3[g];return Object.assign({d,so,op,pos,refl,p:g==='p'?'3p':'3s',g,kind},x||{})};
const PRON={I:{d:'I',so:'I',op:'me',pos:'my',refl:'myself',p:'1s',kind:'pro'},you:{d:'you',so:'you',op:'you',pos:'your',refl:'yourself',p:'2',kind:'pro'},
 he:{d:'he',so:'he',op:'him',pos:'his',refl:'himself',p:'3s',g:'m',kind:'pro'},she:{d:'she',so:'she',op:'her',pos:'her',refl:'herself',p:'3s',g:'f',kind:'pro'},
 we:{d:'we',so:'we',op:'us',pos:'our',refl:'ourselves',p:'1p',kind:'pro'},they:{d:'they',so:'they',op:'them',pos:'their',refl:'themselves',p:'3p',g:'p',kind:'pro'}};
/* noun phrases: text, gender (m f p, or ? = random), k = child, i = informal (family) */
const NP=`my brother:m:i|my sister:f:i|my mum:f:i|my dad:m:i|my uncle:m:i|my aunt:f:i|my grandmother:f:i|my grandfather:m:i|my boyfriend:m:i|my girlfriend:f:i|my husband:m:i|my wife:f:i|my cousin:?:i|my flatmate:?|my best friend:?|my boss:?|our manager:?|the new manager:?|a colleague of mine:?|my neighbour:?|our teacher:?|my partner:?|my brother-in-law:m|my sister-in-law:f|my nephew:m:k|my niece:f:k|my son:m:k|my daughter:f:k|my parents:p:i|my grandparents:p:i|our neighbours:p|my colleagues:p|my friends:p|my cousins:p:i|the kids:p:k|the children:p:k|the twins:p:k|my classmates:p|our new colleagues:p|the Smiths:p|my in-laws:p`.split('|').map(l=>{const [d,g,f]=l.split(':');return{d,g,k:/k/.test(f||''),i:/i/.test(f||'')}});
function person(o){o=o||{};
 for(let n=0;n<40;n++){const r=Math.random();let P;
  if(r<.34){P=PRON[rnd(o.noYou?['I','he','she','we','they']:['I','I','you','he','she','we','they'])]}
  else if(r<.66){const g=chance(.5)?'m':'f';P=mk(rnd(g==='m'?NM:NF),g,'name')}
  else if(r<.93){const n=rnd(NP);if(o.adult&&n.k)continue;P=mk(n.d,n.g==='?'?(chance(.5)?'m':'f'):n.g,'np')}
  else{const c=rnd([['my sister and I','1p'],['my brother and I','1p'],['my friends and I','1p'],['my partner and I','1p'],[`${rnd(NM)} and I`,'1p'],[`${rnd(NF)} and ${rnd(NM)}`,'3p'],[`${rnd(NF)} and her husband`,'3p'],[`${rnd(NM)} and his sister`,'3p']]);
   P=c[1]==='1p'?{...PRON.we,d:c[0],obj:c[0].replace(/ and I$/,' and me'),kind:'np'}:mk(c[0],'p','np')}
  if(o.not&&o.not.includes(P.p))continue;if(o.only&&!o.only.includes(P.kind))continue;return {...P}}
 return {...PRON.I}}
const ORG=`the company:n|our company:n|the bank:n|the airline:n|the hotel:n|the shop:n|the council:n|the government:n|the university:n|the school:n|the restaurant:n|the supermarket:n|the club:n|the firm:n|the museum:n|the hospital:n|the gym:n|the two companies:p|the big banks:p|most airlines:p`.split('|').map(l=>{const [d,g]=l.split(':');return mk(d,g,'org')});
const org=()=>({...rnd(ORG)});
/* explicit list: "plastic:n,smoking:n,these chemicals:p" or a pool name: h human, w adult, o organisation, ow both */
function subject(spec,o){o=o||{};spec=spec||'h';
 if(spec.includes(':')||spec.includes(',')){const it=rnd(spec.split(','));const [d,g]=it.split(':');const gg=g==='?'?(chance(.5)?'m':'f'):(g||'n');return mk(d,gg,'fix')}
 if(spec==='o')return org();
 if(spec==='ow')return chance(.5)?org():person({...o,adult:true});
 return person({...o,adult:spec==='w'||o.adult})}
const sameRef=(a,b)=>a.d===b.d||(a.p==='1s'&&b.p==='1s')||(a.p==='2'&&b.p==='2')||(a.p==='1p'&&b.p==='1p')||(a.kind==='pro'&&b.kind==='pro'&&a.p===b.p&&a.g===b.g);
function other(S){for(let i=0;i<40;i++){const X=person();if(!sameRef(S,X)&&!(S.p==='1p'&&X.p==='1s')&&!(S.p==='1s'&&X.p==='1p'))return X}return {...PRON.they}}
function name(not){for(let i=0;i<20;i++){const g=chance(.5)?'m':'f',n=rnd(g==='m'?NM:NF);if(!not.includes(n))return mk(n,g,'name')}return mk('Alex','m','name')}
/* agreement */
const s3=v=>({have:'has',be:'is',do:'does',go:'goes'})[v]||(/(s|sh|ch|x|z|o)$/.test(v)?v+'es':/[^aeiou]y$/.test(v)?v.slice(0,-1)+'ies':v+'s');
function agree(v,p){if(v.includes(' ')){const i=v.indexOf(' ');return agree(v.slice(0,i),p)+v.slice(i)}if(/^(can't|can|will|would|must|should|might|could|won't|used)$/.test(v))return v;const sg=p==='3s',one=p==='1s';
 switch(v){case 'be':return one?'am':sg?'is':'are';case 'was':return one||sg?'was':'were';case "don't":return sg?"doesn't":"don't";
  case "isn't":return one?'am not':sg?"isn't":"aren't";case "wasn't":return one||sg?"wasn't":"weren't";case "hasn't":return sg?"hasn't":"haven't"}
 return sg?s3(v):v}
const CON={am:"'m",are:"'re",is:"'s",have:"'ve",has:"'s",will:"'ll",would:"'d",had:"'d"};
const subjAux=(S,aux,always)=>{const a=aux==='will'||aux==='would'||aux==='had'?aux:agree(aux,S.p);if(S.kind==='pro'&&(always||chance(.55)))return S.so+CON[a];return S.d+' '+a};
const T={habit:['every day','every week','on Saturdays','at the weekend','twice a week','every morning','once a month','on Sundays'],
 now:['at the moment','right now','this week','these days','today'],
 past:['yesterday','last week','last night','two days ago','last month','on Monday','this morning','a few days ago','last year','on Friday'],
 fut:['tomorrow','next week','soon','on Friday','next month','tonight','this weekend','later'],
 recent:['yesterday','last night','this morning','on Monday','again']};
const fixArt=s=>s.replace(/\b([Aa]) (?=(?:[aiAI]|[eE](?!u)|[oO](?!ne)|u(?!ni|se|su|ro|k)|hour|honest))/g,'$1n ').replace(/\b([Aa])n (?=(?:[bcdfgjklmnpqrstvwxyz]|h(?!our|onest)|uni|use|usu|euro|one\b))/g,'$1 ');
function alt(s){let p;do{p=s;s=s.replace(/\[([^\[\]]*)\]/,(m,a)=>rnd(a.split('|')))}while(s!==p);return s}
function render(tpl,ctx){
 const S=ctx.S;let fi=null;
 const getX=()=>ctx.X||(ctx.X=other(S)),getN=()=>ctx.N||(ctx.N=name([S.d,ctx.X&&ctx.X.d].filter(Boolean)));
 let t=alt(tpl).replace(/\{([^{}]+)\}/g,(m,k)=>{
  if(/^V[0-4s]$/.test(k)){fi=k==='Vs'?(S.p==='3s'?1:0):+k[1];return '\u0001'}
  if(k[0]==='~')return agree(k.slice(1),S.p);
  if(k.startsWith('S~')){const a=k.slice(2);if(a==="isn't")return S.kind==='pro'&&S.p==='1s'?"I'm not":S.kind==='pro'&&chance(.5)?subjAux(S,'be',true)+' not':S.d+' '+agree("isn't",S.p);return subjAux(S,a)}
  if(k.startsWith('s~'))return subjAux({...S,d:S.so,kind:'pro'},k.slice(2),true);
  if(k.startsWith('T:')||k.startsWith('T?:')){const c=k.split(':')[1];return k[1]==='?'&&chance(.45)?'':rnd(T[c])}
  switch(k){case 'S':return S.d;case 'So':return S.kind==='pro'?S.op:(S.obj||S.d);case 's':return S.so;case 'O':return S.op;case 'P':return S.pos;case 'R':return S.refl;
   case 'X':{const X=getX();return X.kind==='pro'?X.op:(X.obj||X.d)}case 'Xp':return getX().pos;case 'Xs':return getX().so;case 'Xo':return getX().op;
   case 'N':return getN().d;case 'Np':return getN().pos;case 'Ns':return getN().so;case 'No':return getN().op}
  return m});
 t=t.replace(/\s+/g,' ').replace(/ ([,.?!;:])/g,'$1').replace(/ ”/g,'”').trim();
 t=fixArt(cap(t));
 if(!/[.?!”"]$/.test(t))t+='.';
 return{s:t.replace('\u0001','{V}'),fi}}
window.__lex={rnd,chance,cap,wpick,alt,render,person,subject,org,other,name,agree,PRON,NM,NF,NP,ORG,T,mk,fixArt};
})();
