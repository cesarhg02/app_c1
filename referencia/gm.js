{
const {$,esc,shuffle,fmtTime,saveTest,show}=window.__c1;
const rnd=a=>a[Math.random()*a.length|0],chance=p=>Math.random()<p,cap=s=>s.charAt(0).toUpperCase()+s.slice(1),jn=(...a)=>a.filter(Boolean).join(' ');
const VF={give:['give','gives','gave','given','giving'],make:['make','makes','made','made','making']};
const VC={give:'var(--n)',make:'var(--v)'};
const RAW=`
give/make ¦ give / make a speech ¦ Pie ¦ w ¦ a speech at [{P} sister's wedding|the conference|the opening ceremony|the graduation|the farewell party] ; [a short|a moving|an emotional|a funny|a long] speech ; a speech [about climate change|on the future of work]
give ¦ give a lecture ¦ ocie ¦ w ¦ a lecture on [renewable energy|medieval history|machine learning|urban design] ; [a guest|an online|a public] lecture [at the university|in Geneva|to first-year students]
give ¦ give a talk ¦ oie ¦ w ¦ a [short|quick|fascinating|ten-minute] talk about {P} [work|research|travels|start-up] ; a talk [to the new staff|at the school|at the library]
give ¦ give a performance ¦ P ¦ the band:n,the actors:p,the orchestra:n,the young pianist:?,the cast:n,the singer:?,the dancers:p ¦ [an amazing|a brilliant|a disappointing|a moving|an outstanding] performance[ at the festival| in Vienna| at the opening night|] ; =[The band|The lead actor|The orchestra|The young pianist] {V2} the performance of a lifetime.
give/make ¦ give / make a presentation ¦ ociey ¦ w ¦ a presentation to [the board|the clients|the whole class|the investors] ; a presentation [on the results|about the new product|on sales figures] ; [a short|a clear|a great] presentation
give ¦ give someone information ¦ oir ¦ h ¦ {X} [all the necessary|some useful|the wrong|more] information [about the course|on the trip|about the job] ; @o:the_website:n,the_receptionist:?,the_guide:?,the_leaflet:n the customers [all the|some useful] information they need
give ¦ give someone details ¦ oir ¦ h ¦ {X} the details of [the flight|the meeting|the new contract|the party] ; {X} [more|full|further] details [about the job|about the offer] ; =Could you {V0} me your contact details, please?
give ¦ give someone advice ¦ ohir ¦ h ¦ {X} [some useful|good|bad|excellent|practical] advice [about the course|on how to save money|about {Xp} career|on the interview] ; =Can I {V0} you a piece of advice? ; ={S} always {Vs} {X} the same advice: [don't panic|save your money|trust yourself].
give ¦ give instructions ¦ oi ¦ w ¦ {X} [very clear|detailed|simple|strict] instructions [on what to do|for the exam|about the new machine] ; @o:the_manager:?,our_boss:?,the_teacher:?,the_pilot:? the passengers instructions to stay in their seats
give ¦ give someone a chance ¦ oi ¦ h ¦ {X} [another|a second|a fair|one more] chance ; {P} team [another|a second] chance ; =Why won't you {V0} me a chance to explain? ; ={S} never {Vs} anyone a chance to speak.
give ¦ give someone an opportunity ¦ oi ¦ h ¦ {X} the opportunity to [ask questions|work abroad|try again|meet the team] ; @o:the_job:n,the_course:n,this_trip:n,the_scholarship:n {X} [a great|a unique|the] opportunity to [learn new skills|travel|meet new people]
give ¦ give someone a refund ¦ oi ¦ ow ¦ {X} a [full|partial] refund ; @o:o the customers a full refund ; =The shop refused to {V0} me a refund.
give ¦ give someone their money back ¦ oi ¦ o ¦ the customers their money back ; =They {V2} us our money back [without any questions|in the end]. ; =If you're not happy, we'll {V0} you your money back.
give ¦ give someone a call ¦ oir ¦ h ¦ {X} a call [when {s~be} free|later|tomorrow] ; the [plumber|bank|landlord|dentist] a call ; =I'll {V0} you a call [when I land|after the meeting|tonight].
give ¦ give someone the impression ¦ P ¦ h ¦ =[She|He|The manager|The receptionist] {V2} me the impression that [she wasn't interested|he didn't care|they were in a hurry]. ; =[His tone of voice|The email|Her smile|The way he spoke] {V2} the impression that [he didn't care|everything was fine|she was angry]. ; =I don't want to {V0} the wrong impression.
give ¦ give something a miss ¦ - ¦ h ¦ =I think I'll {V0} [the party|dessert|the gym|the meeting] a miss [this year|tonight|today]. ; ={S~have} decided to {V0} the [concert|conference|trip] a miss. ; =We {V2} the museum a miss because of the queue.
give ¦ give someone a hand ¦ ocir ¦ h ¦ {X} a hand with [the shopping|the move|{Xp} homework|the boxes|the cooking] ; {P} neighbour a hand [in the garden|with the shopping] ; =Could you {V0} me a hand with these bags?
give ¦ give an example ¦ oir ¦ h ¦ an example [to explain the rule|of a good answer|from {P} own experience] ; [a clear|a good|a real-life] example ; =Can you {V0} me an example?
give ¦ give permission ¦ oi ¦ h ¦ =[Her parents|My boss|The teacher|The landlord] won't {V0} [me|her|us|them] permission to [go to the festival|leave early|keep a dog|use the car]. ; =[The council|The school] {V2} us permission to [build an extension|use the hall|film there]. ; ={S~have} {V3} {X} permission to [use the car|borrow the laptop|stay out late].
give ¦ give birth ¦ - ¦ h ¦ ={S} {V2} birth to [twins|a baby girl|a healthy baby boy] [last week|in March|on Christmas Day]. ; =[My aunt|Our neighbour|The panda at the zoo|My cousin] has just {V3} birth[ to twins| to a baby girl|]. ; =She's due to {V0} birth [next month|in June].
give ¦ give someone a lift ¦ ocir ¦ h ¦ {X} a lift [to the station|home|to the airport|into town] ; {P} colleague a lift to work ; =Do you want me to {V0} you a lift?
give ¦ give priority to ¦ hi ¦ o ¦ priority to [safety|older patients|families with children|public transport] ; =We should {V0} priority to [the most urgent cases|the people who need it most].
give ¦ give way ¦ - ¦ h ¦ =[Drivers|Cyclists|You] must {V0} way to pedestrians [at this crossing|on the zebra crossing]. ; =The old bridge finally {V2} way under the weight of the lorry. ; =[He|She|The driver] didn't {V0} way and hit another car. ; =Always {V0} way to traffic coming from the right.
give ¦ give rise to ¦ - ¦ h ¦ =The decision has {V3} rise to [a lot of criticism|several complaints|a heated debate]. ; =[The new law|The price increase|His comments] {V2} rise to [protests|a lot of anger|serious concerns]. ; =This could {V0} rise to [problems|misunderstandings] later on.
give ¦ give it a try ¦ - ¦ h ¦ =Why don't you {V0} it a try? You might like it. ; =I've never been skiing, but I'm happy to {V0} it a try. ; ={S} {V2} it a try[ last summer| once|] and loved it. ; =Go on, {V0} it a try!
give ¦ give feedback ¦ ohir ¦ w ¦ {X} [detailed|useful|honest|positive] feedback on [{Xp} essay|the presentation|the project] ; @o:the_tutor:?,our_teacher:?,the_coach:?,the_manager:? the students feedback on their essays
give ¦ give a reason ¦ - ¦ h ¦ ={S} left the company without {V4} a reason. ; =Can you {V0} me one good reason [why I should stay|to believe you]? ; ={S} {V2} no reason for [cancelling|being late|leaving early]. ; =They didn't {V0} any reason for the delay.
give ¦ give a warning ¦ oi ¦ h ¦ =The police {V2} drivers a warning about [the ice|the fog|the roadworks] [yesterday|this morning]. ; =The referee {V2} him a final warning. ; ={S~have} {V3} {X} a [last|final|clear] warning.
give ¦ give an answer ¦ oi ¦ h ¦ =Can you {V0} me an answer by [Friday|tomorrow|the end of the week]? ; ={S} {V2} a [clear|vague|honest|quick] answer to [every question|the journalist]. ; ={S~have} still not {V3} us an answer.
give ¦ give evidence ¦ oP ¦ the witness:?,the doctor:?,a police officer:?,the neighbour:?,two witnesses:p ¦ evidence [in court|at the trial|against the accused]
give ¦ give someone a ring ¦ - ¦ h ¦ =I'll {V0} you a ring when I get to [the hotel|the station|work]. ; =Why don't you {V0} {X} a ring? ; ={S} {V2} me a ring [last night|this morning] to say hello.
give ¦ give a demonstration ¦ oi ¦ w ¦ a demonstration of [the new software|how the machine works|the app] ; [a quick|a live|a short] demonstration [for the clients|at the trade fair]
give ¦ give a party ¦ oi ¦ h ¦ a party for {P} [birthday|parents' anniversary|leaving do] ; a [big|small|surprise] party [at the weekend|in the garden]
give ¦ give someone a hard time ¦ - ¦ h ¦ =My boss is {V4} me a hard time about [the report|the deadline|being late]. ; =[The journalists|The other kids|The customers] {V2} {X} a really hard time. ; =Don't {V0} {X} a hard time, it wasn't {Xp} fault.
give ¦ give someone credit ¦ - ¦ h ¦ =You have to {V0} her credit for trying. ; =Nobody {V2} {X} any credit for the idea. ; =I'll {V0} you credit: [that was a clever solution|you handled it well].
make ¦ make an apology ¦ Pi ¦ h ¦ @Pi:o [a public|a formal|an official] apology [to the customers|to the passengers|for the delay] ; an apology to {X} [for being rude|for the misunderstanding|for shouting] ; @Pie a [full|sincere] apology
make ¦ make a comment ¦ Pi ¦ h ¦ a [rude|funny|nasty|positive] comment about [the new logo|{Xp} haircut|the price|the plan] ; [some|a few] comments on [the design|{Xp} essay|the first draft]
make ¦ make a recommendation ¦ oi ¦ ow ¦ a recommendation to [the board|the committee|the government] ; [a clear|several|a strong] recommendation[s] 
make ¦ make a suggestion ¦ oir ¦ h ¦ a suggestion [about the menu|to save money|for the weekend|about where to eat] ; [a useful|a good|an interesting|a sensible] suggestion ; =Can I {V0} a suggestion?
make ¦ make a phone call ¦ ocry ¦ h ¦ a [quick|short|long|work] phone call ; a phone call to [{P} bank|the hotel|{X}|the insurance company]
make ¦ make an impression on someone ¦ P ¦ h ¦ a [great|good|bad|terrible|lasting] impression on [the interviewers|{P} new boss|everyone|{X}] ; quite an impression on [the audience|the judges]
make ¦ make time for someone ¦ hi ¦ h ¦ time for [{P} family|{P} friends|{X}|{P} kids] ; =They're both very thoughtful and always {V0} time for me. ; =However busy {s} {~be}, {S} always {Vs} time for {X}.
make ¦ make a complaint ¦ oiey ¦ h ¦ a complaint about [the service|the noise|the food|the delay|the room] ; a [formal|written|serious] complaint to [the manager|the airline|the council|the landlord]
make ¦ make a decision ¦ ociey ¦ w ¦ a decision about [{P} future|the new job|where to live|the budget] ; the final decision on [the project|who gets the job] ; [an important|a difficult|a quick|a brave] decision
make ¦ make a mistake ¦ Pu ¦ h ¦ a [silly|big|terrible|costly] mistake [in the calculations|on the form|in {P} essay|with the booking] ; @hcu mistakes [with {P} spelling|in {P} emails|under pressure]
make ¦ make an effort ¦ ohci ¦ h ¦ an effort to [arrive on time|be friendly|keep fit|speak German at work|stay in touch] ; [a real|a big|a huge|a special] effort ; =You could at least {V0} an effort!
make ¦ make a request ¦ oiy ¦ h ¦ a request for [more information|a day off|a refund|a bigger room] ; a [formal|polite|special] request ; =Can I {V0} a request? [Please play our song|No more meetings on Fridays].
make ¦ make an offer ¦ oiy ¦ h ¦ an offer on [the house|the flat|the car|the business] ; [a good|a generous|a better|a final] offer
make ¦ make an announcement ¦ oi ¦ ow ¦ an [important|official|unexpected|exciting] announcement ; an announcement about [the new timetable|the merger|the delay] ; =The pilot {V2} an announcement [about the delay|that we were landing].
make ¦ make arrangements ¦ ociy ¦ h ¦ arrangements for [the trip|the wedding|the funeral|the meeting|{P} birthday party] ; [all the|the final] arrangements
make ¦ make a contribution ¦ P ¦ h ¦ a [big|huge|valuable|small] contribution to [the project|the discussion|the charity|the team] ; =Everyone is expected to {V0} a contribution.
make ¦ make a promise ¦ Pi ¦ h ¦ a promise to {P} [parents|kids|wife|husband] ; =I {V2} a promise and I'm going to keep it. ; =Don't {V0} promises you can't keep.
make ¦ make an exception ¦ - ¦ h ¦ =Just this once, we'll {V0} an exception. ; =The teacher {V2} an exception [for me|for Tom|because of the strike]. ; =We can't {V0} an exception for [everyone|you|late arrivals].
make ¦ make a fortune ¦ Pn ¦ w ¦ a fortune [selling apps|in property|from {P} invention|on the stock market]
make ¦ make a living ¦ hc ¦ w ¦ a living [as a translator|from {P} art|as a freelance designer|selling vegetables] ; =It's hard to {V0} a living as [a musician|an artist|a writer].
make ¦ make progress ¦ oc ¦ h ¦ [a lot of|good|real|steady] progress with {P} [German|English|thesis|piano] ; @oc:w progress [on the project|in the negotiations]
make ¦ make a point ¦ P ¦ h ¦ a [very good|valid|fair|strong] point [in the meeting|about the costs|during the debate] ; =You {V2} a good point earlier.
make ¦ make room for ¦ - ¦ h ¦ =Could you {V0} room for [one more person|my bag|the new sofa]? ; =We {V2} room for the piano by [moving the sofa|selling the old table]. ; =You'll have to {V0} room for the new desk.
make ¦ make the most of ¦ ci ¦ h ¦ the most of {P} [time in Zurich|holiday|last week here|free time] ; the most of the [good weather|sunshine|opportunity] ; =Let's {V0} the most of it!
make ¦ make an attempt ¦ P ¦ h ¦ an attempt to [fix the problem|climb the mountain|break the record|contact {X}] ; [a brave|a serious|a last] attempt to [explain|apologise]
make ¦ make a profit ¦ Pn ¦ o ¦ a profit [this year|for the first time|last quarter] ; a [big|huge|small|healthy] profit
make ¦ make sense ¦ - ¦ h ¦ =This paragraph doesn't {V0} any sense. ; =[His story|The instructions|Your plan|The new timetable] [doesn't|didn't] {V0} sense to me. ; =It {V1} sense to [book early|wait|check first]. ; =Does this {V0} sense to you?
make ¦ make a difference ¦ - ¦ h ¦ =Small changes can {V0} a big difference. ; =It {V1} no difference to me[ which film we see| when you come|]. ; =[A good night's sleep|A new manager|The extra hour] {V2} a [huge|real] difference.
make ¦ make sure ¦ - ¦ h ¦ =Please {V0} sure [the door is locked|you take your keys|nobody's left behind]. ; =Can you {V0} sure [the lights are off|everyone has a copy]? ; ={S} always {Vs} sure [{s} {~have} enough cash|the cat has food].
make ¦ make an appointment ¦ oiyn ¦ h ¦ an appointment with [the dentist|the doctor|a lawyer|the bank|{P} hairdresser] ; an appointment for [next Monday|a check-up|Friday morning]
make ¦ make friends ¦ h ¦ h ¦ @h friends [very easily|quickly|wherever {s} {~go}] ; @P [a lot of|some] new friends [at university|in Zurich|at work] ; ={S} {~find} it hard to {V0} friends.`;
const ENG=window.__col.make(RAW,VF),TPL=ENG.TPL,gmGen=ENG.gen;
const gapHtml=(s,fill,cls)=>s.split('{V}').map(esc).join(fill==null?'<span class="gap on"></span>':`<span class="fill ${cls||''}">${esc(fill)}</span>`);
const plain=(s,w)=>s.replace('{V}',w);

/* ---------- interface ---------- */
const root=$('vGM');
root.innerHTML=`<div id="gmHome">
 <div class="panel">
  <p class="lbl">Mode</p>
  <div class="modes" id="gmModes"><button class="mode" data-m="pick"><b>Which verb?</b><span>Choose give or make</span></button><button class="mode" data-m="type"><b>Write the form</b><span>Type it: gave, making, given…</span></button></div>
  <p class="lbl">Verbs</p><div class="chips" id="gmVerbs"></div>
  <p class="lbl">How many sentences</p><div class="sizes" id="gmSizes"></div>
  <button class="btn primary" id="gmStart" style="width:100%">Start</button>
  <p class="note" id="gmNote"></p>
 </div>
 <div class="section" id="gmWeakBox" hidden><h2>Collocations you miss most</h2><div class="weak" id="gmWeak"></div></div>
 <div class="section"><input class="search" id="gmQ" type="search" placeholder="Search a collocation" autocomplete="off"><div id="gmList"></div></div>
</div>
<div id="gmTest" hidden>
 <div class="top rs-top"><button class="btn" id="gmQuit" style="min-height:40px;padding:0 14px">Stop</button><div class="bar"><i class="h" id="gmBarH"></i><i class="m" id="gmBarM"></i></div><span class="count" id="gmCount">0/0</span></div>
 <div class="panel rscard" id="gmCard">
  <div class="kind"><span id="gmKind"></span><span id="gmNum"></span></div>
  <div class="rsd" id="gmD"></div>
  <div class="clpick two" id="gmPick">${['give','make'].map(v=>`<button class="opt" data-v="${v}">${v}</button>`).join('')}</div>
  <div id="gmType"><input id="gmIn" class="rsin" type="text" enterkeyhint="done" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="The verb in the gap" placeholder="Type only the verb in the gap">
   <div class="row" style="margin-top:10px" id="gmBtns"><button class="btn primary" id="gmCheck">Check</button><button class="btn" id="gmPass">Don't know</button></div></div>
  <div id="gmFb" hidden></div>
 </div>
</div>
<div id="gmDone" hidden><div class="panel">
 <p class="lbl" id="gmDoneLbl">Result</p><div class="score" id="gmScore">0%</div><div class="stats" id="gmStats"></div>
 <div id="gmFailBox"><p class="lbl">To review</p><div id="gmFails"></div></div>
 <div class="row" style="margin-top:20px"><button class="btn primary" id="gmRetry">Review missed sentences</button><button class="btn" id="gmBack">Back to start</button></div>
</div></div>`;
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let mode=lsGet('gm-mode')==='type'?'type':'pick',verbs={give:true,make:true},N=20,R=null,sample=null;
(async()=>{try{const c=window.claude;if(c&&c.use)sample=await c.use('sample')}catch(e){sample=null}})();
const sub=v=>{for(const s of ['gmHome','gmTest','gmDone'])$(s).hidden=s!==v};
const colls=()=>{const m={};for(const t of TPL)(m[t.lab]=m[t.lab]||t);return Object.values(m)};
function home(){
 for(const b of $('gmModes').children)b.setAttribute('aria-pressed',b.dataset.m===mode);
 $('gmVerbs').innerHTML=Object.keys(VF).map(v=>`<button class="chip" style="--c:${VC[v]};--fg:#fff" data-k="${v}" aria-pressed="${verbs[v]}"><b>${v}</b><span>${colls().filter(c=>c.v[0]===v).length} collocations</span></button>`).join('');
 $('gmSizes').innerHTML=[10,20,30].map(n=>`<button data-s="${n}" aria-pressed="${N===n}">${n}</button>`).join('');
 const on=Object.values(verbs).some(Boolean);$('gmStart').disabled=!on;$('gmStart').textContent=on?`Start ${mode==='pick'?'Which verb?':'Write the form'} · ${N} sentences`:'Pick at least one verb';
 $('gmNote').textContent=`Sentences are built from ${colls().length} collocations with random subjects, tenses and time phrases, so each collocation keeps coming back in a different sentence. `+(mode==='pick'?'Pick the verb that goes in the gap. The card then shows the exact form it takes in that sentence.':'Type the verb exactly as it goes in the gap (gave, is making → making, has given → given). Anything already in the sentence, like has or will, stays out.')+' A few take both verbs (give / make a speech): either one counts.';
 const m={};for(const t of window.__c1.tests()){if(t.kind!=='gm')continue;for(const [r,n] of Object.entries(t.rseen||{}))(m[r]=m[r]||[0,0])[1]+=n;for(const [r,n] of Object.entries(t.rfail||{}))(m[r]=m[r]||[0,0])[0]+=n}
 const w=Object.entries(m).filter(([,[f]])=>f>0).sort((a,b)=>b[1][0]/b[1][1]-a[1][0]/a[1][1]||b[1][0]-a[1][0]).slice(0,12);
 $('gmWeakBox').hidden=!w.length;$('gmWeak').innerHTML=w.map(([r,[f,s]])=>{const c=TPL.find(x=>x.lab===r);return `<span class="tag" style="--c:${VC[c?c.v[0]:'make']}">${esc(r)}<em>${f}/${s}</em></span>`}).join('');
 list();
}
function list(){const q=$('gmQ').value.trim().toLowerCase();
 $('gmList').innerHTML=Object.keys(VF).map(v=>{const it=colls().filter(c=>c.v[0]===v&&(!q||c.lab.toLowerCase().includes(q)));if(!it.length)return '';
  return `<div class="grp" style="--c:${VC[v]}"><h2><i></i>${v} <span>${it.length}</span></h2><div class="words">${it.map(c=>`<div class="wl"><b>${esc(c.lab)}</b></div>`).join('')}</div></div>`}).join('')||'<p class="empty-s">Nothing matches that search.</p>'}
$('gmQ').addEventListener('input',list);
$('gmModes').onclick=e=>{const b=e.target.closest('.mode');if(!b)return;mode=b.dataset.m;lsSet('gm-mode',mode);home()};
$('gmVerbs').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;verbs[b.dataset.k]=!verbs[b.dataset.k];home()};
$('gmSizes').onclick=e=>{const b=e.target.closest('button');if(!b)return;N=+b.dataset.s;home()};
$('gmStart').onclick=()=>begin(gmGen(N,verbs),mode==='pick'?'gmpick':'gmtype',mode);
function begin(items,scope,m){R={id:'t'+Date.now(),scope,mode:m,at:Date.now(),items,i:0,ok:0,ko:0,done:false,fails:[],rseen:{},rfail:{}};
 $('gmPick').hidden=m!=='pick';$('gmType').hidden=m!=='type';sub('gmTest');card()}
function bar(){const n=R.items.length;$('gmCount').textContent=`${R.i+(R.done?1:0)}/${n}`;$('gmBarH').style.width=R.ok/n*100+'%';$('gmBarM').style.width=R.ko/n*100+'%'}
function card(){const it=R.items[R.i];R.done=false;R.ans='';bar();
 $('gmKind').textContent=R.mode==='pick'?'Which verb goes in the gap?':'Write the correct form of give or make';$('gmNum').textContent=R.i+1;
 $('gmD').innerHTML='“'+gapHtml(it.sent)+'”';
 for(const b of $('gmPick').children){b.disabled=false;b.className='opt'}
 const inp=$('gmIn');inp.value='';inp.className='rsin';inp.disabled=false;$('gmBtns').hidden=false;$('gmFb').hidden=true;
 $('gmCard').animate([{transform:'translateY(14px)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.2,1.2,.4,1)'});
 if(R.mode==='type')setTimeout(()=>{try{inp.focus({preventScroll:true})}catch(e){}},40)}
function check(ans,btn){
 if(!R||R.done)return;const it=R.items[R.i];
 const a=String(ans||'').trim().toLowerCase().replace(/[.,!?]/g,'').replace(/\s+/g,' ');if(ans!==null&&!a)return;
 const ok=ans!==null&&(R.mode==='pick'?it.verbs.includes(a):it.forms.includes(a));
 R.done=true;R.ans=ans===null?'':a;ok?R.ok++:R.ko++;
 R.rseen[it.lab]=(R.rseen[it.lab]||0)+1;if(!ok){R.rfail[it.lab]=(R.rfail[it.lab]||0)+1;R.fails.push({...it,you:R.ans})}
 if(R.mode==='pick'){for(const b of $('gmPick').children){b.disabled=true;if(it.verbs.includes(b.dataset.v))b.classList.add('should')}if(btn)btn.classList.add(ok?'good':'bad')}
 bar();fb(ok,it)}
function fb(ok,it,claudeOk){
 const inp=$('gmIn');inp.disabled=true;inp.className='rsin '+(ok?'good':'bad');$('gmBtns').hidden=true;
 $('gmD').innerHTML='“'+gapHtml(it.sent,it.model,'clfill')+'”';
 const f=$('gmFb');f.hidden=false;f.className='fb '+(ok?'ok':'ko');
 const others=it.forms.filter(x=>x!==it.model);
 f.innerHTML=`<div class="verdict ${ok?'ok':'ko'}" id="gmVerd">${ok?'CORRECT':'INCORRECT'}</div>
 ${ok?'':`<p class="yours">${R.ans?`You ${R.mode==='pick'?'picked':'wrote'}: <s>${esc(R.ans)}</s>`:'No answer given'}</p>`}
 <div class="chg"><span style="border-left:4px solid ${VC[it.verbs[0]]}">${esc(it.lab)}</span><span>Form here: ${esc(it.model)}</span>${others.length?`<span>Also correct: ${esc(others.join(', '))}</span>`:''}</div>
 <div id="gmClaude"></div>
 <div class="row" style="margin-top:14px"><button class="btn primary" id="gmNext">${R.i+1<R.items.length?'Next':'See result'}</button>${!ok&&R.ans&&sample?'<button class="btn" id="gmAsk">Ask Claude: is mine also right?</button>':''}</div>`;
 $('gmNext').onclick=next;const a=$('gmAsk');if(a)a.onclick=()=>ask(it);
 setTimeout(()=>{try{$('gmNext').focus({preventScroll:true})}catch(e){}},30)}
async function ask(it){
 const box=$('gmClaude'),btn=$('gmAsk');if(!btn)return;btn.disabled=true;btn.textContent='Asking Claude…';
 const prompt=`You are marking a Cambridge C1 English exercise on collocations with give and make.
Sentence with a gap: ${it.sent.replace('{V}','____')}
Expected answer for the gap: "${it.model}" (collocation: ${it.lab})
The learner ${R.mode==='pick'?'chose the verb':'wrote'}: "${R.ans}"
${R.mode==='pick'?'Decide whether the verb the learner chose, in its correct form, also forms a natural, standard collocation that fits this sentence with the same meaning.':'Decide whether the learner\'s word, exactly as written, is also grammatically correct in the gap and forms a natural, standard collocation with the same meaning.'} Be strict: a combination that is understandable but not a standard collocation is incorrect.
Reply with JSON only, no other text: {"correct": true or false, "why": "one or two short sentences in English explaining which collocation is right and why"}`;
 try{let v;
  if(typeof sample.json==='function')v=await sample.json(prompt,{modelTier:'quick'});
  else{const r=await sample(prompt,{modelTier:'quick'});v=JSON.parse(((r&&r.text)||'').match(/\{[\s\S]*\}/)[0])}
  const good=!!(v&&v.correct===true);btn.remove();
  const d=document.createElement('div');d.className='claude';const b=document.createElement('b');b.textContent=good?'Claude accepts your answer. ':'Claude confirms it is wrong. ';d.append(b,document.createTextNode(String((v&&v.why)||'')));box.replaceChildren(d);
  if(good&&R&&R.items[R.i]===it&&R.done){R.ok++;R.ko--;R.fails=R.fails.filter(x=>x.sent!==it.sent);if(R.rfail[it.lab])R.rfail[it.lab]--;
   $('gmIn').className='rsin good';$('gmFb').className='fb ok';const vd=$('gmVerd');vd.className='verdict ok';vd.textContent='CORRECT (checked by Claude)';bar()}
 }catch(e){if(e&&e.code==='not_granted'){sample=null;btn.remove();return}
  box.innerHTML=`<p class="meta">Claude couldn't check it right now${e&&e.code==='rate_limited'?' (too many requests, wait a moment)':''}.</p>`;btn.disabled=false;btn.textContent='Ask Claude: is mine also right?'}}
function next(){if(!R||!R.done)return;R.i++;R.done=false;if(R.i>=R.items.length)finish(true);else card()}
$('gmPick').onclick=e=>{const b=e.target.closest('.opt');if(b&&!b.disabled)check(b.dataset.v,b)};
$('gmIn').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();check($('gmIn').value)}});
$('gmCheck').onclick=()=>check($('gmIn').value);$('gmPass').onclick=()=>check(null);
document.addEventListener('keydown',e=>{if($('vGM').hidden||!R)return;
 if(e.key==='Enter'&&R.done&&e.target.tagName!=='BUTTON'){e.preventDefault();next();return}
 if(R.mode==='pick'&&!R.done&&['1','2'].includes(e.key)){const b=$('gmPick').children[+e.key-1];check(b.dataset.v,b)}});
$('gmQuit').onclick=()=>{if(!R)return;if(!R.i&&!R.done){R=null;home();sub('gmHome');return}finish(false)};
function failHtml(t){return (t.fails||[]).map(f=>`<div class="rsf"><div>${esc(f.s)}</div><div class="meta">${f.you?`<s>${esc(f.you)}</s> → `:''}<b>${esc(f.a)}</b> · ${esc(f.lab)}</div></div>`).join('')}
function finish(complete){
 const r=R;R=null;const done=r.i+(r.done?1:0);
 const rec={id:r.id,kind:'gm',scope:r.scope,at:r.at,cats:[],total:r.items.length,done,ok:r.ok,ko:r.ko,ms:Date.now()-r.at,complete,failed:[],wrong:{},seen:[],
  fails:r.fails.map(x=>({s:plain(x.sent,'____'),a:x.model,lab:x.lab,you:x.you})),rseen:r.rseen,rfail:r.rfail};
 if(done)saveTest(rec);
 const pct=done?Math.round(rec.ok/done*100):0;
 $('gmDoneLbl').textContent=`Give / make · ${r.mode==='pick'?'Which verb?':'Write the form'} · ${complete?'Finished':'Saved as unfinished'}`;
 $('gmStats').innerHTML=`<div><b style="color:var(--hit)">${rec.ok}</b><span>Right</span></div><div><b style="color:var(--miss)">${rec.ko}</b><span>Wrong</span></div><div><b>${fmtTime(rec.ms)}</b><span>Time</span></div>`;
 $('gmFails').innerHTML=failHtml(rec);$('gmFailBox').hidden=!r.fails.length;
 $('gmRetry').hidden=!r.fails.length;$('gmRetry').textContent=`Review missed sentences (${r.fails.length})`;
 $('gmRetry').onclick=()=>begin(shuffle(r.fails.map(({you,...x})=>x)),'gmreview',r.mode);
 sub('gmDone');
 const el=$('gmScore'),t0=performance.now();const tick=now=>{const p=Math.min((now-t0)/900,1);el.textContent=Math.round(pct*(1-Math.pow(1-p,3)))+'%';if(p<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)}
$('gmBack').onclick=()=>{home();sub('gmHome')};
$('tabGM').onclick=()=>{if(!R){home();sub('gmHome')}show('vGM')};
window.__gm={failHtml,home,_gen:gmGen,_tpl:TPL};
}
