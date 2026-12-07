{
const {$,esc,shuffle,fmtTime,saveTest,show}=window.__c1;
const rnd=a=>a[Math.random()*a.length|0],chance=p=>Math.random()<p,cap=s=>s.charAt(0).toUpperCase()+s.slice(1),jn=(...a)=>a.filter(Boolean).join(' ');
const VF={make:['make','makes','made','made','making'],get:['get','gets','got','got','getting'],do:['do','does','did','done','doing']};
const VC={make:'var(--v)',get:'var(--n)',do:'var(--a)'};
const RAW=`
make ¦ make a decision ¦ ociey ¦ w ¦ a decision about [{P} future|the new job|where to live|the budget|the wedding venue|which university to go to] ; the final decision on [the project|the new office|who gets the job|the holiday] ; [an important|a difficult|a quick|a big|a sensible|a brave] decision ; a decision [without asking anyone|in a hurry]
make ¦ make a mistake ¦ Pu ¦ h ¦ a [silly|big|terrible|small|costly] mistake [in the report|in the calculations|on the form|in {P} essay|with the booking] ; the same mistake [again|twice] ; @hcu mistakes [with {P} spelling|in {P} emails|when {s} {~be} tired|under pressure] ; @hcu the same mistakes [again and again|over and over] ; =Everyone {V1} mistakes[ sometimes| from time to time|, so don't worry]. ; =I think you've {V3} a [big|serious] mistake[ there|, to be honest].
make ¦ make a comment ¦ oi ¦ h ¦ a [rude|funny|interesting|nasty|positive] comment about [the new logo|{P} haircut|the price|the plan|{Xp} accent] ; [some|a few] comments on [the design|{Xp} essay|the first draft] ; a comment [during the meeting|on social media|in front of everyone]
make ¦ make a point ¦ Pe ¦ h ¦ a [very good|valid|fair|strong|clever] point [in the meeting|about the costs|in {P} essay|during the debate] ; an important point about [safety|the budget|the timetable] ; =You {V2} a good point earlier[ about the deadline| about the price|]. ; =I take your point, but you haven't really {V3} a case for it.
make ¦ make a proposal ¦ oiy ¦ ow ¦ a proposal to [the board|the council|the management|the committee] ; a proposal [for a new park|to reduce costs|to change the rules|for a four-day week] ; [a detailed|a formal|an interesting] proposal
make ¦ make a suggestion ¦ oir ¦ h ¦ a suggestion [about the menu|to solve the problem|for the weekend|about where to eat] ; [a useful|a good|an interesting|a sensible] suggestion ; =Can I {V0} a suggestion? ; =If I could {V0} a suggestion, [we should leave earlier|we could share a taxi].
make ¦ make an apology ¦ oiy ¦ h ¦ @oi:o [a public|a formal|an official] apology [to the customers|to the passengers|for the delay|for the mistake] ; an apology to {X} [for being rude|for the misunderstanding|for shouting] ; @oie [a full|a sincere] apology
make ¦ make an effort ¦ ohci ¦ h ¦ [a real|a big|a huge|an extra|a special] effort to [improve {P} English|be on time|keep fit|get to know {P} neighbours|stay in touch|eat more healthily|be nice to {X}] ; =You're not even {V4} an effort! ; =At least {S} {V2} an effort.
make ¦ make an improvement ¦ P ¦ h ¦ a [big|huge|real|noticeable] improvement in {P} [grades|pronunciation|writing|times] ; @oi:ow [some|a few] improvements to [the kitchen|the website|the house|the service]
make ¦ make changes ¦ oicy ¦ ow ¦ [some|a few|several|major|small] changes to [the website|the timetable|the plan|the menu|the contract] ; @oic:w [some|a few] changes to {P} [CV|diet|routine] ; @oi:w [a lot of|some big] changes in {P} life
make ¦ make a complaint ¦ oiey ¦ h ¦ a complaint about [the noise|the service|the food|{P} neighbours|the delay|the room] ; a [formal|written|serious] complaint to [the manager|the airline|the council|the landlord]
make ¦ make friends ¦ h ¦ h ¦ @h friends [very easily|quickly|wherever {s} {~go}] ; @P [a lot of|some|a few] new friends [at university|in Zurich|at work|on holiday|at the gym] ; @o friends with [{P} new neighbours|the other students|{P} classmates] ; =It isn't easy to {V0} friends in a new city. ; ={S} {~find} it hard to {V0} friends.
make ¦ make the right choice ¦ o ¦ h ¦ the right choice ; [a good|the wrong|a smart|a brave|a sensible] choice ; the right choice [about the job|when {s} chose that university] ; =I'm sure you've {V3} the right choice.
make ¦ make use of ¦ oi ¦ h ¦ [good|full|the best possible] use of {P} free time ; use of [the gym|the library|the new software|the hotel pool] ; better use of {P} time
make ¦ make a phone call ¦ ocry ¦ h ¦ a [quick|short|long|work] phone call ; a phone call to [{P} bank|the hotel|{X}|the insurance company] ; =Excuse me, I need to {V0} a phone call.
make ¦ make a speech ¦ oie ¦ w ¦ a speech at [{P} sister's wedding|the conference|the opening ceremony|the graduation|the farewell party] ; [a short|a moving|an emotional|a long|a funny] speech
make ¦ make progress ¦ oc ¦ h ¦ [a lot of|good|real|steady|some] progress with {P} [German|English|thesis|project|driving] ; @oc:w progress [on the new building|with the negotiations|in the talks] ; =We're not {V4} much progress[ at all|, I'm afraid].
make ¦ make an excuse ¦ ou ¦ h ¦ an excuse [for being late|to leave early|for not finishing the work] ; [a silly|a bad|a lame|a feeble] excuse ; @hu excuses [for everything|instead of apologising|for not doing {P} homework]
make ¦ make an appointment ¦ oirny ¦ h ¦ an appointment with [the dentist|the doctor|a lawyer|the bank|{P} hairdresser|the optician] ; an appointment for [next Monday|a check-up|Friday morning]
make ¦ make plans ¦ ociy ¦ h ¦ plans for [the weekend|the summer|{P} birthday|the future|the holidays] ; [big|exciting|detailed] plans ; =Let's not {V0} any plans until we know the date.
make ¦ make sure ¦ - ¦ h ¦ =Please {V0} sure [the door is locked|you switch off the lights|you have your passport|nobody sees you]. ; ={S} always {Vs} sure [{s} {~have} {P} keys|the windows are closed|everyone is happy]. ; =Did you {V0} sure [the oven was off|the door was locked|everyone got home]? ; =I'll {V0} sure [everyone knows|the room is ready|it doesn't happen again]. ; ={S} {V2} sure [nobody was watching|{s} had enough money|the children were asleep].
make ¦ make time for ¦ hi ¦ h ¦ time for [{P} family|{P} friends|exercise|reading|{P} hobbies|a proper breakfast] ; =However busy {s} {~be}, {S} always {Vs} time for [{P} kids|a walk|{X}].
make ¦ make an impression ¦ P ¦ h ¦ a [great|good|bad|terrible|strong|lasting] impression [at the interview|on {P} new boss|on everyone|on the first day] ; quite an impression on [the audience|the judges|{X}]
make ¦ make money ¦ hco ¦ h ¦ [a lot of|good|some extra] money [from {P} blog|selling old clothes|online|as a tutor|from tourism] ; money ; =You can't {V0} money without spending some first.
make ¦ make an offer ¦ oiy ¦ h ¦ an offer on [the flat|the house|the car|the business] ; [a good|a generous|a better|a final] offer ; =They {V2} me an offer I couldn't refuse.
make ¦ make a difference ¦ - ¦ h ¦ =[Small changes|A good teacher|A bit of support|Regular exercise|One kind word] can {V0} a [big|real|huge] difference. ; =It doesn't {V0} any difference [to me|whether we go today or tomorrow|what you wear]. ; ={S} really {V2} a difference [at the school|to the team|in the community]. ; =[Good sleep|Regular practice|A proper plan] really {V1} a difference. ; =Does it {V0} any difference [if I pay by card|when we leave]?
make ¦ make sense ¦ - ¦ h ¦ =[This plan|His explanation|The new rule|What she said|The ending of the film|Your email] [doesn't|didn't] {V0} [any sense|sense to me|any sense at all]. ; =It {V1} sense to [book early|leave before the traffic|compare prices first|ask an expert]. ; =Does that {V0} sense? ; =Now everything {V1} sense! ; =It would {V0} sense to [wait until Monday|share a car|check first].
make ¦ make a fuss ¦ - ¦ h ¦ =Please don't {V0} a fuss[, it's only a small cut| about nothing| in front of everyone]. ; ={S} always {Vs} a fuss about [the food|small things|everything|the temperature]. ; ={S} {V2} a [big|huge|terrible] fuss when [the train was late|{s} lost {P} keys|the bill arrived]. ; =There's no need to {V0} such a fuss.
make ¦ make a profit ¦ ocn ¦ o ¦ a profit [this year|for the first time|last quarter] ; a [big|huge|small|healthy] profit ; a profit [on the deal|from the sale|on every sale]
make ¦ make a mess ¦ u ¦ h ¦ @hcu a mess [in the kitchen|in the bathroom|everywhere|in the living room] ; @o a [complete|total] mess of [the presentation|the whole project|the exam|the repairs] ; =Who {V2} this mess?
make ¦ make a noise ¦ hcu ¦ h ¦ [a lot of|so much|too much] noise [at night|in the flat upstairs] ; @h a lot of noise when {s} {~come} home ; @o a [strange|funny|terrible] noise [in the night|in the car|outside] ; =Please try not to {V0} any noise, the baby's asleep.
get ¦ get a job ¦ Piy ¦ w ¦ a job [at a bank|in Zurich|as a teacher|in marketing|at a start-up|abroad] ; a [new|better|part-time|well-paid|summer] job
get ¦ get a qualification ¦ Piy ¦ w ¦ a qualification in [project management|accounting|nursing|teaching] ; [a professional|a teaching|a recognised] qualification
get ¦ get further information ¦ oiry ¦ h ¦ further information [from the website|about the course|at reception|from the tourist office] ; [more|some|detailed] information [about the trip|on the prices|about the job]
get ¦ get your money back ¦ oiy ¦ h ¦ {P} money back [from the airline|for the tickets|on the broken phone|from the shop] ; =You can {V0} your money back within thirty days.
get ¦ get a promotion ¦ Piey ¦ w ¦ a promotion ; a [well-deserved|big|long-awaited] promotion ; =If {S} {Vs} a promotion, {s~will} [buy a new car|move to a bigger flat].
get ¦ get permission ¦ oiy ¦ h ¦ permission to [leave early|park here|film inside|use the photos|stay out late] ; permission from [{P} boss|the council|the landlord|{P} parents]
get ¦ get a pay rise ¦ Piy ¦ w ¦ a pay rise ; a [5%|small|big|decent] pay rise
get ¦ get feedback ¦ hocy ¦ h ¦ [a lot of|some|useful|positive] feedback on {P} [work|essay|presentation|idea|CV] ; feedback from [{P} tutor|the customers|{X}]
get ¦ get a reply ¦ oy ¦ h ¦ a reply [to {P} email|from the company|from {X}|to the complaint] ; [a quick|an angry|a polite|a very short] reply
get ¦ get ready ¦ hocy ¦ h ¦ ready for [the party|work|the trip|the exam|school|the big day] ; ready to [leave|go out] ; =How long does it take you to {V0} ready?
get ¦ get rid of ¦ oiry ¦ h ¦ rid of [{P} old car|the old sofa|all those boxes|{P} old clothes|the mice in the kitchen|the smell]
get ¦ get in touch ¦ oiry ¦ h ¦ in touch with [the supplier|{X}|the landlord|an old friend|the insurance company] ; in touch [as soon as possible|by email] ; =Don't hesitate to {V0} in touch if you have any questions.
get ¦ get lost ¦ Pue ¦ h ¦ lost [on the way to the hotel|in the old town|in the forest|in the underground] ; @hu lost [in big cities|without a map|in the old town]
get ¦ get the hang of ¦ ocy ¦ h ¦ the hang of [the new software|driving on the left|the job|skiing|the new phone] ; =Don't worry, you'll soon {V0} the hang of it.
get ¦ get an apology ¦ Py ¦ h ¦ an apology from [the company|{X}|the manager|the airline] ; [a written|a formal|a proper] apology ; =I'm still waiting to {V0} an apology.
get ¦ get complaints ¦ hc ¦ the hotel:n,the restaurant:n,the airline:n,the shop:n,the gym:n,the company:n,the website:n,the two restaurants:p ¦ [a lot of|several|hundreds of|very few] complaints about [the service|the noise|the delays|the food|the website] ; ={S} {V2} [hundreds of|dozens of|a lot of] complaints after [the price rise|the last update|the new rules came in].
get ¦ get a lift ¦ oi ¦ h ¦ a lift [home|to the station|to work|to the airport] [from {X}|] ; =Can I {V0} a lift into town?
get ¦ get good results ¦ hoc ¦ h ¦ good results [in {P} exams|with this method|in the tests] ; [excellent|better|amazing] results
get ¦ get the sack ¦ - ¦ w ¦ ={S} {V2} the sack [for being late again|after only a month|for being rude to a customer]. ; =If you're late again, you'll {V0} the sack. ; =Have you ever {V3} the sack? ; ={S~be} worried that {s~will} {V0} the sack. ; ={S~have} just {V3} the sack[ for stealing| for being late again|].
get ¦ get used to ¦ - ¦ h ¦ ={S} can't {V0} used to [the cold weather|living alone|getting up so early|the food here]. ; ={S~have} finally {V3} used to [the noise|the new job|driving on the right]. ; ={S~be} slowly {V4} used to [the climate|working from home|the new routine]. ; =You'll soon {V0} used to it.
get ¦ get the point ¦ - ¦ h ¦ =Sorry, I don't {V0} the point of [this meeting|this exercise|the film]. ; ={S} finally {V2} the point. ; =OK, I {V0} the point, you don't need to repeat it. ; =Did {S} {V0} the point of the story?
get/do ¦ get / do some exercise ¦ hir ¦ h ¦ @hH some exercise [before work|in the evening] ; @ir [more|regular] exercise ; @o some exercise [this morning|before lunch]
do ¦ do a course ¦ ociey ¦ h ¦ a course in [digital marketing|photography|first aid|German|project management|cooking] ; [an online|an evening|a summer|an intensive] course
do ¦ do a good job ¦ o ¦ h ¦ a [great|good|fantastic|brilliant] job [with the presentation|on the kitchen|of organising the party|on the garden] ; =You're {V4} a great job, keep it up!
do ¦ do an activity ¦ oi ¦ h ¦ [a team-building|an outdoor|a group|a fun] activity ; @hH [lots of|different|fun] activities with the kids
do ¦ do business ¦ hoc ¦ ow ¦ business with [a Swiss company|clients abroad|China|local suppliers|the public sector] ; =It's a pleasure {V4} business with you.
do ¦ do exercise ¦ hi ¦ h ¦ @hH exercise [before breakfast|in the park|at home|after work] ; [more|regular|gentle] exercise
do ¦ do harm ¦ ho ¦ plastic:n,smoking:n,too much sugar:n,air pollution:n,these chemicals:p,social media:n,stress:n ¦ [a lot of|serious|more|real] harm [to the environment|to your health|than good|to young people] ; =A little rest never {V2} anyone any harm. ; =It won't {V0} any harm to [ask|try|check].
do ¦ do damage ¦ o ¦ the storm:n,the wind:n,the flood:n,the fire:n,the earthquake:n,the heavy rain:n ¦ [a lot of|serious|terrible|some] damage to [the roof|the crops|the coast|the old bridge|the houses]
do ¦ do the household chores ¦ hHcry ¦ h ¦ the household chores ; the housework [at the weekend|on Saturday mornings]
do ¦ do your best ¦ ohi ¦ h ¦ {P} best [to help|to finish on time|in the exam|to stay calm] ; {P} very best ; =Don't worry, just {V0} your best.
do ¦ do some shopping ¦ ocry ¦ h ¦ some shopping [in town|at the market|for the party] ; @hHcr the [weekly|food] shopping ; @o the Christmas shopping
do ¦ do sport ¦ h ¦ h ¦ a lot of sport ; @hn sport [at the weekend|after school|twice a week]
do ¦ do the cooking ¦ hHcry ¦ h ¦ the cooking [at home|for the family|at weekends] ; @o all the cooking [for the party|for Christmas]
do ¦ do homework ¦ hcory ¦ h ¦ {P} homework [before dinner|in the library|on the bus] ; {P} [maths|English|history] homework
do ¦ do research ¦ coiy ¦ h ¦ [some|a lot of|more] research [on the topic|into the causes|for {P} thesis|before buying a car] ; research into [renewable energy|climate change|ageing]
do ¦ do someone a favour ¦ oi ¦ h ¦ {X} a [big|huge|small] favour ; =Could you {V0} me a favour and [close the window|lend me your pen|water the plants|pick up the kids]? ; =You'd be {V4} me a huge favour if you [came early|helped me move].
do ¦ do the washing-up ¦ hHcry ¦ h ¦ the washing-up ; @hcr the washing-up after dinner
do ¦ do the ironing ¦ hHcry ¦ h ¦ the ironing ; all the ironing [on Sunday|for the week]
do ¦ do a degree ¦ ociy ¦ w ¦ a degree in [engineering|economics|law|computer science|architecture] ; a master's in [data science|marketing|finance]
do ¦ do overtime ¦ hco ¦ w ¦ overtime [to pay for the holiday|to finish the project] ; [a lot of|some] overtime ; @hn overtime at weekends
do ¦ do well ¦ o ¦ h ¦ well [in the exam|at the interview|in {P} new job|at school|in the competition]
do ¦ do the paperwork ¦ coiry ¦ w ¦ the paperwork [for the new flat|for the visa|for the sale|for the insurance claim]
do ¦ do an internship ¦ ociey ¦ w ¦ an internship [in Zurich|at a law firm|at a bank|with a tech company|abroad]
do ¦ do someone good ¦ - ¦ h ¦ =[A few days in the mountains|A holiday|Some fresh air|A good night's sleep|A long walk] will {V0} [you|{X}] good. ; =The break really {V2} {X} good. ; =It would {V0} you good to [get out more|take a break|switch off your phone|see some friends]. ; =Getting some sun has {V3} {X} a lot of good.
do ¦ do without ¦ - ¦ h ¦ =I can't {V0} without [my morning coffee|my phone|my car|my glasses]. ; ={S} could easily {V0} without [a car|the extra stress|a second phone]. ; =We'll have to {V0} without [heating|internet|hot water] [this week|until Monday].`;
const ENG=window.__col.make(RAW,VF),TPL=ENG.TPL,clGen=ENG.gen;
const gapHtml=(s,fill,cls)=>s.split('{V}').map(esc).join(fill==null?'<span class="gap on"></span>':`<span class="fill ${cls||''}">${esc(fill)}</span>`);
const plain=(s,w)=>s.replace('{V}',w);

/* ---------- interface ---------- */
const root=$('vCL');
root.innerHTML=`<div id="clHome">
 <div class="panel">
  <p class="lbl">Mode</p>
  <div class="modes" id="clModes"><button class="mode" data-m="pick"><b>Which verb?</b><span>Choose make, get or do</span></button><button class="mode" data-m="type"><b>Write the form</b><span>Type it: made, getting, done…</span></button></div>
  <p class="lbl">Verbs</p><div class="chips" id="clVerbs"></div>
  <p class="lbl">How many sentences</p><div class="sizes" id="clSizes"></div>
  <button class="btn primary" id="clStart" style="width:100%">Start</button>
  <p class="note" id="clNote"></p>
 </div>
 <div class="section" id="clWeakBox" hidden><h2>Collocations you miss most</h2><div class="weak" id="clWeak"></div></div>
 <div class="section"><input class="search" id="clQ" type="search" placeholder="Search a collocation" autocomplete="off"><div id="clList"></div></div>
</div>
<div id="clTest" hidden>
 <div class="top rs-top"><button class="btn" id="clQuit" style="min-height:40px;padding:0 14px">Stop</button><div class="bar"><i class="h" id="clBarH"></i><i class="m" id="clBarM"></i></div><span class="count" id="clCount">0/0</span></div>
 <div class="panel rscard" id="clCard">
  <div class="kind"><span id="clKind"></span><span id="clNum"></span></div>
  <div class="rsd" id="clD"></div>
  <div class="clpick" id="clPick">${['make','get','do'].map(v=>`<button class="opt" data-v="${v}">${v}</button>`).join('')}</div>
  <div id="clType"><input id="clIn" class="rsin" type="text" enterkeyhint="done" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="The verb in the gap" placeholder="Type only the verb in the gap">
   <div class="row" style="margin-top:10px" id="clBtns"><button class="btn primary" id="clCheck">Check</button><button class="btn" id="clPass">Don't know</button></div></div>
  <div id="clFb" hidden></div>
 </div>
</div>
<div id="clDone" hidden><div class="panel">
 <p class="lbl" id="clDoneLbl">Result</p><div class="score" id="clScore">0%</div><div class="stats" id="clStats"></div>
 <div id="clFailBox"><p class="lbl">To review</p><div id="clFails"></div></div>
 <div class="row" style="margin-top:20px"><button class="btn primary" id="clRetry">Review missed sentences</button><button class="btn" id="clBack">Back to start</button></div>
</div></div>`;
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let mode=lsGet('cl-mode')==='type'?'type':'pick',verbs={make:true,get:true,do:true},N=20,R=null,sample=null;
(async()=>{try{const c=window.claude;if(c&&c.use)sample=await c.use('sample')}catch(e){sample=null}})();
const sub=v=>{for(const s of ['clHome','clTest','clDone'])$(s).hidden=s!==v};
const colls=()=>{const m={};for(const t of TPL)(m[t.lab]=m[t.lab]||t);return Object.values(m)};
function home(){
 for(const b of $('clModes').children)b.setAttribute('aria-pressed',b.dataset.m===mode);
 $('clVerbs').innerHTML=Object.keys(VF).map(v=>`<button class="chip" style="--c:${VC[v]};--fg:${v==='do'?'#1d1a10':'#fff'}" data-k="${v}" aria-pressed="${verbs[v]}"><b>${v}</b><span>${colls().filter(c=>c.v[0]===v).length} collocations</span></button>`).join('');
 $('clSizes').innerHTML=[10,20,30].map(n=>`<button data-s="${n}" aria-pressed="${N===n}">${n}</button>`).join('');
 const on=Object.values(verbs).some(Boolean);$('clStart').disabled=!on;$('clStart').textContent=on?`Start ${mode==='pick'?'Which verb?':'Write the form'} · ${N} sentences`:'Pick at least one verb';
 $('clNote').textContent=`Sentences are built from ${colls().length} collocations with random subjects, tenses and time phrases, so each collocation keeps coming back in a different sentence. `+(mode==='pick'?'Pick the verb that goes in the gap. The card then shows the exact form it takes in that sentence.':'Type the verb exactly as it goes in the gap (made, is getting → getting, has done → done). Anything already in the sentence, like has or will, stays out.')+' A few take more than one verb (get / do some exercise): any correct one counts.';
 const m={};for(const t of window.__c1.tests()){if(t.kind!=='cl')continue;for(const [r,n] of Object.entries(t.rseen||{}))(m[r]=m[r]||[0,0])[1]+=n;for(const [r,n] of Object.entries(t.rfail||{}))(m[r]=m[r]||[0,0])[0]+=n}
 const w=Object.entries(m).filter(([,[f]])=>f>0).sort((a,b)=>b[1][0]/b[1][1]-a[1][0]/a[1][1]||b[1][0]-a[1][0]).slice(0,12);
 $('clWeakBox').hidden=!w.length;$('clWeak').innerHTML=w.map(([r,[f,s]])=>{const c=TPL.find(x=>x.lab===r);return `<span class="tag" style="--c:${VC[c?c.v[0]:'make']}">${esc(r)}<em>${f}/${s}</em></span>`}).join('');
 list();
}
function list(){const q=$('clQ').value.trim().toLowerCase();
 $('clList').innerHTML=Object.keys(VF).map(v=>{const it=colls().filter(c=>c.v[0]===v&&(!q||c.lab.toLowerCase().includes(q)));if(!it.length)return '';
  return `<div class="grp" style="--c:${VC[v]}"><h2><i></i>${v} <span>${it.length}</span></h2><div class="words">${it.map(c=>`<div class="wl"><b>${esc(c.lab)}</b></div>`).join('')}</div></div>`}).join('')||'<p class="empty-s">Nothing matches that search.</p>'}
$('clQ').addEventListener('input',list);
$('clModes').onclick=e=>{const b=e.target.closest('.mode');if(!b)return;mode=b.dataset.m;lsSet('cl-mode',mode);home()};
$('clVerbs').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;verbs[b.dataset.k]=!verbs[b.dataset.k];home()};
$('clSizes').onclick=e=>{const b=e.target.closest('button');if(!b)return;N=+b.dataset.s;home()};
$('clStart').onclick=()=>begin(clGen(N,verbs),mode==='pick'?'clpick':'cltype',mode);
function begin(items,scope,m){R={id:'t'+Date.now(),scope,mode:m,at:Date.now(),items,i:0,ok:0,ko:0,done:false,fails:[],rseen:{},rfail:{}};
 $('clPick').hidden=m!=='pick';$('clType').hidden=m!=='type';sub('clTest');card()}
function bar(){const n=R.items.length;$('clCount').textContent=`${R.i+(R.done?1:0)}/${n}`;$('clBarH').style.width=R.ok/n*100+'%';$('clBarM').style.width=R.ko/n*100+'%'}
function card(){const it=R.items[R.i];R.done=false;R.ans='';bar();
 $('clKind').textContent=R.mode==='pick'?'Which verb goes in the gap?':'Write the correct form of make, get or do';$('clNum').textContent=R.i+1;
 $('clD').innerHTML='“'+gapHtml(it.sent)+'”';
 for(const b of $('clPick').children){b.disabled=false;b.className='opt'}
 const inp=$('clIn');inp.value='';inp.className='rsin';inp.disabled=false;$('clBtns').hidden=false;$('clFb').hidden=true;
 $('clCard').animate([{transform:'translateY(14px)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.2,1.2,.4,1)'});
 if(R.mode==='type')setTimeout(()=>{try{inp.focus({preventScroll:true})}catch(e){}},40)}
function check(ans,btn){
 if(!R||R.done)return;const it=R.items[R.i];
 const a=String(ans||'').trim().toLowerCase().replace(/[.,!?]/g,'').replace(/\s+/g,' ');if(ans!==null&&!a)return;
 const ok=ans!==null&&(R.mode==='pick'?it.verbs.includes(a):it.forms.includes(a));
 R.done=true;R.ans=ans===null?'':a;ok?R.ok++:R.ko++;
 R.rseen[it.lab]=(R.rseen[it.lab]||0)+1;if(!ok){R.rfail[it.lab]=(R.rfail[it.lab]||0)+1;R.fails.push({...it,you:R.ans})}
 if(R.mode==='pick'){for(const b of $('clPick').children){b.disabled=true;if(it.verbs.includes(b.dataset.v))b.classList.add('should')}if(btn)btn.classList.add(ok?'good':'bad')}
 bar();fb(ok,it)}
function fb(ok,it,claudeOk){
 const inp=$('clIn');inp.disabled=true;inp.className='rsin '+(ok?'good':'bad');$('clBtns').hidden=true;
 $('clD').innerHTML='“'+gapHtml(it.sent,it.model,'clfill')+'”';
 const f=$('clFb');f.hidden=false;f.className='fb '+(ok?'ok':'ko');
 const others=it.forms.filter(x=>x!==it.model);
 f.innerHTML=`<div class="verdict ${ok?'ok':'ko'}" id="clVerd">${ok?'CORRECT':'INCORRECT'}</div>
 ${ok?'':`<p class="yours">${R.ans?`You ${R.mode==='pick'?'picked':'wrote'}: <s>${esc(R.ans)}</s>`:'No answer given'}</p>`}
 <div class="chg"><span style="border-left:4px solid ${VC[it.verbs[0]]}">${esc(it.lab)}</span><span>Form here: ${esc(it.model)}</span>${others.length?`<span>Also correct: ${esc(others.join(', '))}</span>`:''}</div>
 <div id="clClaude"></div>
 <div class="row" style="margin-top:14px"><button class="btn primary" id="clNext">${R.i+1<R.items.length?'Next':'See result'}</button>${!ok&&R.ans&&sample?'<button class="btn" id="clAsk">Ask Claude: is mine also right?</button>':''}</div>`;
 $('clNext').onclick=next;const a=$('clAsk');if(a)a.onclick=()=>ask(it);
 setTimeout(()=>{try{$('clNext').focus({preventScroll:true})}catch(e){}},30)}
async function ask(it){
 const box=$('clClaude'),btn=$('clAsk');if(!btn)return;btn.disabled=true;btn.textContent='Asking Claude…';
 const prompt=`You are marking a Cambridge C1 English exercise on collocations with make, get and do.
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
   $('clIn').className='rsin good';$('clFb').className='fb ok';const vd=$('clVerd');vd.className='verdict ok';vd.textContent='CORRECT (checked by Claude)';bar()}
 }catch(e){if(e&&e.code==='not_granted'){sample=null;btn.remove();return}
  box.innerHTML=`<p class="meta">Claude couldn't check it right now${e&&e.code==='rate_limited'?' (too many requests, wait a moment)':''}.</p>`;btn.disabled=false;btn.textContent='Ask Claude: is mine also right?'}}
function next(){if(!R||!R.done)return;R.i++;R.done=false;if(R.i>=R.items.length)finish(true);else card()}
$('clPick').onclick=e=>{const b=e.target.closest('.opt');if(b&&!b.disabled)check(b.dataset.v,b)};
$('clIn').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();check($('clIn').value)}});
$('clCheck').onclick=()=>check($('clIn').value);$('clPass').onclick=()=>check(null);
document.addEventListener('keydown',e=>{if($('vCL').hidden||!R)return;
 if(e.key==='Enter'&&R.done&&e.target.tagName!=='BUTTON'){e.preventDefault();next();return}
 if(R.mode==='pick'&&!R.done&&['1','2','3'].includes(e.key)){const b=$('clPick').children[+e.key-1];check(b.dataset.v,b)}});
$('clQuit').onclick=()=>{if(!R)return;if(!R.i&&!R.done){R=null;home();sub('clHome');return}finish(false)};
function failHtml(t){return (t.fails||[]).map(f=>`<div class="rsf"><div>${esc(f.s)}</div><div class="meta">${f.you?`<s>${esc(f.you)}</s> → `:''}<b>${esc(f.a)}</b> · ${esc(f.lab)}</div></div>`).join('')}
function finish(complete){
 const r=R;R=null;const done=r.i+(r.done?1:0);
 const rec={id:r.id,kind:'cl',scope:r.scope,at:r.at,cats:[],total:r.items.length,done,ok:r.ok,ko:r.ko,ms:Date.now()-r.at,complete,failed:[],wrong:{},seen:[],
  fails:r.fails.map(x=>({s:plain(x.sent,'____'),a:x.model,lab:x.lab,you:x.you})),rseen:r.rseen,rfail:r.rfail};
 if(done)saveTest(rec);
 const pct=done?Math.round(rec.ok/done*100):0;
 $('clDoneLbl').textContent=`Make / get / do · ${r.mode==='pick'?'Which verb?':'Write the form'} · ${complete?'Finished':'Saved as unfinished'}`;
 $('clStats').innerHTML=`<div><b style="color:var(--hit)">${rec.ok}</b><span>Right</span></div><div><b style="color:var(--miss)">${rec.ko}</b><span>Wrong</span></div><div><b>${fmtTime(rec.ms)}</b><span>Time</span></div>`;
 $('clFails').innerHTML=failHtml(rec);$('clFailBox').hidden=!r.fails.length;
 $('clRetry').hidden=!r.fails.length;$('clRetry').textContent=`Review missed sentences (${r.fails.length})`;
 $('clRetry').onclick=()=>begin(shuffle(r.fails.map(({you,...x})=>x)),'clreview',r.mode);
 sub('clDone');
 const el=$('clScore'),t0=performance.now();const tick=now=>{const p=Math.min((now-t0)/900,1);el.textContent=Math.round(pct*(1-Math.pow(1-p,3)))+'%';if(p<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)}
$('clBack').onclick=()=>{home();sub('clHome')};
$('tabCL').onclick=()=>{if(!R){home();sub('clHome')}show('vCL')};
window.__cl={failHtml,home,_gen:clGen,_tpl:TPL};
}
