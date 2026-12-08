// Lee los scripts originales aplicándoles las correcciones aprobadas por César, para que
// las pruebas de equivalencia sigan exigiendo que todo lo demás sea idéntico.
// referencia/ no se modifica.
import { readFileSync } from 'node:fs';
import { SKIP } from '../data/rs';

/** [archivo, texto original, texto corregido, veces que aparece] */
const CORRECTIONS: [string, string, string, number][] = [
  // "Lucía arrived" salía como "Lucían arrived": la í no contaba como letra.
  ['lex.js', '\\b([Aa]) (?=', '(?<![A-Za-zÀ-ÿ])([Aa]) (?=', 1],
  ['lex.js', '\\b([Aa])n (?=', '(?<![A-Za-zÀ-ÿ])([Aa])n (?=', 1],
  // "My friends and I was hoping to…"
  ['col.js', 'finally managed|was hoping] to', 'finally managed|{~was} hoping] to', 1],
  // "a strong recommendations"
  [
    'gm.js',
    '[a clear|several|a strong] recommendation[s]',
    '[a clear recommendation|several recommendations|a strong recommendation]',
    1,
  ],
  // No / none / not: se quita "She has got not much time".
  ['nn.js', "not¦nq¦{S~have} got __ much time, so let's be quick.\n", '', 1],
  // "No, thanks." también es correcto: cuenta como acierto y deja de ser el error de Spot.
  ['nn.js', '"__, thanks."¦no\n', '"__, thanks."¦not\n', 1],
  [
    'nn.js',
    'want=right(it),ok=v===want;',
    `want=right(it),ok=v===want||(v==='no'&&want==='none'&&it.s==='"Any questions?" "__, thanks."');`,
    1,
  ],
  // '"none, I think."': mayúscula también cuando el hueco abre una intervención entre comillas.
  ['nn.js', '/^["“]?__/.test(s)', '/^["“]?__|[?.!]["”] ["“]__/.test(s)', 1],
  // "I warned us…": quien avisa es otra persona
  ['nn.js', "{S} warned us __ to", "{N} warned us __ to", 1],
  // no se "stays in" un restaurante
  ['nn.js', "The [hotel|restaurant] was __ better", "The hotel was __ better", 1],
  // "answered the phone when I wrote"
  ['nn.js', "__ one [answered the phone|came to the meeting|replied to my message] when I [called|wrote].", "__ one [answered the phone when I called|came to the meeting|replied to my message when I wrote].", 1],
  // "their mind": solo sujetos en singular
  ['nn.js', "made up {P} mind.\n", "made up {P} mind.¦¦¦sg\n", 1],
  // "our job": solo sujetos en singular
  ['nn.js', "{P} car was stolen too.\n", "{P} car was stolen too.¦¦¦sg\n", 1],
  // "Lucía'd better"
  ['nn.js', "[You'd|We'd|{N}'d] better", "[You'd|We'd] better", 1],
  // "petrol… in the till"
  ['nn.js', "We needed [milk|petrol|change], but there was __ [at home|in the station|in the till].", "We needed [milk, but there was __ at home|petrol, but there was __ in the station|change, but there was __ in the till].", 1],
  // "the new car… what the agent said"
  ['nn.js', "The new [flat|office|car] is __ bigger than the old one, despite what [the agent|the salesman] said.", "The new [flat is __ bigger than the old one, despite what the agent|office is __ bigger than the old one, despite what the agent|car is __ bigger than the old one, despite what the salesman] said.", 1],
  // Passive, mejoras de corrección aprobadas: números en cifra,
  [
    'pv.js',
    ".trim().replace(/^that /,'')}",
    ".trim().replace(/^that /,'').replace(/\\b(?:a|one) hundred\\b/g,'100').replace(/\\b(?:a|one) million\\b/g,'1 million').replace(/\\bnineteenth\\b/g,'19th').replace(/\\b(two|three|four|six|seven|eight|ten)\\b/g,w=>({two:'2',three:'3',four:'4',six:'6',seven:'7',eight:'8',ten:'10'})[w])}",
    1,
  ],
  // "has recently been replaced" y "the fish was / were fed".
  [
    'pv.js',
    'acc:alt?expand(segs,alt):expand(segs),rules',
    "acc:expand(...[vp,...(['the fish','the series','the whole class'].includes(o[0])?[T.ps(pn==='3s'?'3p':'3s',v,m)]:[])].flatMap(x=>{const l=[[sg(x),sg(o[3]||''),byA,sg(tm||'')]];if(!vague&&tm)l.push([sg(x),sg(o[3]||''),sg(tm),sg('by '+ag.a)]);if(tm==='recently')for(const y of [x.replace(' ',' recently '),x.replace(' been ',' been recently ')])l.push([sg(y),sg(o[3]||''),byA]);return l})),rules",
    1,
  ],
  [
    'pv.js',
    'acc:expand(segs,alt),rules',
    "acc:expand(segs,alt,...(tm==='recently'?[0,1].map(g=>[sg(haveF(k,ow.p,g).replace(' ',' recently ')),sg(ow.r),sg(j.o),sg(j.v.pp)]):[])),rules",
    1,
  ],
  // Passive: frases sin sentido, recombinadas con opciones que ya existían.
  ['pv.js', "[['three new nurses','p'],['a new chef','s'],['a lawyer','s']]", "[['three new nurses','p',null,null,[['the hospital','s']]],['a new chef','s',null,null,[['the restaurant','s']]],['a lawyer','s']]", 1],
  ['pv.js', "[['passports','p'],['the results','p'],['the tickets','p'],['all the bags','p']]", "[['passports','p',null,null,[['the inspector','s'],['the security staff','p']]],['the results','p',null,null,[['two engineers','p'],['the inspector','s']]],['the tickets','p',null,null,[['the inspector','s'],['the security staff','p']]],['all the bags','p',null,null,[['the inspector','s'],['the security staff','p']]]]", 1],
  ['pv.js', "[['the building','s'],['the kitchen','s'],['the bridges','p']]", "[['the building','s'],['the kitchen','s',null,null,[['a health inspector','s']]],['the bridges','p',null,null,[['engineers','p']]]]", 1],
  ['pv.js', "[['new software','s'],['solar panels','p'],['a new boiler','s'],['security cameras','p']]", "[['new software','s',null,null,[['the IT department','s']]],['solar panels','p',null,null,[['an engineer','s']]],['a new boiler','s',null,null,[['an engineer','s']]],['security cameras','p']]", 1],
  ['pv.js', "[['the software','s'],['the timetable','s'],['the website','s']]", "[['the software','s',null,null,[['the IT team','s']]],['the timetable','s',null,null,[['the station staff','p']]],['the website','s',null,null,[['the IT team','s']]]]", 1],
  ['pv.js', "[['the walls','p'],['this portrait','s'],['the kitchen','s']]", "[['the walls','p',null,null,[['my uncle','s'],['the students','p']]],['this portrait','s'],['the kitchen','s',null,null,[['my uncle','s'],['the students','p']]]]", 1],
  ['pv.js', "[['the parcel','s'],['the new furniture','s'],['the letters','p'],['the pizzas','p']]", "[['the parcel','s'],['the new furniture','s',null,null,[['a courier','s']]],['the letters','p'],['the pizzas','p',null,null,[['a courier','s']]]]", 1],
  ['pv.js', "[['the offices','p'],['the windows','p'],['the hotel rooms','p'],['the beach','s']]", "[['the offices','p',null,null,[['a cleaning company','s']]],['the windows','p'],['the hotel rooms','p',null,null,[['a cleaning company','s']]],['the beach','s']]", 1],
  ['pv.js', "['her first novel','s']", "['her first novel','s',null,null,[['a small publisher','s']]]", 1],
  ['pv.js', "['plastic','s',null,'in almost everything']", "['plastic','s',null,'in almost everything',[['many companies','p']]]", 1],
  ['pv.js', "[['the road','s'],['the factory','s'],['the airport','s']]", "[['the road','s',null,null,[['the police','p'],['the authorities','p']]],['the factory','s',null,null,[['the owners','p'],['the authorities','p']]],['the airport','s',null,null,[['the police','p'],['the authorities','p']]]]", 1],
  ['pv.js', "[['a gang of teenagers','s'],['two men in masks','p']],'vP']", "[['a gang of teenagers','s'],['two men in masks','p']],'vPX']", 1],
  ['pv.js', "[['the fire','s'],['the earthquake','s'],['the storm','s']],'P']", "[['the fire','s'],['the earthquake','s'],['the storm','s']],'PX']", 1],
  ['pv.js', "[['the storm','s'],['the flood','s'],['a falling tree','s']],'P']", "[['the storm','s'],['the flood','s'],['a falling tree','s']],'PX']", 1],
  ['pv.js', "['the neighbours\\' cat','s']],'P']", "['the neighbours\\' cat','s']],'PX']", 1],
  ['pv.js', "['the thieves','3p',1]", "['the thieves','3p',1,1]", 1],
  ['pv.js', "['the escaped prisoner','3s',1]", "['the escaped prisoner','3s',1,1]", 1],
  ['pv.js', "'a new product',''", "'a new product','wn'", 1],
  ['pv.js', "'on a secret project',''", "'on a secret project','w'", 1],
  ['pv.js', "'a huge bonus','h'", "'a huge bonus','hw'", 1],
  ['pv.js', "'a deal with a Chinese firm','n'", "'a deal with a Chinese firm','nw'", 1],
  ['pv.js', "'selling the business',''", "'selling the business','wn'", 1],
  ['pv.js', "'over a million a year',''", "'over a million a year','w'", 1],
  ['pv.js', "'the country','h'", "'the country','hn'", 1],
  ['pv.js', "'teeth','h'", "'teeth','hy'", 1],
  ['pv.js', "'eyes','h'", "'eyes','hy'", 1],
  ['pv.js', "'dog','h'", "'dog','hy'", 1],
  ['pv.js', "'tax return','h'", "'tax return','hy'", 1],
  ['pv.js', "|servicing','car','h'", "|servicing','car','hy'", 1],
  ['pv.js', "'suit',''", "'suit','s'", 1],
  ['pv.js', "'CV',''", "'CV','s'", 1],
  ['pv.js', "'watch',''", "'watch','s'", 1],
  ['pv.js', "'new house',''", "'new house','d'", 1],
  ['pv.js', "m=T.m?rnd(T.m):null;", "m=T.m?rnd(tk==='mperf'&&/X/.test(s.f)?T.m.filter(x=>x!=='should'):T.m):null;", 1],
  ['pv.js', "if(T.tm&&!/H/.test(s.f)&&(T.must||chance(.6))){tm=rnd(T1[T.tm]);", "const SKIP={build:['yesterday','last week','two days ago','this week','tomorrow','next week','on Friday','by Friday'],'this building':['yesterday','last week','two days ago','this week','tomorrow','next week','on Friday','by Friday'],record:['every day','every week','twice a year'],pay:['every day'],feed:['twice a year'],'the dishes':['twice a year']},skip=[...(SKIP[v.b]||[]),...(SKIP[o[0]]||[])],pool=T.tm?T1[T.tm].filter(x=>!skip.includes(x)):[];\n if(pool.length&&!/H/.test(s.f)&&(T.must||chance(.6))){tm=rnd(pool);", 1],
  ['pv.js', "rnd(IV.filter(x=>!/h/.test(x.f)||sb[2]))", "rnd(IV.filter(x=>(!/h/.test(x.f)||sb[2])&&!(sb[3]&&/w/.test(x.f))))", 1],
  ['pv.js', "ow=wpick(OW),rules=[];", "ow=wpick(/s/.test(j.f)?OW.filter(o=>o.p!=='3p'):OW),rules=[];", 1],
  ['pv.js', "const tm=k==='ps'||chance(.6)?rnd(CT[k].tm):null;", "const pool=k==='ps'&&/y/.test(j.f)?['once a year']:k==='ps'&&/m/.test(j.f)?['every month','every week']:/d/.test(j.f)&&['past','will','goingto'].includes(k)?[]:CT[k].tm;\n const tm=pool.length&&(k==='ps'||chance(.6))?rnd(pool):null;", 1],
  ['pv.js', "'hair','h'", "'hair','hm'", 1],
  ['pv.js', "'flat','h'", "'flat','hm'", 1],
  ['pv.js', "'grass','h'", "'grass','hm'", 1],
  // Reported speech, mejoras de corrección aprobadas por César: cifras y grafía americana,
  [
    'rs.js',
    ".replace(/\\s+/g,' ').trim().replace(/^that /,'')}",
    ".replace(/\\b(two|three|four|eight|nine)\\b/g,w=>({two:'2',three:'3',four:'4',eight:'8',nine:'9'})[w]).replace(/\\borganiz(?=e|ing\\b)/g,'organis').replace(/\\bapologiz(?=e|ing\\b)/g,'apologis').replace(/\\bpractic(?=(?:e|es|ed|ing)\\b)/g,'practis').replace(/\\bcancel(?=(?:ed|ing)\\b)/g,'cancell').replace(/\\bneighbor/g,'neighbour').replace(/\\bcenter\\b/g,'centre').replace(/\\bmom\\b/g,'mum').replace(/\\s+/g,' ').trim()}",
    1,
  ],
  // "that" solo en afirmaciones y "'d to" no es "had to",
  ['rs.js', "let u=norm(raw);\n const vs=/'d\\b/.test(u)?[u.replace(/'d\\b/g,' had')", "const nt=s=>it.ty==='s'?s.replace(/^that /,''):s;let u=nt(norm(raw));\n const vs=/'d\\b/.test(u)?[u.replace(/'d\\b(?! to\\b)/g,' had')", 1],
  ['rs.js', 'x=norm(x.slice(fn.length+1))', 'x=nt(norm(x.slice(fn.length+1)))', 1],
  // "a day later",
  ['rs.js', "['the next day','the following day','the day after']]", "['the next day','the following day','the day after','a day later']]", 1],
  // "would have to", "how it worked", "recently / lately" en medio y el tiempo delante.
  ['rs.js', 'let direct,frame,fh,segs,alts=null;', 'let direct,frame,fh,segs,alts=null,lists=null;', 1],
  [
    'rs.js',
    'rules.unshift(`${T.n} → ${T.to}`);',
    "{const head=segs.slice(0,-3),[vb,cm,ts]=segs.slice(-3),vs=sg(tm&&(tk==='must'||tk==='haveto')?[...vb.a,'would have to '+v.b]:vb.a),c=cm.a[0],cs=sg(c.includes('how it works')?[c,c.replace('how it works','how it worked')]:[c]);lists=[[...head,vs,cs,ts]];if(tm&&(tm[0]==='recently'||tm[0]==='lately'))lists.push([...head,sg(vs.a.flatMap(x=>[x.replace(' ',' '+tm[0]+' '),x.replace(' been ',' been '+tm[0]+' ')])),cs]);if(tm&&ty==='s')lists.push([sg(ts.a.filter(t=>t!=='then')),...head,vs,cs])}\n  rules.unshift(`${T.n} → ${T.to}`);",
    1,
  ],
  ['rs.js', 'acc:alts?expand(segs,alts):expand(segs),rules', 'acc:lists?expand(...lists):alts?expand(segs,alts):expand(segs),rules', 1],
  // Reported speech: `book` repetido, doble espacio y combinaciones sin sentido. La tabla de
  // exclusiones es la de src/data/rs.ts; aquí se le enseña al original a respetarla.
  ['rs.js', 'book|books|booked|booked|booking|the flights|c\n', '', 1],
  ['rs.js', '|[a table for four/the hotel/{this} restaurant]|c', '|[the flights/a table for four/the hotel/{this} restaurant]|c', 1],
  ['rs.js', "x.split('/').join('|')+']'))},f=v.f,", `x.split('/').join('|')+']')).trim()},K=(${JSON.stringify(SKIP)})[v.b+' '+v.c]||{},f=v.f,`, 1],
  ['rs.js', 'if(/[xmk]/.test(f)||hasYOU)return null;', "if(/[xmk]/.test(f)||hasYOU||K.cmd==='no')return null;", 1],
  ['rs.js', "const ck=/b/.test(f)?'neg':rnd(['imp','imp','neg','req']);", "const kinds=K.cmd==='pos'?['imp','imp','req']:K.cmd==='imp'?['imp']:['imp','imp','neg','req'];const ck=/b/.test(f)||K.cmd==='neg'?'neg':rnd(kinds);", 1],
  [
    'rs.js',
    'const tm=!/n/.test(f)&&chance(.45)?rnd(TM.fut.filter(t=>!/year|month|after tomorrow/.test(t[0]))):null;',
    'const pool=/n/.test(f)?[]:TM.fut.filter(t=>!/year|month|after tomorrow/.test(t[0])&&!(K.tm||[]).includes(t[0]));\n  const tm=pool.length&&chance(.45)?rnd(pool):null;',
    1,
  ],
  ['rs.js', 'if(su.name&&su.d===sp.n)return null;', 'if(su.name&&su.d===sp.n)return null;if((K.s||[]).some(n=>su.d.endsWith(n)))return null;', 1],
  ['rs.js', 'let ks=Object.keys(TN).filter(k=>TN[k].ok(f));', 'let ks=Object.keys(TN).filter(k=>TN[k].ok(f)&&!(K.t||[]).includes(k));', 1],
  ['rs.js', 'if(!o.length)return null;[wh,tk]=rnd(o)}', "const asked=o.filter(([w,k])=>!(K.q||[]).some(x=>x===w||x===w+' '+k));if(!asked.length)return null;[wh,tk]=rnd(asked)}", 1],
  [
    'rs.js',
    'let tm=(!TIMEQ.includes(wh)&&tc&&!/n/.test(f)&&chance(.65))?rnd(TM[tc]):null;',
    'const pool=tc&&!/n/.test(f)?TM[tc].filter(t=>!(K.tm||[]).includes(t[0])):[];\n  let tm=(!TIMEQ.includes(wh)&&pool.length&&chance(.65))?rnd(pool):null;',
    1,
  ],
];

export function readOriginal(file: string): string {
  let source = readFileSync(new URL(`../../referencia/${file}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  for (const [f, from, to, times] of CORRECTIONS) {
    if (f !== file) continue;
    const parts = source.split(from);
    if (parts.length - 1 !== times) throw new Error(`La corrección de ${file} ya no encaja: ${from}`);
    source = parts.join(to);
  }
  return source;
}
