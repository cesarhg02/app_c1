{
const {$,esc,shuffle,fmtTime,saveTest,show}=window.__c1;
/* ================= No / none / not ================= */
const W3=['no','none','not'];
const RULES={
 nn:{t:'no + noun',c:'var(--n)',d:'No goes straight before a noun, with or without an adjective. It replaces a / any, so you never say “not idea” or “not great aptitude”.',ex:'no idea · no great aptitude · He’s no expert · no two people'},
 nc:{t:'no + comparative',c:'var(--a)',d:'No goes before comparatives and in a few fixed forms with them.',ex:'no longer · no sooner … than · no bigger than'},
 nv:{t:'not + verb',c:'var(--v)',d:'Not makes verbs negative, including infinitives and -ing forms, and it stands in for a whole clause in short answers.',ex:'tend not to · decided not to · not knowing · I hope not · whether or not'},
 na:{t:'not + adjective / adverb',c:'var(--rs)',d:'Not goes before adjectives, adverbs and phrases like as … as or at all.',ex:'not easy · not as difficult as · not at all · not very'},
 nq:{t:'not + a / quantifier',c:'var(--pv)',d:'Not goes before a / an and before quantifiers. It also starts some inversions.',ex:'not an expert · not a single · not many · not much · not all · not enough · not only · not until'},
 no:{t:'none',c:'var(--cl)',d:'None means “not any” or “not one”. It stands alone as a pronoun, or goes with of + the / my / them… before a plural OR an uncountable noun. It never goes straight before a noun.',ex:'none of my friends · none of the information · there was none left · “None.”'}};
/* answer | rule | sentence (__ = gap) | wrong word for “Spot the mistake” (default no→not, not→no, none→no) | x = keep out of “Spot the mistake” (the swap would still be correct) */
const RAW=`
no¦nn¦There's __ point in [arguing with|trying to persuade|talking to] {So} once {s~have} made up {P} mind.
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
no¦nn¦__ one [answered the phone|came to the meeting|replied to my message] when I [called|wrote].¦¦x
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
no¦nc¦The new [flat|office|car] is __ bigger than the old one, despite what [the agent|the salesman] said.¦¦x
no¦nc¦{S} {~be} __ less talented than {P} [older sister|brother|cousin].¦¦x¦sg
no¦nc¦{S} can __ longer afford to [live in the city centre|eat out every week|run a car].
no¦nc¦__ sooner had the [film|meeting|concert] started than the [lights went out|fire alarm went off].
no¦nc¦The [hotel|restaurant] was __ better than the one we stayed in last year.¦¦x
no¦nc¦{S~be} __ longer [interested in the project|angry with you|in charge of the team].
not¦nv¦{S~be} a great [listener|colleague|friend], but {s} {~tend} __ to [show {P} feelings|say what {s} {~think}|ask for help].¦¦¦sg
not¦nv¦{S} decided __ to [tell {X} about the accident|go to the party|take the job|buy the flat].
not¦nv¦__ knowing anyone at the [party|conference|wedding], {S} left early.
not¦nv¦Please try __ to be late [tomorrow|for the meeting|again].
not¦nv¦{N} asked me __ to [mention it to anyone|tell {Np} parents|call after ten].
not¦nv¦I'd rather __ [talk about it|go out tonight|discuss this now], if you don't mind.
not¦nv¦[You'd|We'd|{N}'d] better __ [forget the tickets|be late again|tell anyone].
not¦nv¦Whether you like it or __, the meeting is at [eight|nine|half past seven].¦¦x
not¦nv¦"Will it [rain|snow] tomorrow?" "I hope __."
not¦nv¦"Is {N} coming to the [dinner|party|meeting]?" "I'm afraid __."
not¦nv¦It's important __ to [panic|give up|rush] [in situations like this|when things go wrong].
not¦nv¦{N} pretended __ to [have seen me|know the answer|hear us].
not¦nv¦{S} promised __ to tell anyone about [the surprise party|the plan|what happened].
not¦nv¦{S} told {X} __ to [touch anything|worry about it|wait up].
not¦nv¦{S} {~seem} __ to [understand the question|care about the result|remember me].
not¦nv¦"Do you think {N} will come?" "Probably __."
not¦nv¦{S} warned us __ to [drink the tap water|walk home alone|park there].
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
not¦nq¦{S~have} got __ much time, so let's be quick.
not¦nq¦__ all the candidates passed the first round.
not¦nq¦__ every student can afford to study abroad.
not¦nq¦There's __ enough room for everyone in the [car|flat|lift].
not¦nq¦__ only did {S} lose {P} job, but {P} car was stolen too.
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
none¦no¦"Any questions?" "__, thanks."¦no
none¦no¦We needed [milk|petrol|change], but there was __ [at home|in the station|in the till].`;
const DEFW={no:'not',not:'no',none:'no'};
const L=window.__lex;
const BANK=RAW.trim().split('\n').map((l,i)=>{const [a,r,s,w,f,g]=l.split('¦');return{id:'n'+i,a,r,s,w:w||DEFW[a],x:f==='x',sg:g==='sg'}});
const pick=b=>{for(let i=0;i<30;i++){const S=L.person();if(!b.sg||!/p$/.test(S.p))return S}return{...L.PRON.she}};
const fill=b=>({...b,s:L.render(b.s,{S:pick(b)}).s});
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const atStart=s=>/^["“]?__/.test(s);
const fit=(it,w)=>atStart(it.s)?cap(w):w;
function nnGen(n,m){
 const base=BANK.filter(b=>m!=='spot'||!b.x);let pool=[];while(pool.length<n)pool=pool.concat(shuffle(base.slice()));pool=pool.slice(0,n).map(fill);
 return pool.map(b=>{if(m!=='spot')return{...b,lab:RULES[b.r].t};const ok=Math.random()<.3;return{...b,lab:RULES[b.r].t,ok,shown:ok?b.a:b.w}})}
const sentHtml=(it,fill,cls)=>{const [l,r]=it.s.split('__');return esc(l)+(fill==null?'<span class="gap on"></span>':`<span class="${cls}">${esc(fit(it,fill))}</span>`)+esc(r)};
const plain=(it,w)=>it.s.replace('__',w==null?'____':fit(it,w));

/* ---------- interface ---------- */
const root=$('vNN');
root.innerHTML=`<div id="nnHome">
 <div class="panel">
  <p class="lbl">Mode</p>
  <div class="modes" id="nnModes"><button class="mode" data-m="pick"><b>Fill the gap</b><span>Choose no, none or not</span></button><button class="mode" data-m="spot"><b>Spot the mistake</b><span>Is the underlined word right? If not, fix it</span></button></div>
  <p class="lbl">How many sentences</p><div class="sizes" id="nnSizes"></div>
  <button class="btn primary" id="nnStart" style="width:100%">Start</button>
  <p class="note" id="nnNote"></p>
 </div>
 <div class="section" id="nnWeakBox" hidden><h2>Rules you miss most</h2><div class="weak" id="nnWeak"></div></div>
 <div class="section"><h2>The rules</h2><div class="nnrules" id="nnRules"></div></div>
</div>
<div id="nnTest" hidden>
 <div class="top rs-top"><button class="btn" id="nnQuit" style="min-height:40px;padding:0 14px">Stop</button><div class="bar"><i class="h" id="nnBarH"></i><i class="m" id="nnBarM"></i></div><span class="count" id="nnCount">0/0</span></div>
 <div class="panel rscard" id="nnCard">
  <div class="kind"><span id="nnKind"></span><span id="nnNum"></span></div>
  <div class="rsd" id="nnD"></div>
  <div class="clpick" id="nnPick"></div>
  <div id="nnFb" hidden></div>
 </div>
</div>
<div id="nnDone" hidden><div class="panel">
 <p class="lbl" id="nnDoneLbl">Result</p><div class="score" id="nnScore">0%</div><div class="stats" id="nnStats"></div>
 <div id="nnFailBox"><p class="lbl">To review</p><div id="nnFails"></div></div>
 <div class="row" style="margin-top:20px"><button class="btn primary" id="nnRetry">Review missed sentences</button><button class="btn" id="nnBack">Back to start</button></div>
</div></div>`;
$('nnRules').innerHTML=Object.values(RULES).map(r=>`<div class="nnrule" style="--c:${r.c}"><b>${esc(r.t)}</b><p>${esc(r.d)}</p><span>${esc(r.ex)}</span></div>`).join('');
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let mode=lsGet('nn-mode')==='spot'?'spot':'pick',N=20,R=null;
const MN={pick:'Fill the gap',spot:'Spot the mistake'};
const sub=v=>{for(const s of ['nnHome','nnTest','nnDone'])$(s).hidden=s!==v};
function home(){
 for(const b of $('nnModes').children)b.setAttribute('aria-pressed',b.dataset.m===mode);
 $('nnSizes').innerHTML=[10,20,30].map(n=>`<button data-s="${n}" aria-pressed="${N===n}">${n}</button>`).join('');
 $('nnStart').textContent=`Start ${MN[mode]} · ${N} sentences`;
 $('nnNote').textContent=`${BANK.length} sentence patterns, each filled in with different people, places and details every time. `+(mode==='pick'
  ?'Choose the word that goes in the gap (keys 1, 2, 3 work too). The card then tells you which rule applies.'
  :'Like the exam-style correction task: about a third of the sentences are already right. Choose Correct, or the word that should replace the underlined one.');
 const m={};for(const t of window.__c1.tests()){if(t.kind!=='nn')continue;for(const [r,n] of Object.entries(t.rseen||{}))(m[r]=m[r]||[0,0])[1]+=n;for(const [r,n] of Object.entries(t.rfail||{}))(m[r]=m[r]||[0,0])[0]+=n}
 const w=Object.entries(m).filter(([,[f]])=>f>0).sort((a,b)=>b[1][0]/b[1][1]-a[1][0]/a[1][1]||b[1][0]-a[1][0]);
 $('nnWeakBox').hidden=!w.length;$('nnWeak').innerHTML=w.map(([r,[f,s]])=>{const k=Object.keys(RULES).find(k=>RULES[k].t===r);return `<span class="tag" style="--c:${k?RULES[k].c:'var(--ink)'}">${esc(r)}<em>${f}/${s}</em></span>`}).join('');
}
$('nnModes').onclick=e=>{const b=e.target.closest('.mode');if(!b)return;mode=b.dataset.m;lsSet('nn-mode',mode);home()};
$('nnSizes').onclick=e=>{const b=e.target.closest('button');if(!b)return;N=+b.dataset.s;home()};
$('nnStart').onclick=()=>begin(nnGen(N,mode),mode==='pick'?'nnpick':'nnspot',mode);
function begin(items,scope,m){R={id:'t'+Date.now(),scope,mode:m,at:Date.now(),items,i:0,ok:0,ko:0,done:false,fails:[],rseen:{},rfail:{}};sub('nnTest');card()}
function bar(){const n=R.items.length;$('nnCount').textContent=`${R.i+(R.done?1:0)}/${n}`;$('nnBarH').style.width=R.ok/n*100+'%';$('nnBarM').style.width=R.ko/n*100+'%'}
function opts(it){return R.mode==='pick'?W3.map(w=>({v:w,t:w})):[{v:'ok',t:'Correct'},...W3.filter(w=>w!==it.shown).map(w=>({v:w,t:'→ '+w}))]}
function card(){const it=R.items[R.i];R.done=false;bar();
 $('nnKind').textContent=R.mode==='pick'?'No, none or not?':'Correct, or change the underlined word?';$('nnNum').textContent=R.i+1;
 $('nnD').innerHTML='“'+(R.mode==='pick'?sentHtml(it):sentHtml(it,it.shown,'uw'))+'”';
 $('nnPick').innerHTML=opts(it).map((o,i)=>`<button class="opt" data-v="${o.v}">${esc(o.t)}</button>`).join('');
 $('nnFb').hidden=true;
 $('nnCard').animate([{transform:'translateY(14px)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.2,1.2,.4,1)'})}
const right=it=>R.mode==='pick'?it.a:(it.ok?'ok':it.a);
const label=(it,v)=>v==='ok'?'Correct':v;
function check(v,btn){
 if(!R||R.done)return;const it=R.items[R.i],want=right(it),ok=v===want;
 R.done=true;ok?R.ok++:R.ko++;R.rseen[it.lab]=(R.rseen[it.lab]||0)+1;
 if(!ok){R.rfail[it.lab]=(R.rfail[it.lab]||0)+1;R.fails.push({...it,you:label(it,v)})}
 for(const b of $('nnPick').children){b.disabled=true;if(b.dataset.v===want)b.classList.add('should')}if(btn)btn.classList.add(ok?'good':'bad');
 bar();fb(ok,it,v)}
function fb(ok,it,v){
 const rule=RULES[it.r];
 $('nnD').innerHTML='“'+sentHtml(it,it.a,'fill clfill')+'”';
 const f=$('nnFb');f.hidden=false;f.className='fb '+(ok?'ok':'ko');
 const what=R.mode==='spot'?(it.ok?`The sentence was already correct.`:`“${esc(fit(it,it.shown))}” was wrong: it should be “${esc(fit(it,it.a))}”.`):'';
 f.innerHTML=`<div class="verdict ${ok?'ok':'ko'}">${ok?'CORRECT':'INCORRECT'}</div>
 ${ok?'':`<p class="yours">You chose: <s>${esc(label(it,v))}</s></p>`}
 ${what?`<p class="yours">${what}</p>`:''}
 <div class="claude" style="border-left-color:${rule.c}"><b>${esc(rule.t)}.</b> ${esc(rule.d)}</div>
 <div class="row" style="margin-top:14px"><button class="btn primary" id="nnNext">${R.i+1<R.items.length?'Next':'See result'}</button></div>`;
 $('nnNext').onclick=next;setTimeout(()=>{try{$('nnNext').focus({preventScroll:true})}catch(e){}},30)}
function next(){if(!R||!R.done)return;R.i++;R.done=false;if(R.i>=R.items.length)finish(true);else card()}
$('nnPick').onclick=e=>{const b=e.target.closest('.opt');if(b&&!b.disabled)check(b.dataset.v,b)};
document.addEventListener('keydown',e=>{if($('vNN').hidden||!R||$('nnTest').hidden)return;
 if(e.key==='Enter'&&R.done&&e.target.tagName!=='BUTTON'){e.preventDefault();next();return}
 if(!R.done&&['1','2','3'].includes(e.key)){const b=$('nnPick').children[+e.key-1];if(b)check(b.dataset.v,b)}});
$('nnQuit').onclick=()=>{if(!R)return;if(!R.i&&!R.done){R=null;home();sub('nnHome');return}finish(false)};
function failHtml(t){return (t.fails||[]).map(f=>`<div class="rsf"><div>${esc(f.s)}</div><div class="meta">${f.you?`<s>${esc(f.you)}</s> → `:''}<b>${esc(f.a)}</b> · ${esc(f.lab)}</div></div>`).join('')}
function finish(complete){
 const r=R;R=null;const done=r.i+(r.done?1:0);
 const rec={id:r.id,kind:'nn',scope:r.scope,at:r.at,cats:[],total:r.items.length,done,ok:r.ok,ko:r.ko,ms:Date.now()-r.at,complete,failed:[],wrong:{},seen:[],
  fails:r.fails.map(x=>({s:r.mode==='spot'?plain(x,x.shown):plain(x),a:r.mode==='spot'?(x.ok?'Correct':`${x.shown} → ${x.a}`):x.a,lab:x.lab,you:x.you})),rseen:r.rseen,rfail:r.rfail};
 if(done)saveTest(rec);
 const pct=done?Math.round(rec.ok/done*100):0;
 $('nnDoneLbl').textContent=`No / none / not · ${MN[r.mode]} · ${complete?'Finished':'Saved as unfinished'}`;
 $('nnStats').innerHTML=`<div><b style="color:var(--hit)">${rec.ok}</b><span>Right</span></div><div><b style="color:var(--miss)">${rec.ko}</b><span>Wrong</span></div><div><b>${fmtTime(rec.ms)}</b><span>Time</span></div>`;
 $('nnFails').innerHTML=failHtml(rec);$('nnFailBox').hidden=!r.fails.length;
 $('nnRetry').hidden=!r.fails.length;$('nnRetry').textContent=`Review missed sentences (${r.fails.length})`;
 $('nnRetry').onclick=()=>begin(shuffle(r.fails.map(({you,...x})=>x)),'nnreview',r.mode);
 sub('nnDone');
 const el=$('nnScore'),t0=performance.now();const tick=now=>{const p=Math.min((now-t0)/900,1);el.textContent=Math.round(pct*(1-Math.pow(1-p,3)))+'%';if(p<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)}
$('nnBack').onclick=()=>{home();sub('nnHome')};
$('tabNN').onclick=()=>{if(!R){home();sub('nnHome')}show('vNN')};
window.__nn={failHtml,home,_bank:BANK,_gen:nnGen};
}
