{
const {$,esc,shuffle,fmtTime,saveTest,show}=window.__c1;
/* ================= Passive voice ================= */
const rnd=a=>a[Math.random()*a.length|0];
const chance=p=>Math.random()<p;
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const jn=(...a)=>a.filter(Boolean).join(' ');
function wpick(a){const t=a.reduce((s,x)=>s+(x.w||1),0);let r=Math.random()*t;for(const x of a){r-=x.w||1;if(r<0)return x}return a[0]}
const sg=(a,ch)=>({a:Array.isArray(a)?a:[a],ch:!!ch});
function norm(s){return String(s).toLowerCase().replace(/[’‘`´]/g,"'").replace(/[.,!?;:"“”()]/g,' ')
 .replace(/\bwon't\b/g,'will not').replace(/\bcan't\b/g,'can not').replace(/\bcannot\b/g,'can not')
 .replace(/n't\b/g,' not').replace(/'m\b/g,' am').replace(/'re\b/g,' are').replace(/'ve\b/g,' have').replace(/'ll\b/g,' will').replace(/'s been\b/g,' has been').replace(/\bgotten\b/g,'got')
 .replace(/\s+/g,' ').trim().replace(/^that /,'')}
function expand(...lists){const all=[];for(const segs of lists){let out=[''];for(const s of segs){const n=[];for(const o of out)for(const a of s.a)n.push(jn(o,a));out=n}all.push(...out)}return [...new Set(all.map(norm))]}
const segsHtml=segs=>segs.filter(s=>s.a[0]).map(s=>s.ch?`<b>${esc(s.a[0])}</b>`:esc(s.a[0])).join(' ');
const F=s=>{const [b,s3,p,pp,g]=s.split('|');return{b,s:s3,p,pp,g}};
const bePres=p=>p==='1s'?'am':p==='3s'?'is':'are',bePast=p=>(p==='1s'||p==='3s')?'was':'were';
const num=n=>n==='p'?'3p':n==='s'?'3s':n;
/* ---------- 1. basic passive ---------- */
/* objects: [noun phrase, number, subject pronoun if the object is a pronoun, tail kept after the verb]
   flags: v vague agent ok · h habitual present simple ok · H only general facts (present simple) */
const SC=[
 ['steal|steals|stole|stolen|stealing',[['my bike','s'],['my wallet','s'],['two laptops','p'],['our car','s'],['her passport','s'],['the paintings','p'],['his phone','s']],[['a gang of teenagers','s'],['two men in masks','p']],'vP'],
 ['build|builds|built|built|building',[['a new bridge','s'],['these houses','p'],['the new stadium','s'],['a new hospital','s'],['the motorway','s']],[['a Swiss company','s'],['the council','s'],['a Chinese firm','s']],'v'],
 ['design|designs|designed|designed|designing',[['this building','s',null,null,[['a Japanese architect','s'],['a famous architect','s']]],['the new logo','s'],['the website','s'],['these chairs','p']],[['two students','p'],['a famous designer','s'],['my cousin','s']],''],
 ['write|writes|wrote|written|writing',[['this report','s'],['these emails','p'],['the speech','s',null,null,[['a ghostwriter','s'],['the president\'s team','s']]],['the song','s',null,null,[['the lead singer','s'],['two teenagers','p']]]],[['my manager','s'],['an AI tool','s']],''],
 ['repair|repairs|repaired|repaired|repairing',[['the lift','s'],['the roads','p',null,null,[['the council','s'],['a local company','s']]],['the roof','s'],['my laptop','s',null,null,[['a technician','s'],['my cousin','s']]]],[['a local company','s'],['the landlord','s']],'v'],
 ['clean|cleans|cleaned|cleaned|cleaning',[['the offices','p'],['the windows','p'],['the hotel rooms','p'],['the beach','s']],[['a cleaning company','s'],['volunteers','p']],'vh'],
 ['invite|invites|invited|invited|inviting',[['me','1s','I'],['us','3p','we'],['her','3s','she'],['them','3p','they'],['the whole class','s']],[['my colleagues','p'],['the director','s'],['the organisers','p'],['the bride and groom','p']],'v'],
 ['cancel|cancels|cancelled|cancelled|cancelling',[['the meeting','s',null,null,[['my boss','s']]],['all the flights','p',null,null,[['the airline','s']]],['the concert','s',null,null,[['the organisers','p']]],['the match','s',null,null,[['the referee','s']]]],[],'v'],
 ['interview|interviews|interviewed|interviewed|interviewing',[['the candidates','p',null,null,[['the HR team','s']]],['him','3s','he'],['the witnesses','p',null,null,[['the police','p']]],['the president','s',null,null,[['a famous journalist','s']]]],[['the HR team','s'],['a journalist','s']],'v'],
 ['translate|translates|translated|translated|translating',[['the contract','s'],['these documents','p'],['the novel','s'],['the website','s']],[['a professional translator','s'],['a team of students','s']],'v'],
 ['approve|approves|approved|approved|approving',[['the project','s'],['the new rules','p'],['the budget','s'],['my application','s']],[['the board','s'],['the government','s'],['the committee','s']],'v'],
 ['sell|sells|sold|sold|selling',[['the house','s'],['their old flat','s'],['the company','s'],['the paintings','p']],[['an American investor','s']],'v'],
 ['install|installs|installed|installed|installing',[['new software','s'],['solar panels','p'],['a new boiler','s'],['security cameras','p']],[['the IT department','s'],['an engineer','s']],'v'],
 ['fire|fires|fired|fired|firing',[['two employees','p'],['him','3s','he'],['the coach','s']],[['the new manager','s'],['the owners','p']],'v'],
 ['publish|publishes|published|published|publishing',[['the results','p'],['the article','s'],['her first novel','s'],['the photos','p']],[['a local newspaper','s'],['a small publisher','s']],'v'],
 ['open|opens|opened|opened|opening',[['the new museum','s'],['the bridge','s'],['the new library','s']],[['the mayor','s'],['the Queen','s'],['a famous actor','s']],'v'],
 ['review|reviews|reviewed|reviewed|reviewing',[['your application','s'],['the contracts','p'],['the security rules','p']],[['a lawyer','s'],['the committee','s']],'v'],
 ['feed|feeds|fed|fed|feeding',[['the animals','p'],['the fish','p']],[['the zookeepers','p']],'vh'],
 ['check|checks|checked|checked|checking',[['passports','p'],['the results','p'],['the tickets','p'],['all the bags','p']],[['two engineers','p'],['the inspector','s'],['the security staff','p']],'vh'],
 ['deliver|delivers|delivered|delivered|delivering',[['the parcel','s'],['the new furniture','s'],['the letters','p'],['the pizzas','p']],[['a courier','s'],['the postman','s']],'v'],
 ['pay|pays|paid|paid|paying',[['the workers','p'],['the bill','s'],['the rent','s']],[['the company','s'],['my parents','p']],'vh'],
 ['record|records|recorded|recorded|recording',[['the conversation','s',null,null,[['a hidden camera','s']]],['every call','s'],['the album','s',null,null,[['the band','s']]],['the interview','s']],[],'vh'],
 ['speak|speaks|spoke|spoken|speaking',[['German','s',null,'in Zurich'],['four languages','p',null,'in Switzerland'],['Spanish','s',null,'in most of South America'],['English','s',null,'all over the world']],[],'vH'],
 ['make|makes|made|made|making',[['these watches','p',null,'in Switzerland'],['this cheese','s',null,'in the Alps'],['most phones','p',null,'in Asia'],['this wine','s',null,'from local grapes']],[],'vH'],
 ['use|uses|used|used|using',[['AI','s',null,'every day'],['this app','s',null,'all over the world'],['plastic','s',null,'in almost everything']],[['many companies','p'],['most students','p'],['millions of people','p']],'H'],
 ['grow|grows|grew|grown|growing',[['coffee','s',null,'in Colombia'],['rice','s',null,'in this region'],['olives','p',null,'all over Andalusia'],['tea','s',null,'in India']],[],'vH'],
 ['offer|offers|offered|offered|offering',[['me','1s','I','a job',[['a German company','s']]],['us','3p','we','a better contract',[['the club','s']]],['her','3s','she','a place at Oxford',[['the university','s']]],['him','3s','he','a pay rise',[['his boss','s']]]],[],'v'],
 ['give|gives|gave|given|giving',[['us','3p','we','a pay rise',[['the company','s']]],['her','3s','she','a second chance',[['her coach','s']]],['me','1s','I','the wrong information',[['the receptionist','s']]],['them','3p','they','a warning',[['the police','p']]]],[],'v'],
 ['tell|tells|told|told|telling',[['me','1s','I','to wait outside'],['us','3p','we','to arrive early'],['him','3s','he','to leave the building'],['her','3s','she','the truth']],[['the security guard','s'],['the teacher','s']],'v'],
 ['ask|asks|asked|asked|asking',[['me','1s','I','a lot of questions'],['him','3s','he','to leave'],['us','3p','we','to switch off our phones']],[['the police','p'],['the flight attendant','s']],'v'],
 ['arrest|arrests|arrested|arrested|arresting',[['the thief','s'],['two men','p'],['the suspect','s']],[['the police','p']],'v'],
 ['destroy|destroys|destroyed|destroyed|destroying',[['the old town','s'],['several houses','p'],['the crops','p']],[['the fire','s'],['the earthquake','s'],['the storm','s']],'P'],
 ['damage|damages|damaged|damaged|damaging',[['the roof','s'],['several cars','p'],['the bridge','s']],[['the storm','s'],['the flood','s'],['a falling tree','s']],'P'],
 ['paint|paints|painted|painted|painting',[['the walls','p'],['this portrait','s'],['the kitchen','s']],[['a famous artist','s'],['my uncle','s'],['the students','p']],'v'],
 ['discover|discovers|discovered|discovered|discovering',[['a new planet','s',null,null,[['a team of scientists','s']]],['the treasure','s',null,null,[['two divers','p']]],['the mistake','s',null,null,[['an accountant','s']]]],[],'P'],
 ['invent|invents|invented|invented|inventing',[['the telephone','s'],['this machine','s'],['the game','s']],[['a Scottish engineer','s'],['two brothers','p']],'Q'],
 ['film|films|filmed|filmed|filming',[['the series','s'],['the wedding','s'],['the match','s']],[['a Spanish director','s'],['a professional crew','s']],'v'],
 ['organise|organises|organised|organised|organising',[['the conference','s'],['the festival','s'],['the trip','s']],[['the students','p'],['a local charity','s'],['the town council','s']],'v'],
 ['postpone|postpones|postponed|postponed|postponing',[['the exam','s',null,null,[['the university','s']]],['the wedding','s',null,null,[['the couple','s']]],['the launch','s',null,null,[['the company','s']]]],[],'v'],
 ['replace|replaces|replaced|replaced|replacing',[['the old windows','p',null,null,[['the landlord','s']]],['the broken screen','s',null,null,[['the shop','s']]],['the manager','s',null,null,[['the board','s']]]],[],'v'],
 ['close|closes|closed|closed|closing',[['the road','s'],['the factory','s'],['the airport','s']],[['the police','p'],['the owners','p'],['the authorities','p']],'v'],
 ['serve|serves|served|served|serving',[['breakfast','s',null,'from seven to ten'],['dinner','s',null,'on the terrace']],[],'vH'],
 ['wash|washes|washed|washed|washing',[['the dishes','p'],['the car','s'],['the towels','p']],[['my brother','s'],['the hotel staff','p']],'vh'],
 ['print|prints|printed|printed|printing',[['the tickets','p'],['the report','s'],['the posters','p']],[['the secretary','s'],['a local printer','s']],'v'],
 ['hire|hires|hired|hired|hiring',[['three new nurses','p'],['a new chef','s'],['a lawyer','s']],[['the hospital','s'],['the restaurant','s'],['my parents','p']],'v'],
 ['inspect|inspects|inspected|inspected|inspecting',[['the building','s'],['the kitchen','s'],['the bridges','p']],[['a health inspector','s'],['engineers','p']],'vh'],
 ['recycle|recycles|recycled|recycled|recycling',[['the glass','s'],['most of the paper','s'],['old phones','p']],[],'vh'],
 ['launch|launches|launched|launched|launching',[['the new app','s'],['a new range of products','s'],['the campaign','s']],[['the company','s'],['a start-up','s']],'v'],
 ['update|updates|updated|updated|updating',[['the software','s'],['the timetable','s'],['the website','s']],[['the IT team','s'],['the station staff','p']],'vh'],
 ['bite|bites|bit|bitten|biting',[['my brother','s'],['the postman','s'],['a child','s']],[['a dog','s'],['a snake','s'],['the neighbours\' cat','s']],'P']
].map(([f,o,a,fl])=>({v:F(f),o,a,f:fl}));
const T1={
 now:['at the moment','right now'],habit:['every day','every week','twice a year'],perf:['recently','this week'],
 past:['yesterday','last week','two days ago'],pastc:['when we arrived',"at eight o'clock"],pperf:['before we arrived','by the time we got there'],
 fut:['tomorrow','next week','on Friday'],fperf:['by Friday','by the end of the month']};
const PT={
 ps:{w:2,l:'Present simple passive: am / is / are + pp',a:(p,v)=>p==='3s'?v.s:v.b,ps:(p,v)=>bePres(p)+' '+v.pp,tm:'habit'},
 pc:{w:2,l:'Present continuous passive: is / are being + pp',a:(p,v)=>bePres(p)+' '+v.g,ps:(p,v)=>bePres(p)+' being '+v.pp,tm:'now'},
 pp:{w:2,l:'Present perfect passive: has / have been + pp',a:(p,v)=>(p==='3s'?'has ':'have ')+v.pp,ps:(p,v)=>(p==='3s'?'has':'have')+' been '+v.pp,tm:'perf'},
 past:{w:2,l:'Past simple passive: was / were + pp',a:(p,v)=>v.p,ps:(p,v)=>bePast(p)+' '+v.pp,tm:'past'},
 pastc:{w:1,l:'Past continuous passive: was / were being + pp',a:(p,v)=>bePast(p)+' '+v.g,ps:(p,v)=>bePast(p)+' being '+v.pp,tm:'pastc'},
 pperf:{w:1,l:'Past perfect passive: had been + pp',a:(p,v)=>'had '+v.pp,ps:(p,v)=>'had been '+v.pp,tm:'pperf'},
 will:{w:2,l:'Future passive: will be + pp',a:(p,v)=>'will '+v.b,ps:(p,v)=>'will be '+v.pp,tm:'fut'},
 goingto:{w:1,l:'going to be + pp',a:(p,v)=>bePres(p)+' going to '+v.b,ps:(p,v)=>bePres(p)+' going to be '+v.pp,tm:'fut'},
 modal:{w:2,l:'Modal passive: can / must / should / might be + pp',m:['can','must','should','might'],a:(p,v,m)=>m+' '+v.b,ps:(p,v,m)=>m+' be '+v.pp,tm:'fut'},
 haveto:{w:1,l:'have to be + pp (agrees with the new subject)',a:(p,v)=>(p==='3s'?'has':'have')+' to '+v.b,ps:(p,v)=>(p==='3s'?'has':'have')+' to be '+v.pp,tm:'fut'},
 fperf:{w:1,l:'Future perfect passive: will have been + pp',a:(p,v)=>'will have '+v.pp,ps:(p,v)=>'will have been '+v.pp,tm:'fperf',must:1},
 mperf:{w:2,l:'Modal perfect passive: must / should / might have been + pp',m:['must','should','might','could'],a:(p,v,m)=>m+' have '+v.pp,ps:(p,v,m)=>m+' have been '+v.pp,tm:null}};
const VAGUE=[{a:'someone',p:'3s',x:'H'},{a:'they',p:'3p'},{a:'people',p:'3p',only:'H'}];
function mkBasic(){
 const s=rnd(SC),v=s.v,o=rnd(s.o),rules=[];
 let ks=Object.keys(PT).filter(k=>/H/.test(s.f)?k==='ps':k!=='ps'||/h/.test(s.f));
 if(/Q/.test(s.f))ks=['past'];else if(/P/.test(s.f))ks=ks.filter(k=>['past','pperf','pp','mperf'].includes(k));
 const tk=wpick(ks.map(k=>({k,w:PT[k].w}))).k,T=PT[tk],m=T.m?rnd(T.m):null;
 let ag,vague;
 const vs=VAGUE.filter(x=>(!x.x||!new RegExp(x.x).test(s.f))&&(!x.only||new RegExp(x.only).test(s.f)));
 const AG=Array.isArray(o[4])?o[4]:s.a;
 if(/v/.test(s.f)&&(!AG.length||chance(.5))){ag=rnd(vs);vague=true}else{const a=rnd(AG);ag={a:a[0],p:num(a[1])};vague=false}
 let tm=null;
 if(T.tm&&!/H/.test(s.f)&&(T.must||chance(.6))){tm=rnd(T1[T.tm]);if(tm==='every day'&&o[3]==='every day')tm=null}
 if(tk==='past'&&/build|design/.test(v.b)&&chance(.5))tm='in 2019';
 if(/Q/.test(s.f))tm=chance(.5)?rnd(['in the 1950s','in the 19th century','over a hundred years ago']):null;
 const subjD=o[2]||o[0],pn=o[2]?o[1]:num(o[1]);
 const active=cap(jn(ag.a,T.a(ag.p,v,m),o[0],o[3],tm))+'.';
 const vp=T.ps(pn,v,m),byA=vague?sg(''):sg('by '+ag.a,true);
 const segs=[sg(vp,true),sg(o[3]||''),byA,sg(tm||'')];
 const alt=!vague&&tm?[sg(vp),sg(o[3]||''),sg(tm),sg('by '+ag.a)]:null;
 rules.push(T.l);
 rules.push(vague?'No agent after someone / they / people':'Keep the agent: by + who did it');
 if(o[2])rules.push(o[3]?'Indirect object as subject (I was given / told…)':'Object pronoun becomes subject (me → I)');
 const frame=cap(subjD);
 return{ty:'b',lab:'Rewrite in the passive',d:active,frame,fh:esc(frame),model:jn(...segs.map(x=>x.a[0])),mh:segsHtml(segs),acc:alt?expand(segs,alt):expand(segs),rules,also:alt?'the time phrase before the agent':''};
}
/* ---------- 2. it is said that / X is said to ---------- */
const IS=[['the company','3s',0],['the bank','3s',0],['the two companies','3p',0],['the club','3s',0],['the minister','3s',1],['the new CEO','3s',1],['the thieves','3p',1],['the singer','3s',1],['the actor','3s',1],['the footballer','3s',1],['the president','3s',1],['the businessman','3s',1],['the two brothers','3p',1],['the head teacher','3s',1],['the escaped prisoner','3s',1]];
const IV=[['earn|earns|earned|earned|earning','a fortune',''],['lose|loses|lost|lost|losing','a lot of money',''],['plan|plans|planned|planned|planning','to move abroad',''],
 ['hide|hides|hid|hidden|hiding','in the mountains','hn'],['own|owns|owned|owned|owning','several hotels','x'],['prepare|prepares|prepared|prepared|preparing','a new product',''],
 ['leave|leaves|left|left|leaving','the country','h'],['receive|receives|received|received|receiving','a huge bonus','h'],['work|works|worked|worked|working','on a secret project',''],
 ['be|is|was|been|being','in financial trouble','x'],['be|is|was|been|being','very rich','xh'],
 ['earn|earns|earned|earned|earning','over a million a year',''],['live|lives|lived|lived|living','in a castle','h'],['speak|speaks|spoke|spoken|speaking','six languages','xh'],['know|knows|knew|known|knowing','the truth','xh'],
 ['negotiate|negotiates|negotiated|negotiated|negotiating','a deal with a Chinese firm','n'],['consider|considers|considered|considered|considering','selling the business',''],['buy|buys|bought|bought|buying','a private island','n'],['escape|escapes|escaped|escaped|escaping','to Brazil','hn'],['have|has|had|had|having','serious money problems','x']].map(([f,t,fl])=>({v:F(f),t,f:fl}));
const RV=[['say','says','said'],['believe','believes','believed'],['think','thinks','thought'],['report','reports','reported'],['expect','expects','expected']];
const IA=[['people','3p'],['everyone','3s'],['they','3p']];
function cl(v,p,form){const be=v.b==='be',s3=p==='3s';switch(form){
 case 'ps':return be?(s3?'is':'are'):(s3?v.s:v.b);case 'pc':return bePres(p)+' '+v.g;case 'past':return be?bePast(p):v.p;
 case 'pp':return (s3?'has ':'have ')+v.pp;case 'pastc':return bePast(p)+' '+v.g;case 'pperf':return 'had '+v.pp;case 'will':return 'will '+v.b;case 'would':return 'would '+v.b}}
function mkSaid(){
 const sb=rnd(IS),iv=rnd(IV.filter(x=>!/h/.test(x.f)||sb[2]));let rv=rnd(RV);if(rv[0]==='expect'&&/x/.test(iv.f))rv=RV[1];const ag=rnd(IA),past=chance(.4),rules=[]
 let rel;if(rv[0]==='expect'&&!/x/.test(iv.f))rel='fut';else rel=rnd((/x/.test(iv.f)?['sim','ant']:/n/.test(iv.f)?['simc','ant']:['sim','simc','ant']));
 const form={sim:past?'past':'ps',simc:past?'pastc':'pc',ant:past?'pperf':rnd(['past','pp']),fut:past?'would':'will'}[rel];
 const clause=jn(sb[0],cl(iv.v,sb[1],form),iv.t);
 const active=cap(jn(ag[0],past?rv[2]:(ag[1]==='3s'?rv[1]:rv[0]),'that',clause))+'.';
 const be=past?bePast(sb[1]):bePres(sb[1]),beIt=past?'was':'is';
 const inf={sim:'to '+iv.v.b,simc:'to be '+iv.v.g,ant:'to have '+iv.v.pp,fut:'to '+iv.v.b}[rel];
 let frame,segs;
 if(chance(.6)){frame=`${cap(sb[0])} ${be} ${rv[2]}`;segs=[sg(inf,true),sg(iv.t)];
  rules.push('Personal passive: X is said / believed… + to-infinitive');
  rules.push({sim:'Same time → to + infinitive',simc:'Ongoing action → to be + -ing',ant:'Earlier action → to have + pp',fut:'Future (expect) → to + infinitive'}[rel])}
 else{frame=`It ${beIt} ${rv[2]}`;segs=[sg('that'),sg(sb[0]),sg(cl(iv.v,sb[1],form)),sg(iv.t)];
  rules.push('Impersonal passive: It is said / believed… that + clause')}
 return{ty:'i',lab:'Rewrite in the passive',d:active,frame,fh:esc(frame),model:jn(...segs.map(x=>x.a[0])),mh:segsHtml(segs),acc:expand(segs),rules,also:''};
}
/* ---------- 3. have something done ---------- */
const OW=[{a:'my',s:'I',p:'1s',r:'my',w:3},{a:'our',s:'we',p:'3p',r:'our',w:2},{a:"my sister's",s:'my sister',p:'3s',r:'her',sw:1},{a:"my parents'",s:'my parents',p:'3p',r:'their',sw:1},
 {a:"my brother's",s:'my brother',p:'3s',r:'his',sw:1},{a:"our neighbours'",s:'our neighbours',p:'3p',r:'their',sw:1},{a:"my boss's",s:'my boss',p:'3s',r:'her',sw:1},{a:"my grandfather's",s:'my grandfather',p:'3s',r:'his',sw:1},
 ...window.__lex.NM.slice(0,10).map(n=>({a:n+"'s",s:n,p:'3s',r:'his',sw:1,w:.3})),...window.__lex.NF.slice(0,10).map(n=>({a:n+"'s",s:n,p:'3s',r:'her',sw:1,w:.3}))];
const JOB=[['a hairdresser','cut|cuts|cut|cut|cutting','hair','h'],['a mechanic','repair|repairs|repaired|repaired|repairing','car',''],['a painter','paint|paints|painted|painted|painting','house',''],
 ['a technician','fix|fixes|fixed|fixed|fixing','laptop',''],['the dentist','check|checks|checked|checked|checking','teeth','h'],['a cleaner','clean|cleans|cleaned|cleaned|cleaning','flat','h'],
 ['a tailor','shorten|shortens|shortened|shortened|shortening','trousers',''],['a photographer','take|takes|took|taken|taking','passport photos',''],
 ['a gardener','cut|cuts|cut|cut|cutting','grass','h'],['the optician','test|tests|tested|tested|testing','eyes','h'],['a delivery company','deliver|delivers|delivered|delivered|delivering','new sofa',''],
 ['a plumber','fix|fixes|fixed|fixed|fixing','sink',''],['an electrician','check|checks|checked|checked|checking','wiring',''],['the mechanic','service|services|serviced|serviced|servicing','car','h'],
 ['a decorator','paint|paints|painted|painted|painting','living room',''],['a locksmith','change|changes|changed|changed|changing','locks',''],['the dry cleaner','clean|cleans|cleaned|cleaned|cleaning','suit',''],
 ['the vet','vaccinate|vaccinates|vaccinated|vaccinated|vaccinating','dog','h'],['a builder','repair|repairs|repaired|repaired|repairing','roof',''],['a carpenter','build|builds|built|built|building','kitchen cupboards',''],
 ['a translator','translate|translates|translated|translated|translating','CV',''],['an architect','design|designs|designed|designed|designing','new house',''],['a jeweller','repair|repairs|repaired|repaired|repairing','watch',''],
 ['a hairdresser','dye|dyes|dyed|dyed|dyeing','hair',''],['an accountant','do|does|did|done|doing','tax return','h'],['a technician','upgrade|upgrades|upgraded|upgraded|upgrading','computer',''],
 ['a removal company','move|moves|moved|moved|moving','furniture',''],['a photographer','print|prints|printed|printed|printing','wedding photos',''],['a tailor','take|takes|took|taken|taking','measurements','']].map(([a,f,o,fl])=>({a,v:F(f),o,f:fl}));
const CT={ps:{l:'present simple',tm:['every month','once a year','every week']},pc:{l:'present continuous',tm:['at the moment','this week']},past:{l:'past simple',tm:['last week','yesterday','two days ago']},
 pp:{l:'present perfect',tm:['recently','this week']},will:{l:'will',tm:['tomorrow','next week','on Friday']},goingto:{l:'going to',tm:['tomorrow','next week','on Friday']}};
function haveF(k,p,get){const s3=p==='3s';if(!get)switch(k){case 'ps':return s3?'has':'have';case 'pc':return bePres(p)+' having';case 'past':return 'had';case 'pp':return (s3?'has':'have')+' had';case 'will':return 'will have';case 'goingto':return bePres(p)+' going to have'}
 switch(k){case 'ps':return s3?'gets':'get';case 'pc':return bePres(p)+' getting';case 'past':return 'got';case 'pp':return (s3?'has':'have')+' got';case 'will':return 'will get';case 'goingto':return bePres(p)+' going to get'}}
function mkHave(){
 const j=rnd(JOB),ow=wpick(OW),rules=[];
 const ks=Object.keys(CT).filter(k=>k!=='ps'||/h/.test(j.f)),k=rnd(ks);
 const tm=k==='ps'||chance(.6)?rnd(CT[k].tm):null;
 const T=PT[k==='pp'?'pp':k],act=k==='ps'?j.v.s:T.a('3s',j.v);
 const active=cap(jn(j.a,act,ow.a,j.o,tm))+'.';
 const segs=[sg(haveF(k,ow.p,0),true),sg(ow.r,!!ow.sw),sg(j.o),sg(j.v.pp,true),sg(tm||'')];
 const alt=[sg(haveF(k,ow.p,1)),sg(ow.r),sg(j.o),sg(j.v.pp),sg(tm||'')];
 rules.push('Causative: have + object + pp');rules.push('have takes the tense ('+CT[k].l+'): '+haveF(k,ow.p,0));
 if(ow.sw)rules.push("Possessive follows the new subject (my sister's → her)");
 const frame=cap(ow.s);
 return{ty:'c',lab:'Rewrite with have + object + past participle',d:active,frame,fh:esc(frame),model:jn(...segs.map(x=>x.a[0])),mh:segsHtml(segs),acc:expand(segs,alt),rules,also:"get instead of have ("+haveF(k,ow.p,1)+")"};
}
const RST={b:['Basic passive','all tenses, modals and agents'],i:['It is said / is said to…','say, believe, think, expect…'],c:['Have something done','I had my car repaired']};
function mkItem(types){const t=rnd(types);return t==='b'?mkBasic():t==='i'?mkSaid():mkHave()}
function rsGen(n,types){const seen=new Set(),out=[];let g=0;while(out.length<n&&g++<n*60){const it=mkItem(types);if(it&&!seen.has(it.d+it.frame)){seen.add(it.d+it.frame);out.push(it)}}return out}
const VAG=/^(someone|somebody|them|they|people|anyone|anybody)$/;
function rsMatch(it,raw){const fn=norm(it.frame);let x=norm(raw);if(x.startsWith(fn+' '))x=norm(x.slice(fn.length+1));
 if(it.acc.includes(x))return{ok:true};
 const w=x.split(' ');
 for(let i=0;i<w.length;i++){if(w[i]!=='by')continue;for(let n=1;n<=4&&i+n<w.length;n++){const ag=w.slice(i+1,i+1+n).join(' ');const y=w.slice(0,i).concat(w.slice(i+1+n)).join(' ');if(it.acc.includes(y))return{ok:true,warn:VAG.test(ag)?ag:null}}}
 return{ok:false}}
let rsTypes={s:true,q:true,c:true},rsN=20,R=null,rsSample=null;
(async()=>{try{const c=window.claude;if(c&&c.use)rsSample=await c.use('sample')}catch(e){rsSample=null}})();
function rsSub(v){for(const s of ['pvHome','pvTest','pvDone'])$(s).hidden=s!==v}
function rsRenderHome(){
 $('pvTypes').innerHTML=Object.entries(RST).map(([k,[n,s]])=>`<button class="chip" style="--c:var(--rs);--fg:#fff" data-k="${k}" aria-pressed="${rsTypes[k]}"><b>${n}</b><span>${esc(s)}</span></button>`).join('');
 $('pvSizes').innerHTML=[10,20,30].map(n=>`<button data-s="${n}" aria-pressed="${rsN===n}">${n}</button>`).join('');
 const on=Object.keys(rsTypes).filter(k=>rsTypes[k]);
 $('pvStart').disabled=!on.length;$('pvStart').textContent=on.length?`Start · ${rsN} new sentences`:'Pick at least one type';
 const m={};for(const t of window.__c1.tests()){if(t.kind!=='pv')continue;for(const [r,n] of Object.entries(t.rseen||{}))(m[r]=m[r]||[0,0])[1]+=n;for(const [r,n] of Object.entries(t.rfail||{}))(m[r]=m[r]||[0,0])[0]+=n}
 const w=Object.entries(m).filter(([,[f]])=>f>0).sort((a,b)=>b[1][0]/b[1][1]-a[1][0]/a[1][1]||b[1][0]-a[1][0]).slice(0,10);
 $('pvWeakBox').hidden=!w.length;$('pvWeak').innerHTML=w.map(([r,[f,s]])=>`<span class="tag" style="--c:var(--rs)">${esc(r)}<em>${f}/${s}</em></span>`).join('');
}
$('pvTypes').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;rsTypes[b.dataset.k]=!rsTypes[b.dataset.k];rsRenderHome()};
$('pvSizes').onclick=e=>{const b=e.target.closest('button');if(!b)return;rsN=+b.dataset.s;rsRenderHome()};
$('pvStart').onclick=()=>rsBegin(rsGen(rsN,Object.keys(rsTypes).filter(k=>rsTypes[k])),'pvset');
function rsBegin(items,scope){R={id:'t'+Date.now(),scope,at:Date.now(),items,i:0,ok:0,ko:0,done:false,fails:[],rseen:{},rfail:{},types:[...new Set(items.map(x=>x.ty))]};rsSub('pvTest');rsShow()}
function rsBar(){const n=R.items.length;$('pvCount').textContent=`${R.i+(R.done?1:0)}/${n}`;$('pvBarH').style.width=R.ok/n*100+'%';$('pvBarM').style.width=R.ko/n*100+'%'}
function rsShow(){const it=R.items[R.i];R.done=false;R.ans='';rsBar();
 $('pvKind').textContent=RST[it.ty][0];$('pvNum').textContent=R.i+1;
 $('pvD').innerHTML=`<span class="who">${esc(it.lab)}</span>${esc(it.d)}`;
 $('pvFrame').innerHTML=it.fh+' …';
 const inp=$('pvIn');inp.value='';inp.className='rsin';inp.disabled=false;$('pvBtns').hidden=false;$('pvFb').hidden=true;
 $('pvCard').animate([{transform:'translateY(14px)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.2,1.2,.4,1)'});
 setTimeout(()=>{try{inp.focus({preventScroll:true})}catch(e){}},40)}
function rsCheck(pass){
 if(!R||R.done)return;const it=R.items[R.i],raw=$('pvIn').value.trim();if(!pass&&!raw)return;
 const mt=pass?{ok:false}:rsMatch(it,raw),ok=mt.ok;
 R.done=true;R.ans=pass?'':raw;ok?R.ok++:R.ko++;
 for(const r of it.rules){R.rseen[r]=(R.rseen[r]||0)+1;if(!ok)R.rfail[r]=(R.rfail[r]||0)+1}
 if(!ok)R.fails.push({...it,you:R.ans});
 rsBar();rsFeedback(ok,it,mt.warn)}
function rsFeedback(ok,it,warn){
 const inp=$('pvIn');inp.disabled=true;inp.className='rsin '+(ok?'good':'bad');$('pvBtns').hidden=true;
 const fb=$('pvFb');fb.hidden=false;fb.className='fb '+(ok?'ok':'ko');
 fb.innerHTML=`<div class="verdict ${ok?'ok':'ko'}" id="pvVerd">${ok?'CORRECT':'INCORRECT'}</div>
 ${warn?`<p class="claude"><b>Careful with the agent.</b> “by ${esc(warn)}” adds no information. The grammar is right, but in the exam you would leave it out.</p>`:''}
 ${ok?'':`<p class="yours">${R.ans?`You wrote: <s>${esc(R.ans)}</s>`:'No answer given'}</p>`}
 <p class="lbl">${ok?'Model answer':'Correct answer'}</p><div class="model">${esc(it.frame)} ${it.mh}</div>
 ${it.also?`<p class="meta">Also accepted: ${esc(it.also)}</p>`:''}
 <div class="chg">${it.rules.map(r=>`<span>${esc(r)}</span>`).join('')}</div>
 <div id="pvClaude"></div>
 <div class="row" style="margin-top:14px"><button class="btn primary" id="pvNext">${R.i+1<R.items.length?'Next':'See result'}</button>${!ok&&R.ans&&rsSample?'<button class="btn" id="pvAsk">Ask Claude: is mine also right?</button>':''}</div>`;
 $('pvNext').onclick=rsNext;const a=$('pvAsk');if(a)a.onclick=()=>rsAsk(it);
 setTimeout(()=>{try{$('pvNext').focus({preventScroll:true})}catch(e){}},30)}
async function rsAsk(it){
 const box=$('pvClaude'),btn=$('pvAsk');if(!btn)return;btn.disabled=true;btn.textContent='Asking Claude…';
 const prompt=`You are marking a Cambridge C1 English passive voice transformation exercise.
Active sentence: ${it.d}
The learner had to rewrite it starting with: "${it.frame} ..."
Model answer: "${it.frame} ${it.model}"
Learner's answer: "${it.frame} ${R.ans}"
Decide whether the learner's answer is grammatically correct AND keeps the meaning, tense and aspect of the original, following C1 exam conventions: passive voice, the agent with "by" when it is informative and left out when it is someone/they/people, "to have + past participle" or "to be + -ing" after said/believed when needed, and have/get + object + past participle for causatives. Acceptable variations: order of the agent and the time phrase, "get" instead of "have" in causatives. Ignore capitalisation and punctuation. A spelling mistake in a key word makes it incorrect.
Reply with JSON only, no other text: {"correct": true or false, "why": "one or two short sentences in English; if wrong, name the exact mistake"}`;
 try{
  let v;
  if(typeof rsSample.json==='function')v=await rsSample.json(prompt,{modelTier:'quick'});
  else{const r=await rsSample(prompt,{modelTier:'quick'});v=JSON.parse(((r&&r.text)||'').match(/\{[\s\S]*\}/)[0])}
  const good=!!(v&&v.correct===true);btn.remove();
  const d=document.createElement('div');d.className='claude '+(good?'ok':'ko');
  const b=document.createElement('b');b.textContent=good?'Claude accepts your answer. ':'Claude confirms it is wrong. ';d.append(b,document.createTextNode(String((v&&v.why)||'')));
  box.replaceChildren(d);
  if(good&&R&&R.items[R.i]===it&&R.done){R.ok++;R.ko--;R.fails=R.fails.filter(x=>x.d!==it.d);for(const r of it.rules)if(R.rfail[r])R.rfail[r]--;
   $('pvIn').className='rsin good';$('pvFb').className='fb ok';const vd=$('pvVerd');vd.className='verdict ok';vd.textContent='CORRECT (checked by Claude)';rsBar()}
 }catch(e){
  if(e&&e.code==='not_granted'){rsSample=null;btn.remove();box.innerHTML='<p class="meta">Claude checks are not available here.</p>';return}
  box.innerHTML=`<p class="meta">Claude couldn't check it right now${e&&e.code==='rate_limited'?' (too many requests, wait a moment)':''}.</p>`;btn.disabled=false;btn.textContent='Ask Claude: is mine also right?'}}
function rsNext(){if(!R||!R.done)return;R.i++;R.done=false;if(R.i>=R.items.length)rsFinish(true);else rsShow()}
$('pvIn').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();rsCheck(false)}});
$('pvCheck').onclick=()=>rsCheck(false);$('pvPass').onclick=()=>rsCheck(true);
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||$('vPV').hidden||!R||!R.done||e.target.tagName==='BUTTON')return;e.preventDefault();rsNext()});
$('pvQuit').onclick=()=>{if(!R)return;if(!R.i&&!R.done){R=null;rsRenderHome();rsSub('pvHome');return}rsFinish(false)};
function rsFinish(complete){
 const r=R;R=null;const done=r.i+(r.done?1:0);
 const rec={id:r.id,kind:'pv',scope:r.scope,at:r.at,cats:r.types,total:r.items.length,done,ok:r.ok,ko:r.ko,ms:Date.now()-r.at,complete,failed:[],wrong:{},seen:[],
  fails:r.fails.map(x=>({d:x.d,who:x.who,a:x.frame+' '+x.model,you:x.you})),rseen:r.rseen,rfail:r.rfail};
 if(done)saveTest(rec);
 const pct=done?Math.round(rec.ok/done*100):0;
 $('pvDoneLbl').textContent=`Passive voice · ${complete?'Finished':'Saved as unfinished'}`;
 $('pvStats').innerHTML=`<div><b style="color:var(--hit)">${rec.ok}</b><span>Right</span></div><div><b style="color:var(--miss)">${rec.ko}</b><span>Wrong</span></div><div><b>${fmtTime(rec.ms)}</b><span>Time</span></div>`;
 $('pvFails').innerHTML=rsFailHtml(rec);$('pvFailBox').hidden=!r.fails.length;
 $('pvRetry').hidden=!r.fails.length;$('pvRetry').textContent=`Review missed sentences (${r.fails.length})`;
 $('pvRetry').onclick=()=>rsBegin(shuffle(r.fails.map(({you,...x})=>x)),'pvreview');
 rsSub('pvDone');
 const el=$('pvScore'),t0=performance.now();const tick=now=>{const p=Math.min((now-t0)/900,1);el.textContent=Math.round(pct*(1-Math.pow(1-p,3)))+'%';if(p<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)}
function rsFailHtml(t){return (t.fails||[]).map(f=>`<div class="rsf"><div>${esc(f.d)}</div><div class="meta">${f.you?`<s>${esc(f.you)}</s> → `:''}<b>${esc(f.a)}</b></div></div>`).join('')}
$('pvBack').onclick=()=>{rsRenderHome();rsSub('pvHome')};
$('tabPV').onclick=()=>{if(!R){rsRenderHome();rsSub('pvHome')}show('vPV')};

(()=>{const n=document.getElementById('pvNote');if(n)n.textContent=`Each active sentence is built at random from ${SC.length} verbs with their own objects and agents, 12 tenses and modals and time phrases, plus ${IV.length} rumours with ${RV.length} reporting verbs (say, believe, think, report, expect) and ${JOB.length} jobs for have something done, with ${OW.length} different owners. Rewrite it starting with the words given. Leave out the agent when it's someone, they or people; keep it with "by" when it tells you who did it. If your answer doesn't match but you think it's right, Claude can check it.`})();
window.__pv={failHtml:rsFailHtml,home:rsRenderHome};
}
