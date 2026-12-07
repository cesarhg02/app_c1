{
const {$,esc,shuffle,fmtTime,saveTest,show}=window.__c1;
/* ================= Reported speech ================= */
const rnd=a=>a[Math.random()*a.length|0];
const chance=p=>Math.random()<p;
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const jn=(...a)=>a.filter(Boolean).join(' ');
function wpick(a){const t=a.reduce((s,x)=>s+(x.w||1),0);let r=Math.random()*t;for(const x of a){r-=x.w||1;if(r<0)return x}return a[0]}
const LX=window.__lex;
const SPK=LX.NM.map(n=>({n,g:'m'})).concat(LX.NF.map(n=>({n,g:'f'})));
const PRO={f:{s:'she',o:'her',p:'her'},m:{s:'he',o:'him',p:'his'}};
const SUBJ=[
 {d:'I',r:sp=>PRO[sp.g].s,p:'1s',rp:'3s',w:4},
 {d:'we',r:()=>'they',p:'1p',rp:'3p',w:2},
 {d:'you',r:()=>'I',p:'2',rp:'1s',w:1},
 {d:'my brother',r:sp=>PRO[sp.g].p+' brother',p:'3s',rp:'3s',g:'m',w:1},
 {d:'my sister',r:sp=>PRO[sp.g].p+' sister',p:'3s',rp:'3s',g:'f',w:1},
 {d:'my parents',r:sp=>PRO[sp.g].p+' parents',p:'3p',rp:'3p',w:1},
 {d:'your brother',r:()=>'my brother',p:'3s',rp:'3s',g:'m',w:1},
 {d:'your friends',r:()=>'my friends',p:'3p',rp:'3p',w:1}];
const YOU=SUBJ[2];
/* more subjects: my / our / your + person, and first names (names don't change in the report) */
const NPX=[['brother','m'],['sister','f'],['boss','?'],['flatmate','?'],['cousin','?'],['mum','f'],['dad','m'],['neighbour','?'],['best friend','?'],['girlfriend','f'],['boyfriend','m'],['teacher','?'],['parents','p'],['kids','p'],['friends','p'],['colleagues','p'],['grandparents','p'],['flatmates','p'],['manager','?'],['landlord','m'],['landlady','f']];
const pp=g=>g==='p'?'3p':'3s';
for(const [x,g] of NPX){if(x!=='brother'&&x!=='sister'&&x!=='parents')SUBJ.push({d:'my '+x,r:sp=>PRO[sp.g].p+' '+x,p:pp(g),rp:pp(g),g,w:.14});
 if(['neighbours','kids','teacher','boss','manager','landlord','landlady','flatmates','parents'].includes(x)||g==='p'&&x!=='grandparents')SUBJ.push({d:'our '+x,r:()=>'their '+x,p:pp(g),rp:pp(g),g,w:.08});
 if(!['brother','friends'].includes(x))SUBJ.push({d:'your '+x,r:()=>'my '+x,p:pp(g),rp:pp(g),g,w:.05})}
for(const n of LX.NM.slice(0,18))SUBJ.push({d:n,r:()=>n,p:'3s',rp:'3s',g:'m',w:.05,name:1});
for(const n of LX.NF.slice(0,18))SUBJ.push({d:n,r:()=>n,p:'3s',rp:'3s',g:'f',w:.05,name:1});
const QSUBJ=[{...SUBJ[2],w:5},...SUBJ.filter(s=>/^your /.test(s.d)).map(s=>({...s,w:.4})),...SUBJ.filter(s=>s.name).map(s=>({...s,w:.08}))];
/* base|3rd person|past|past participle|-ing|complement|flags
   c continuous ok · h habit (present simple + every day…) · s present simple as a state · d durative (perfect continuous)
   x stative · n no time expression · k no commands · b something you wouldn't plan (no can/must/going to, only negative commands) · m no modals/commands */
const VB=`finish|finishes|finished|finished|finishing|{P} report|c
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
apologise|apologises|apologised|apologised|apologising|[to {P} sister/for the delay/to the customer]|c`.split('\n').map(l=>{const [b,s,p,pp,g,c,f]=l.split('|');return{b,s,p,pp,g,c,f:f||''}});
const TM={
 now:[['now',['then','at that moment','at that time','at the time']],['at the moment',['at that moment','at that time','at the time','then']],['today',['that day']],['this week',['that week']]],
 habit:[['every day'],['on Fridays'],['twice a week'],['every weekend'],['every morning'],['once a month']],
 perf:[['today',['that day']],['this week',['that week']],['this month',['that month']],['this year',['that year']]],
 dur:[['recently'],['lately'],['for a while']],
 past:[['three weeks ago',['three weeks before','three weeks earlier','three weeks previously']],['last year',['the year before','the previous year']],['this morning',['that morning']],['yesterday',['the day before','the previous day']],['last week',['the week before','the previous week']],['last night',['the night before','the previous night']],['two days ago',['two days before','two days earlier','two days previously']],['last month',['the month before','the previous month']]],
 pastc:[['when you called',['when I called','when I had called']],["at eight o'clock"]],
 fut:[['next year',['the following year','the year after','the next year']],['the day after tomorrow',['two days later','in two days\' time']],['tomorrow',['the next day','the following day','the day after']],['next week',['the following week','the week after','the next week']],['tonight',['that night','that evening']],['this weekend',['that weekend']],['next month',['the following month','the month after','the next month']],['later']]};
const TN={
 ps:{n:'present simple',to:'past simple',w:2,ok:f=>/[hsx]/.test(f),tm:f=>/h/.test(f)?'habit':null},
 pc:{n:'present continuous',to:'past continuous',w:2,ok:f=>/c/.test(f),tm:()=>'now'},
 pp:{n:'present perfect',to:'past perfect',w:2,ok:f=>!/x/.test(f),tm:()=>'perf'},
 ppc:{n:'present perfect continuous',to:'past perfect continuous',w:1,ok:f=>/c/.test(f)&&/d/.test(f),tm:()=>'dur'},
 past:{n:'past simple',to:'past perfect',w:2,ok:()=>true,tm:()=>'past'},
 pastc:{n:'past continuous',to:'past perfect continuous',w:1,ok:f=>/c/.test(f)&&/d/.test(f),tm:()=>'pastc'},
 will:{n:'will',to:'would',w:2,ok:()=>true,tm:()=>'fut'},
 can:{n:'can',to:'could',w:1,ok:f=>!/[xbm]/.test(f),tm:()=>'fut'},
 may:{n:'may',to:'might',w:1,ok:()=>true,tm:()=>'fut'},
 must:{n:'must',to:'had to',w:1,ok:f=>!/[xbm]/.test(f),tm:()=>'fut'},
 goingto:{n:'be going to',to:'was / were going to',w:1,ok:f=>!/[xbm]/.test(f),tm:()=>'fut'},
 haveto:{n:'have to',to:'had to',w:1,ok:f=>!/[xbm]/.test(f),tm:()=>'fut'},
 should:{n:'should',to:'should (no change)',w:1,ok:f=>!/[xbm]/.test(f),tm:()=>'fut'}};
const bePres=p=>p==='1s'?'am':p==='3s'?'is':'are',bePast=p=>(p==='1s'||p==='3s')?'was':'were';
function dParts(t,p,v){const s3=p==='3s';switch(t){
 case 'ps':return{aux:null,main:s3?v.s:v.b,qa:s3?'does':'do',qm:v.b};
 case 'pc':return{aux:bePres(p),main:v.g};
 case 'pp':return{aux:s3?'has':'have',main:v.pp};
 case 'ppc':return{aux:s3?'has':'have',main:'been '+v.g};
 case 'past':return{aux:null,main:v.p,qa:'did',qm:v.b};
 case 'pastc':return{aux:bePast(p),main:v.g};
 case 'goingto':return{aux:bePres(p),main:'going to '+v.b};
 case 'haveto':return{aux:null,main:(s3?'has':'have')+' to '+v.b,qa:s3?'does':'do',qm:'have to '+v.b};
 default:return{aux:t,main:v.b}}}
function rVerb(t,p,v){switch(t){
 case 'ps':return[v.p];case 'pc':return[bePast(p)+' '+v.g];case 'pp':return['had '+v.pp];case 'ppc':return['had been '+v.g];
 case 'past':return['had '+v.pp,v.p];case 'pastc':return['had been '+v.g,bePast(p)+' '+v.g];
 case 'will':return['would '+v.b];case 'can':return['could '+v.b];case 'may':return['might '+v.b];
 case 'must':return['had to '+v.b,'must '+v.b];case 'goingto':return[bePast(p)+' going to '+v.b];
 case 'haveto':return['had to '+v.b];case 'should':return['should '+v.b]}}
const possD=su=>({'1s':'my','1p':'our','2':'your','3s':su.g==='f'?'her':'his','3p':'their'})[su.p];
const possR=(su,sp)=>su.d==='I'?PRO[sp.g].p:({'1s':'my','3p':'their','3s':su.g==='f'?'her':'his'})[su.rp];
function fillC(tpl,mode,su,sp,chg){let t='',h='';
 for(const p of tpl.split(/(\{\w+\})/)){if(!p)continue;if(p[0]!=='{'){t+=p;h+=esc(p);continue}
  let d,r,k='p';
  if(p==='{P}'){d=possD(su);r=possR(su,sp)}else if(p==='{ME}'){d='me';r=PRO[sp.g].o}else if(p==='{YOU}'){d='you';r='me'}
  else if(p==='{here}'){d='here';r='there';k='here'}else{d='this';r='that';k='this'}
  const w=mode==='d'?d:r;t+=w;if(mode==='r'&&d!==r){h+=`<b>${esc(w)}</b>`;chg&&chg.push([d,r,k])}else h+=esc(w)}
 return{t,h}}
const sg=(a,ch)=>({a:Array.isArray(a)?a:[a],ch:!!ch});
function norm(s){return String(s).toLowerCase().replace(/[’‘`´]/g,"'").replace(/[.,!?;:"“”()]/g,' ')
 .replace(/\bwon't\b/g,'will not').replace(/\bcan't\b/g,'can not').replace(/\bcannot\b/g,'can not')
 .replace(/n't\b/g,' not').replace(/'m\b/g,' am').replace(/'re\b/g,' are').replace(/'ve\b/g,' have').replace(/'ll\b/g,' will')
 .replace(/\s+/g,' ').trim().replace(/^that /,'')}
function expand(...lists){const all=[];for(const segs of lists){let out=[''];for(const s of segs){const n=[];for(const o of out)for(const a of s.a)n.push(jn(o,a));out=n}all.push(...out)}return [...new Set(all.map(norm))]}
const segsHtml=segs=>segs.filter(s=>s.a[0]).map(s=>s.h!=null?s.h:s.ch?`<b>${esc(s.a[0])}</b>`:esc(s.a[0])).join(' ');
const TIMEQ=['when','how long','how often'];
function mkItem(types){
 const ty=rnd(types),sp=rnd(SPK),v0=rnd(VB),v={...v0,c:LX.alt(v0.c.replace(/\[([^\]]*)\]/g,(m,x)=>'['+x.split('/').join('|')+']'))},f=v.f,chg=[],rules=[];
 const hasME=/\{ME\}/.test(v.c),hasYOU=/\{YOU\}/.test(v.c);
 let direct,frame,fh,segs,alts=null;
 if(ty==='c'){
  if(/[xmk]/.test(f)||hasYOU)return null;
  const ck=/b/.test(f)?'neg':rnd(['imp','imp','neg','req']);
  const tm=!/n/.test(f)&&chance(.45)?rnd(TM.fut.filter(t=>!/year|month|after tomorrow/.test(t[0]))):null;
  const cD=fillC(v.c,'d',YOU,sp),cR=fillC(v.c,'r',YOU,sp,chg);
  const body=jn(v.b,cD.t,tm&&tm[0]);
  const tSeg=tm?{...sg(tm[1]||[tm[0]],!!tm[1])}:sg('');
  if(ck==='req'){direct=`“Could you ${body}, please?”`;frame=`${sp.n} asked me`;rules.push('Request → asked me + to-infinitive');
   segs=[sg('to',true),sg(v.b),{a:[cR.t],h:cR.h},tSeg];
   alts=[sg(['if','whether']),sg('I'),sg('could '+v.b),{a:[cR.t]},tSeg]}
  else{direct=ck==='neg'?`“Don't ${body}.”`:`“${cap(body)}.”`;frame=`${sp.n} told me`;
   rules.push(ck==='neg'?'Negative imperative → told me not to':'Imperative → told me to');
   segs=[sg(ck==='neg'?'not to':'to',true),sg(v.b),{a:[cR.t],h:cR.h},tSeg]}
  fh=esc(frame);
  if(tm&&tm[1])rules.push(`${tm[0]} → ${tm[1][0]}`);
 }else{
  const q=ty==='q';let su=wpick(q?QSUBJ:SUBJ);if(su.name&&su.d===sp.n)return null;if(su.g==='?')su={...su,g:chance(.5)?'m':'f'};
  if(hasME&&(q||su.d==='I'||su.d==='we'))return null;
  if(hasYOU&&su.d==='you')return null;
  let ks=Object.keys(TN).filter(k=>TN[k].ok(f));
  if(q)ks=ks.filter(k=>['ps','pc','pp','ppc','past','will','can','goingto','haveto'].includes(k));
  if(!ks.length)return null;
  let tk,wh=null;
  if(q&&chance(.5)){const o=[];for(const k of ks){if(['ps','pc','pp','ppc','past','goingto'].includes(k)&&!/know|understand/.test(v.b))o.push(['why',k]);if(['past','will','goingto'].includes(k))o.push(['when',k]);if(k==='ppc')o.push(['how long',k]);if(k==='ps'&&/h/.test(f))o.push(['how often',k])}
   if(!o.length)return null;[wh,tk]=rnd(o)}
  else tk=wpick(ks.map(k=>({k,w:TN[k].w}))).k;
  const T=TN[tk],tc=T.tm(f);
  let tm=(!TIMEQ.includes(wh)&&tc&&!/n/.test(f)&&chance(.65))?rnd(TM[tc]):null;
  if(tm&&tm[0]==='when you called'&&su.d==='you')tm=null;
  if(tm&&tk==='can'&&/year|month/.test(tm[0]))tm=null;
  const dp=dParts(tk,su.p,v),cD=fillC(v.c,'d',su,sp),cR=fillC(v.c,'r',su,sp,chg);
  if(q){direct=`“${cap(jn(wh,dp.qa||dp.aux,su.d,dp.qm||dp.main,cD.t,tm&&tm[0]))}?”`}
  else{let head=jn(su.d,dp.aux,dp.main);
   const c={am:"'m",are:"'re",have:"'ve",will:"'ll"}[dp.aux];
   if(c&&['I','we','you'].includes(su.d)&&chance(.6))head=su.d+c+' '+dp.main;
   direct=`“${cap(jn(head,cD.t,tm&&tm[0]))}.”`}
  const rs=su.r(sp);if(rs!==su.d)chg.push([su.d,rs,'p']);
  const rv=rVerb(tk,su.rp,v);
  segs=[sg(rs,rs!==su.d),sg(rv,tk!=='should'),{a:[cR.t],h:cR.h},tm?sg(tm[1]||[tm[0]],!!tm[1]):sg('')];
  if(q){if(wh){segs.unshift(sg(wh));rules.push('Wh- question → statement word order')}
   else{segs.unshift(sg(['if','whether'],true));rules.push('Yes/no question → if / whether')}
   frame=rnd([`${sp.n} asked me`,`${sp.n} wanted to know`]);fh=esc(frame)}
  else{frame=chance(.5)?`${sp.n} said`:`${sp.n} told me`;fh=esc(frame)+' <i>(that)</i>'}
  rules.unshift(`${T.n} → ${T.to}`);
  if(tm&&tm[1])rules.push(`${tm[0]} → ${tm[1][0]}`);
 }
 if(chg.some(c=>c[2]==='p'))rules.push('Pronouns & possessives');
 if(chg.some(c=>c[2]==='here'))rules.push('here → there');
 if(chg.some(c=>c[2]==='this'))rules.push('this → that');
 const model=jn(...segs.map(s=>s.a[0]));
 const also=segs.filter(s=>s.a.length>1).map(s=>s.a.join(' / '));
 if(alts)also.push(jn(...alts.map(s=>s.a[0])));
 return{ty,who:sp.n,d:direct,frame,fh,model,mh:segsHtml(segs),acc:alts?expand(segs,alts):expand(segs),rules,also:also.join(' · '),chg:chg.map(c=>c[0]+' → '+c[1])};
}
function rsGen(n,types){const seen=new Set(),out=[];let g=0;while(out.length<n&&g++<n*60){const it=mkItem(types);if(it&&!seen.has(it.d)){seen.add(it.d);out.push(it)}}return out}
function rsMatch(it,raw){const fn=norm(it.frame);let u=norm(raw);
 const vs=/'d\b/.test(u)?[u.replace(/'d\b/g,' had'),u.replace(/'d\b/g,' would')]:[u];
 return vs.some(x=>{x=x.replace(/\s+/g,' ').trim();if(x.startsWith(fn+' '))x=norm(x.slice(fn.length+1));return it.acc.includes(x)})}
const RST={s:["Statements","“I'm ill” → she said she was ill"],q:['Questions','asked me if / where…'],c:['Commands & requests','told me (not) to…']};
let rsTypes={s:true,q:true,c:true},rsN=20,R=null,rsSample=null;
(async()=>{try{const c=window.claude;if(c&&c.use)rsSample=await c.use('sample')}catch(e){rsSample=null}})();
function rsSub(v){for(const s of ['rsHome','rsTest','rsDone'])$(s).hidden=s!==v}
function rsRenderHome(){
 $('rsTypes').innerHTML=Object.entries(RST).map(([k,[n,s]])=>`<button class="chip" style="--c:var(--rs);--fg:#fff" data-k="${k}" aria-pressed="${rsTypes[k]}"><b>${n}</b><span>${esc(s)}</span></button>`).join('');
 $('rsSizes').innerHTML=[10,20,30].map(n=>`<button data-s="${n}" aria-pressed="${rsN===n}">${n}</button>`).join('');
 const on=Object.keys(rsTypes).filter(k=>rsTypes[k]);
 $('rsStart').disabled=!on.length;$('rsStart').textContent=on.length?`Start · ${rsN} new sentences`:'Pick at least one type';
 const m={};for(const t of window.__c1.tests()){if(t.kind!=='rs')continue;for(const [r,n] of Object.entries(t.rseen||{}))(m[r]=m[r]||[0,0])[1]+=n;for(const [r,n] of Object.entries(t.rfail||{}))(m[r]=m[r]||[0,0])[0]+=n}
 const w=Object.entries(m).filter(([,[f]])=>f>0).sort((a,b)=>b[1][0]/b[1][1]-a[1][0]/a[1][1]||b[1][0]-a[1][0]).slice(0,10);
 $('rsWeakBox').hidden=!w.length;$('rsWeak').innerHTML=w.map(([r,[f,s]])=>`<span class="tag" style="--c:var(--rs)">${esc(r)}<em>${f}/${s}</em></span>`).join('');
}
$('rsTypes').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;rsTypes[b.dataset.k]=!rsTypes[b.dataset.k];rsRenderHome()};
$('rsSizes').onclick=e=>{const b=e.target.closest('button');if(!b)return;rsN=+b.dataset.s;rsRenderHome()};
$('rsStart').onclick=()=>rsBegin(rsGen(rsN,Object.keys(rsTypes).filter(k=>rsTypes[k])),'rsset');
function rsBegin(items,scope){R={id:'t'+Date.now(),scope,at:Date.now(),items,i:0,ok:0,ko:0,done:false,fails:[],rseen:{},rfail:{},types:[...new Set(items.map(x=>x.ty))]};rsSub('rsTest');rsShow()}
function rsBar(){const n=R.items.length;$('rsCount').textContent=`${R.i+(R.done?1:0)}/${n}`;$('rsBarH').style.width=R.ok/n*100+'%';$('rsBarM').style.width=R.ko/n*100+'%'}
function rsShow(){const it=R.items[R.i];R.done=false;R.ans='';rsBar();
 $('rsKind').textContent=RST[it.ty][0];$('rsNum').textContent=R.i+1;
 $('rsD').innerHTML=`<span class="who">${esc(it.who)} says</span>${esc(it.d)}`;
 $('rsFrame').innerHTML=it.fh+' …';
 const inp=$('rsIn');inp.value='';inp.className='rsin';inp.disabled=false;$('rsBtns').hidden=false;$('rsFb').hidden=true;
 $('rsCard').animate([{transform:'translateY(14px)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.2,1.2,.4,1)'});
 setTimeout(()=>{try{inp.focus({preventScroll:true})}catch(e){}},40)}
function rsCheck(pass){
 if(!R||R.done)return;const it=R.items[R.i],raw=$('rsIn').value.trim();if(!pass&&!raw)return;
 const ok=!pass&&rsMatch(it,raw);
 R.done=true;R.ans=pass?'':raw;ok?R.ok++:R.ko++;
 for(const r of it.rules){R.rseen[r]=(R.rseen[r]||0)+1;if(!ok)R.rfail[r]=(R.rfail[r]||0)+1}
 if(!ok)R.fails.push({...it,you:R.ans});
 rsBar();rsFeedback(ok,it)}
function rsFeedback(ok,it){
 const inp=$('rsIn');inp.disabled=true;inp.className='rsin '+(ok?'good':'bad');$('rsBtns').hidden=true;
 const fb=$('rsFb');fb.hidden=false;fb.className='fb '+(ok?'ok':'ko');
 fb.innerHTML=`<div class="verdict ${ok?'ok':'ko'}" id="rsVerd">${ok?'CORRECT':'INCORRECT'}</div>
 ${ok?'':`<p class="yours">${R.ans?`You wrote: <s>${esc(R.ans)}</s>`:'No answer given'}</p>`}
 <p class="lbl">${ok?'Model answer':'Correct answer'}</p><div class="model">${esc(it.frame)} ${it.mh}</div>
 ${it.also?`<p class="meta">Also accepted: ${esc(it.also)}</p>`:''}
 <div class="chg">${it.rules.map(r=>`<span>${esc(r)}</span>`).join('')}</div>
 <div id="rsClaude"></div>
 <div class="row" style="margin-top:14px"><button class="btn primary" id="rsNext">${R.i+1<R.items.length?'Next':'See result'}</button>${!ok&&R.ans&&rsSample?'<button class="btn" id="rsAsk">Ask Claude: is mine also right?</button>':''}</div>`;
 $('rsNext').onclick=rsNext;const a=$('rsAsk');if(a)a.onclick=()=>rsAsk(it);
 setTimeout(()=>{try{$('rsNext').focus({preventScroll:true})}catch(e){}},30)}
async function rsAsk(it){
 const box=$('rsClaude'),btn=$('rsAsk');if(!btn)return;btn.disabled=true;btn.textContent='Asking Claude…';
 const prompt=`You are marking a Cambridge C1 English reported speech exercise.
Direct speech (said by ${it.who} to the learner): ${it.d}
The learner had to complete this report: "${it.frame} ..."
Model answer: "${it.frame} ${it.model}"
Learner's answer: "${it.frame} ${R.ans}"
Decide whether the learner's answer is grammatically correct AND an acceptable report of the direct speech under standard C1 exam conventions (tense backshift, pronoun and time/place changes, statement word order in reported questions). Optional variations such as omitting "that", if/whether, "the next day"/"the following day", or a justified no-backshift are acceptable. Ignore capitalisation and punctuation. A spelling mistake in a key word makes it incorrect.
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
   $('rsIn').className='rsin good';$('rsFb').className='fb ok';const vd=$('rsVerd');vd.className='verdict ok';vd.textContent='CORRECT (checked by Claude)';rsBar()}
 }catch(e){
  if(e&&e.code==='not_granted'){rsSample=null;btn.remove();box.innerHTML='<p class="meta">Claude checks are not available here.</p>';return}
  box.innerHTML=`<p class="meta">Claude couldn't check it right now${e&&e.code==='rate_limited'?' (too many requests, wait a moment)':''}.</p>`;btn.disabled=false;btn.textContent='Ask Claude: is mine also right?'}}
function rsNext(){if(!R||!R.done)return;R.i++;R.done=false;if(R.i>=R.items.length)rsFinish(true);else rsShow()}
$('rsIn').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();rsCheck(false)}});
$('rsCheck').onclick=()=>rsCheck(false);$('rsPass').onclick=()=>rsCheck(true);
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||$('vRS').hidden||!R||!R.done||e.target.tagName==='BUTTON')return;e.preventDefault();rsNext()});
$('rsQuit').onclick=()=>{if(!R)return;if(!R.i&&!R.done){R=null;rsRenderHome();rsSub('rsHome');return}rsFinish(false)};
function rsFinish(complete){
 const r=R;R=null;const done=r.i+(r.done?1:0);
 const rec={id:r.id,kind:'rs',scope:r.scope,at:r.at,cats:r.types,total:r.items.length,done,ok:r.ok,ko:r.ko,ms:Date.now()-r.at,complete,failed:[],wrong:{},seen:[],
  fails:r.fails.map(x=>({d:x.d,who:x.who,a:x.frame+' '+x.model,you:x.you})),rseen:r.rseen,rfail:r.rfail};
 if(done)saveTest(rec);
 const pct=done?Math.round(rec.ok/done*100):0;
 $('rsDoneLbl').textContent=`Reported speech · ${complete?'Finished':'Saved as unfinished'}`;
 $('rsStats').innerHTML=`<div><b style="color:var(--hit)">${rec.ok}</b><span>Right</span></div><div><b style="color:var(--miss)">${rec.ko}</b><span>Wrong</span></div><div><b>${fmtTime(rec.ms)}</b><span>Time</span></div>`;
 $('rsFails').innerHTML=rsFailHtml(rec);$('rsFailBox').hidden=!r.fails.length;
 $('rsRetry').hidden=!r.fails.length;$('rsRetry').textContent=`Review missed sentences (${r.fails.length})`;
 $('rsRetry').onclick=()=>rsBegin(shuffle(r.fails.map(({you,...x})=>x)),'rsreview');
 rsSub('rsDone');
 const el=$('rsScore'),t0=performance.now();const tick=now=>{const p=Math.min((now-t0)/900,1);el.textContent=Math.round(pct*(1-Math.pow(1-p,3)))+'%';if(p<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)}
function rsFailHtml(t){return (t.fails||[]).map(f=>`<div class="rsf"><div>${esc(f.who)}: ${esc(f.d)}</div><div class="meta">${f.you?`<s>${esc(f.you)}</s> → `:''}<b>${esc(f.a)}</b></div></div>`).join('')}
$('rsBack').onclick=()=>{rsRenderHome();rsSub('rsHome')};
$('tabRS').onclick=()=>{if(!R){rsRenderHome();rsSub('rsHome')}show('vRS')};

(()=>{const n=document.getElementById('rsNote');if(n)n.textContent=`Each sentence is built at random from ${VB.length} verb phrases (most with several possible objects), 13 tenses and modals, time and place expressions, ${SUBJ.length} subjects and ${SPK.length} speakers, so you get a fresh mix every time instead of a list to memorise. Type only what comes after the reporting verb; in the report, "me" is you. If your answer doesn't match but you think it's right, Claude can check it.`})();
window.__rs={failHtml:rsFailHtml,home:rsRenderHome};
}
