# Prueba: banco de frases revisadas (10 collocations)

La app no ha cambiado. 40 frases por collocation salidas del generador actual, filtradas por
separado por Claude y por Codex; solo entra lo que aceptan los dos. No se ha reescrito ni
inventado ninguna frase. La palabra en negrita es la respuesta del hueco.

Las 10 collocations se eligieron a propósito con varias problemáticas: la proporción de
descartes no vale para las 143.

## Resultado

De 400 candidatas se descartan 109. Claude rechazó 101, Codex 52, coincidieron en 44.

| Collocation | Candidatas | Descartadas | Quedan | En el banco |
|---|---|---|---|---|
| make a decision | 40 | 9 | 31 | 15 |
| make money | 40 | 24 | 16 | 15 |
| make an improvement | 40 | 16 | 24 | 15 |
| make the right choice | 40 | 14 | 26 | 15 |
| get lost | 40 | 1 | 39 | 15 |
| give someone a ring | 40 | 6 | 34 | 15 |
| give someone a call | 40 | 19 | 21 | 15 |
| give someone a hard time | 40 | 2 | 38 | 15 |
| make a recommendation | 40 | 18 | 22 | 15 |
| give a lecture | 40 | 0 | 40 | 15 |

Ojo: "15 en el banco" no significa 15 frases distintas. En *give someone a ring* y *give
someone a hard time* son solo 3 modelos de frase que cambian de nombre.

## Para que decidas

- **Calidad.** Los errores claros desaparecen, pero siguen pasando frases algo forzadas
  ("The Smiths are going to make a brave choice tomorrow").
- **Variedad.** Filtrar quita las frases malas pero no crea variedad. En *give someone a ring*
  o *give someone a hard time* el artefacto solo tiene 3 plantillas. Tener más exigiría frases
  nuevas, que hoy CLAUDE.md no permite.
- **Respuestas ambiguas.** En *make a recommendation*, "give a recommendation" también es
  correcto, y en la app cuenta como fallo.

## make a decision

**Entran en el banco**

- Oliver is hoping to **make** the final decision on who gets the job.
- According to Alice, Ben **made** a decision about the new job.
- My brother and I are **making** the final decision on the holiday today.
- Eva will **make** a big decision later.
- They **made** a decision about which university to go to.
- They had already **made** the final decision on the holiday by the time Carmen arrived.
- Alex had already **made** a decision about which university to go to by the time the others got there.
- We are **making** the final decision on the holiday.
- Lucía **made** a decision in a hurry.
- You **made** an important decision two days ago.
- Zoe has recently **made** the final decision on the project.
- Maya is **making** the final decision on the new office this week.
- She **made** a decision about the wedding venue.
- It's about time Luca and his sister **made** a decision about the budget.
- Has Eva **made** the final decision on the project yet?

**Ejemplos descartados**

- ~~My friends and I was hoping to make the final decision on who gets the job.~~
- ~~We're making a decision about the wedding venue these days.~~
- ~~Have you ever made a decision about which university to go to?~~
- ~~My girlfriend has never made the final decision on the new office.~~
- ~~My brother and I were making a decision about the new job when it started to rain.~~

## make money

**Entran en el banco**

- You can't **make** money without spending some first.
- Our neighbours **made** some extra money selling old clothes two days ago.
- Pablo usually **makes** good money as a tutor.
- Did Clara **make** money last month?
- Laura often **makes** good money from tourism.
- Alex is **making** money right now.
- They aren't **making** good money from tourism.
- Luca always **makes** a lot of money selling old clothes.
- Harry is **making** some extra money selling old clothes.
- I have already **made** some extra money from my blog.
- My mum has already **made** a lot of money from her blog.
- Lena used to **make** good money from her blog.
- Our manager used to **make** good money selling old clothes.
- He **made** good money online.
- Martin **made** a lot of money as a tutor.

**Ejemplos descartados**

- ~~They made money two days ago.~~
- ~~You don't make a lot of money as a tutor very often.~~
- ~~I'm pretty sure my cousin will make money this weekend.~~
- ~~Oliver was making some extra money online when the fire alarm went off.~~
- ~~Jonas doesn't make money very often.~~

## make an improvement

**Entran en el banco**

- You ought to **make** a few improvements to the service.
- My brother and I want to **make** some improvements to the service.
- I heard that my boyfriend **made** a big improvement in his pronunciation.
- My boss promised to **make** some improvements to the kitchen.
- Zoe **made** a real improvement in her writing last year.
- Yuki has just **made** a noticeable improvement in her grades.
- Luca has finally **made** some improvements to the website.
- Why don't you **make** some improvements to the kitchen?
- My brother and I have already **made** a noticeable improvement in our pronunciation.
- I **made** a real improvement in my times.
- I **made** a huge improvement in my pronunciation.
- Amira **made** a big improvement in her times a few days ago.
- He has just **made** a huge improvement in his grades.
- I won't **make** any improvements to the service.
- Elena has just **made** a big improvement in her times.

**Ejemplos descartados**

- ~~My brother and I had already made a noticeable improvement in our times by the time the meeting started.~~
- ~~When did our new colleagues make a big improvement in their grades?~~
- ~~According to Grace, our neighbours made a huge improvement in their pronunciation this morning.~~
- ~~The hotel has finally made some improvements to the house.~~
- ~~The shop made a few improvements to the kitchen on Friday.~~

## make the right choice

**Entran en el banco**

- My cousins have already **made** the right choice.
- Aisha **made** the right choice yesterday.
- Yuki **made** a sensible choice.
- Sarah has already **made** a smart choice.
- You **made** the wrong choice last week.
- The Smiths are going to **make** a brave choice tomorrow.
- My daughter will **make** a sensible choice on Friday.
- He's going to **make** a good choice.
- Apparently, Clara **made** the right choice when she chose that university.
- My grandmother is going to **make** the right choice about the job this weekend.
- My dad is going to **make** the right choice on Friday.
- He had already **made** the right choice by the time the others got there.
- My husband **made** a brave choice.
- I'm pretty sure my wife will **make** the right choice next week.
- My dad didn't **make** a sensible choice last week.

**Ejemplos descartados**

- ~~My neighbour is going to make the right choice when he chose that university this weekend.~~
- ~~When did Tom make a good choice?~~
- ~~Ben has already made the right choice when he chose that university.~~
- ~~Oliver won't make a good choice next week.~~
- ~~We won't make a brave choice.~~

## get lost

**Entran en el banco**

- I heard that she **got** lost in the old town yesterday.
- It's the second time Pablo has **got** lost in the old town today.
- I hope Julia doesn't **get** lost on the way to the hotel this time.
- Jack hardly ever **gets** lost in the old town.
- They keep **getting** lost in the underground.
- My neighbour used to **get** lost without a map when he was younger.
- When did my dad **get** lost in the old town?
- It's the second time Ryan has **got** lost in the forest this month.
- Did my uncle **get** lost on the way to the hotel?
- Our neighbours usually **get** lost without a map.
- My parents don't **get** lost in big cities very often.
- I hope he doesn't **get** lost in the old town again.
- She keeps **getting** lost in big cities.
- Have you ever **got** lost in the underground?
- He keeps **getting** lost in the forest.

**Ejemplos descartados**

- ~~It's the second time we've got lost in big cities today.~~

## give someone a ring

**Entran en el banco**

- I'll **give** you a ring when I get to work.
- I'll **give** you a ring when I get to the hotel.
- Why don't you **give** my sister a ring?
- I'll **give** you a ring when I get to the station.
- My in-laws **gave** me a ring this morning to say hello.
- Why don't you **give** her a ring?
- My cousin **gave** me a ring last night to say hello.
- Why don't you **give** them a ring?
- Why don't you **give** Alice a ring?
- Why don't you **give** us a ring?
- Why don't you **give** him a ring?
- Why don't you **give** Maya a ring?
- Why don't you **give** Peter a ring?
- Why don't you **give** me a ring?
- Why don't you **give** Clara a ring?

**Ejemplos descartados**

- ~~You gave me a ring last night to say hello.~~
- ~~We gave me a ring this morning to say hello.~~
- ~~Why don't you give you a ring?~~
- ~~You gave me a ring this morning to say hello.~~
- ~~I gave me a ring this morning to say hello.~~

## give someone a call

**Entran en el banco**

- My daughter will **give** me a call later.
- I'll **give** you a call when I land.
- I'll **give** you a call after the meeting.
- I'll **give** you a call tonight.
- Nadia will **give** the plumber a call on Friday.
- Remember to **give** my son a call tomorrow.
- My husband is going to **give** my flatmate a call tomorrow.
- My partner and I decided to **give** the bank a call.
- Why don't you **give** Rosa a call later?
- Aisha is hoping to **give** the dentist a call.
- Why don't you **give** them a call tomorrow?
- Could you **give** my cousins a call later, please?
- You must **give** my colleagues a call later.
- My best friend is going to **give** my brother and me a call later.
- Mark would like to **give** Arjun a call later.

**Ejemplos descartados**

- ~~Our new colleagues had already given my grandparents a call when they're free by the time Aisha arrived.~~
- ~~They gave the Smiths a call tomorrow.~~
- ~~I'm trying to give our manager a call later.~~
- ~~My sister and I have given Chloe a call when we're free.~~
- ~~You had already given my grandparents a call later by the time Rafael arrived.~~

## give someone a hard time

**Entran en el banco**

- Don't **give** Isabel a hard time, it wasn't her fault.
- My boss is **giving** me a hard time about the deadline.
- Don't **give** my grandparents a hard time, it wasn't their fault.
- My boss is **giving** me a hard time about being late.
- Don't **give** me a hard time, it wasn't my fault.
- The journalists **gave** my parents a really hard time.
- Don't **give** my in-laws a hard time, it wasn't their fault.
- Don't **give** Yuki a hard time, it wasn't her fault.
- Don't **give** Hannah a hard time, it wasn't her fault.
- Don't **give** my niece a hard time, it wasn't her fault.
- Don't **give** us a hard time, it wasn't our fault.
- My boss is **giving** me a hard time about the report.
- Don't **give** Lena a hard time, it wasn't her fault.
- The customers **gave** us a really hard time.
- The journalists **gave** me a really hard time.

**Ejemplos descartados**

- ~~Don't give you a hard time, it wasn't your fault.~~
- ~~Don't give Lucían a hard time, it wasn't her fault.~~

## make a recommendation

**Entran en el banco**

- The hospital will **make** a recommendation to the board next month.
- Marta has already **made** a recommendation to the government.
- The new manager will **make** a recommendation to the board.
- Sophie **made** a recommendation to the board last year.
- The company tried to **make** a recommendation to the committee.
- The two companies have finally **made** a recommendation to the government.
- Why don't you **make** a recommendation to the committee?
- The two companies had already **made** a recommendation to the government by the time George arrived.
- Did the firm **make** a recommendation to the committee?
- The shop has finally **made** several recommendations.
- The supermarket **made** a recommendation to the committee.
- The museum **made** a recommendation to the board on Monday.
- The supermarket is hoping to **make** a recommendation to the board later.
- Emma is planning to **make** a recommendation to the board.
- Why don't you **make** a recommendation to the board?

**Ejemplos descartados**

- ~~I'm pretty sure the supermarket will make a strong recommendations this weekend.~~
- ~~The two companies are thinking about making a clear recommendations.~~
- ~~Why don't you make a clear recommendations?~~
- ~~Marco is planning to make a clear recommendations.~~
- ~~Most airlines should make a clear recommendations.~~

## give a lecture

**Entran en el banco**

- My flatmate could **give** a public lecture at the university.
- Our neighbours will **give** a lecture on machine learning next month.
- My classmates would like to **give** a public lecture in Geneva.
- My partner was **giving** a lecture on renewable energy when the lights went out.
- Have you ever **given** a public lecture to first-year students?
- They are trying to **give** a guest lecture to first-year students.
- My aunt has already **given** an online lecture in Geneva.
- Have you ever **given** a lecture on urban design?
- Adam is planning to **give** a lecture on machine learning.
- My friends won't **give** a lecture on medieval history.
- My uncle has finally **given** a lecture on renewable energy.
- My sister and I **gave** a public lecture to first-year students last year.
- I **gave** an online lecture to first-year students this morning.
- My wife was about to **give** a guest lecture to first-year students when the phone rang.
- Kenji is planning to **give** a guest lecture at the university.
