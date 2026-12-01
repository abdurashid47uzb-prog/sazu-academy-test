const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
/* AI Speaking uchun server manzili. Bo'sh bo'lsa, brauzerdagi mahalliy tahlil ishlaydi.
   Server POST {transcript, level, topic, seconds, lang} qabul qilib
   {band, scores:{fluency,vocabulary,grammar,content}, tips:[...]} qaytarishi kerak.
   API kalitni hech qachon frontendga qo'ymang. */
const API_URL="";
let lang="uz",track="english",level="placement",Q=[],A=[],cur=0,name="";
const LV=["beginner","elementary","preintermediate","intermediate"];
const LN={beginner:"Beginner (A1)",elementary:"Elementary (A2)",preintermediate:"Pre-Intermediate (B1)",intermediate:"Intermediate (B2)",ielts:"IELTS"};
const sp=a=>a.map(x=>x.split("|"));
const W={
beginner:sp(["apple|olma|яблоко","book|kitob|книга","water|suv|вода","school|maktab|школа","friend|do‘st|друг","house|uy|дом","family|oila|семья","morning|ertalab|утро","happy|xursand|счастливый","small|kichik|маленький","city|shahar|город","teacher|o‘qituvchi|учитель"]),
elementary:sp(["usually|odatda|обычно","yesterday|kecha|вчера","expensive|qimmat|дорогой","borrow|qarzga olmoq|брать взаймы","arrive|yetib kelmoq|прибывать","weather|ob-havo|погода","invite|taklif qilmoq|приглашать","careful|ehtiyotkor|осторожный","journey|sayohat|путешествие","decide|qaror qilmoq|решать","healthy|sog‘lom|здоровый","quiet|tinch|тихий"]),
preintermediate:sp(["improve|yaxshilamoq|улучшать","experience|tajriba|опыт","opportunity|imkoniyat|возможность","environment|atrof-muhit|окружающая среда","probably|ehtimol|вероятно","instead|o‘rniga|вместо","suggest|taklif qilmoq|предлагать","reduce|kamaytirmoq|сокращать","available|mavjud|доступный","achievement|yutuq|достижение","avoid|qochmoq|избегать","confident|ishonchli|уверенный"]),
intermediate:sp(["consequence|oqibat|последствие","efficient|samarali|эффективный","perspective|nuqtayi nazar|точка зрения","maintain|saqlamoq|поддерживать","significant|sezilarli|значительный","approach|yondashuv|подход","evidence|dalil|доказательство","establish|tashkil etmoq|создавать","widespread|keng tarqalgan|распространённый","alternative|muqobil|альтернатива","assume|taxmin qilmoq|предполагать","contribute|hissa qo‘shmoq|вносить вклад"])};
const G={
beginner:sp(["I ___ a student.|am|is|are|be","She ___ a book.|has|have|having|haves","They ___ football.|play|plays|playing|played","There ___ a cat.|is|are|am|be","He ___ to school.|goes|go|going|gone","This is ___ apple.|an|a|the|some","My brother is ___ than me.|taller|tall|tallest|more tall","Yesterday I ___ at home.|was|were|am|be"]),
elementary:sp(["She has lived here ___ 2020.|since|for|during|from","If it rains, we ___ home.|will stay|stayed|stays|staying","This book is ___ than that one.|more interesting|interestinger|most interesting|interesting","You ___ wear a seat belt.|must|might to|can to|should to","He asked where I ___.|lived|live|am living|will live","There isn't ___ milk.|much|many|few|a few","We ___ dinner when she arrived.|were having|have|had|are having","I enjoy ___ books.|reading|read|to reading|reads"]),
preintermediate:sp(["If I ___ time, I would travel.|had|have|will have|would have","She suggested ___ earlier.|leaving|leave|to leave|left","I wish I ___ speak French.|could|can|will|may","Despite ___ tired, he continued.|being|be|was|to be","By the time we arrived, the film ___.|had started|starts|has started|was starting","You had better ___ a doctor.|see|to see|seeing|saw","The man ___ lives next door is a pilot.|who|which|where|whose","Unless you hurry, you ___ the bus.|will miss|missed|would miss|have missed"]),
intermediate:sp(["No sooner ___ the train left than it rained.|had|has|did|was","Had I known, I ___ you.|would have told|will tell|would tell|told","The proposal, ___ was revised, was approved.|which|who|where|what","She denied ___ the file.|having opened|to open|open|have open","It is essential that he ___ present.|be|is|was|being","The more you practise, ___ you become.|the better|better|best|the best","He talks as though he ___ everything.|knew|knows|has known|will know","Not only ___ late, but he forgot the documents.|was he|he was|he is|is he"])};
const TECH={
it:sp(["What does CPU mainly do?|Executes instructions|Stores files|Connects Wi-Fi|Displays images","What is RAM?|Temporary working memory|Permanent storage|A browser|A printer","Which is an operating system?|Linux|HTML|CSS|HTTP","What is a browser?|An app for opening websites|A computer chip|A database|A cable","What is a URL?|A web resource address|A processor|A file size|A password","What is an SSD used for?|Data storage|Audio playback|Internet routing|Screen display","What is cloud storage?|Remote data storage|Only USB storage|A keyboard|A monitor","Why create a backup?|To recover lost data|To change font|To speed up typing|To edit photos","What is phishing?|A scam to steal information|A file format|A computer game|A web browser","What is two-factor authentication?|An extra login check|Two monitors|Two passwords in one file|A faster CPU"]),
frontend:sp(["What is HTML used for?|Structuring web content|Database queries|Network routing|Image compression","What does CSS control?|Visual presentation|Database storage|User passwords|Server security","What can JavaScript add?|Interactivity|Power supply|Network cable|Image compression","Which CSS layout is one-dimensional?|Flexbox|SQL|HTTP|JSON","CSS Grid is useful for?|Two-dimensional layouts|Password hashing|Email delivery|Server hosting","What does the DOM represent?|A page as objects|A CSS colour|A server port|A database","What is responsive design?|Layout adapts to screen sizes|A database backup|A password|A browser extension","Which is a semantic HTML element?|<main>|<blue>|<size>|<bold>","What does an API allow?|Software systems to communicate|CSS to compile|A monitor to display|HTML to print","What is Git used for?|Tracking code changes|Styling buttons|Hosting images|Creating passwords"]),
backend:sp(["What does a web server do?|Handles requests and sends responses|Styles HTML|Draws icons|Edits images","What is a database used for?|Organising and storing data|Changing brightness|Writing CSS|Playing audio","What is an API endpoint?|A URL where a resource is accessed|A CSS selector|A keyboard shortcut|An image format","What is HTTP?|A web communication protocol|A programming language|A database|A design tool","What is SQL used for?|Querying relational databases|Designing logos|Compressing images|Playing video","What is authentication?|Verifying who a user is|Sorting CSS files|Making pages responsive|Editing photos","What is JSON used for?|Exchanging structured data|Managing pixels|Drawing icons|Editing photos","Why hash passwords?|To store a one-way representation|To show plain text|To animate buttons|To change colours","What is GET commonly used for?|Retrieving data|Deleting a database|Styling a page|Creating CSS","What is POST commonly used for?|Submitting data|Changing font size|Loading CSS|Drawing icons"])};
const T={
uz:{m:"“{x}” so‘zining ma’nosini toping.",e:"“{x}” ning inglizchasini toping.",g:"To‘g‘ri variantni tanlang: ",q:"Savol",prev:"← Oldingi",next:"Keyingi →",fin:"Yakunlash ✓",right:"To‘g‘ri javob",you:"Sizniki",none:"javob berilmagan",need:"Iltimos, ism-familiyangizni kiriting.",good:"Ajoyib natija! Keyingi bosqichga tayyorsiz.",mid:"Asosiy bilimlaringiz bor. Ko‘proq mashq qiling.",low:"Boshlang‘ich mavzularni takrorlash tavsiya etiladi.",hi:"Salom",sp:"Speaking",tryS:"Mikrofonni bosing va inglizcha gapiring",rec:"Yozilmoqda... to‘xtatish uchun yana bosing",noSR:"Brauzer ovozni matnga o‘girmaydi. Javobingizni yozing.",short:"Kamida bir necha gap ayting yoki yozing.",flu:"Ravonlik",voc:"Lug‘at",gra:"Grammatika va bog‘lanish",con:"Mazmun va uzunlik",w:"so‘z",srcAI:"Server AI tahlili",srcLoc:"Brauzer ichidagi tahlil (AI serveri ulanmagan)"},
ru:{m:"Выберите значение слова “{x}”.",e:"Как по-английски “{x}”?",g:"Выберите правильный вариант: ",q:"Вопрос",prev:"← Назад",next:"Далее →",fin:"Завершить ✓",right:"Правильный ответ",you:"Ваш ответ",none:"нет ответа",need:"Введите имя и фамилию.",good:"Отличный результат! Вы готовы к следующему этапу.",mid:"У вас есть база. Нужно больше практики.",low:"Рекомендуем повторить начальные темы.",hi:"Здравствуйте",sp:"Speaking",tryS:"Нажмите на микрофон и говорите по-английски",rec:"Идёт запись... нажмите ещё раз, чтобы остановить",noSR:"Браузер не распознаёт речь. Напишите ответ.",short:"Скажите или напишите хотя бы несколько предложений.",flu:"Беглость",voc:"Лексика",gra:"Грамматика и связность",con:"Содержание и объём",w:"слов",srcAI:"Анализ AI-сервера",srcLoc:"Анализ в браузере (AI-сервер не подключён)"},
en:{m:"Choose the meaning of “{x}”.",e:"Choose the English word for “{x}”.",g:"Choose the correct answer: ",q:"Question",prev:"← Previous",next:"Next →",fin:"Finish ✓",right:"Correct answer",you:"Your answer",none:"no answer",need:"Please enter your full name.",good:"Excellent result! You are ready for the next level.",mid:"You have a base. More practice is recommended.",low:"Reviewing foundational topics would help.",hi:"Hello",sp:"Speaking",tryS:"Press the mic and speak English",rec:"Recording... press again to stop",noSR:"Your browser can't transcribe speech. Type your answer instead.",short:"Say or write at least a few sentences.",flu:"Fluency",voc:"Vocabulary",gra:"Grammar & coherence",con:"Content & length",w:"words",srcAI:"Server AI analysis",srcLoc:"In-browser analysis (AI server not connected)"}};
const I={
uz:{h1:"Ingliz tili darajangizni 15 daqiqada aniqlang",hd:"Placement test, IELTS mini-test va AI yordamida Speaking tekshiruvi. Natijangiz bo‘yicha Sazu Academy mutaxassislari sizga mos guruhni tavsiya qiladi.",go:"Testni boshlash",ch:"Qaysi yo‘nalishda sinaysiz?",lvl:"Ingliz tili darajasini tanlang",st:"Testni boshlash"},
ru:{h1:"Узнайте свой уровень английского за 15 минут",hd:"Placement-тест, мини-тест IELTS и проверка Speaking с помощью AI. По результату специалисты Sazu Academy подберут вам группу.",go:"Начать тест",ch:"Какое направление выберете?",lvl:"Выберите уровень английского",st:"Начать тест"},
en:{h1:"Find your English level in 15 minutes",hd:"Placement test, IELTS mini-test and AI-powered Speaking check. Sazu Academy specialists will suggest the right group for you.",go:"Start test",ch:"Which direction do you choose?",lvl:"Choose your English level",st:"Start test"}};
const TOPICS={
beginner:["Introduce yourself: name, age, where you live.","Describe your family.","What do you do every morning?"],
elementary:["What did you do last weekend?","Describe your best friend.","What is your favourite food and why?"],
preintermediate:["Talk about a trip you remember well.","Why are you learning English? What are your plans?","Describe a person who has influenced you."],
intermediate:["Is technology making our lives better? Give reasons and examples.","Describe a challenge you overcame and what you learned.","Should students wear school uniforms? Discuss."],
ielts:["Part 2: Describe a place you would like to visit. Say where it is, what you would do there, and why you want to go.","Part 2: Describe a skill you learned recently. Say what it is, how you learned it, and why it is useful.","Part 3: How does social media change the way people communicate?"]};
const TARGET={beginner:25,elementary:40,preintermediate:60,intermediate:90,ielts:130};
const TIPS={uz:{len:"Javobingiz qisqa. Har bir fikrga sabab va misol qo‘shing.",conn:"Bog‘lovchilardan foydalaning: because, however, for example, also.",fill:"“um”, “uh” kabi to‘ldiruvchi so‘zlarni kamaytiring, to‘xtab o‘ylang.",voc:"Takrorlanuvchi so‘zlar ko‘p. Sinonimlar va aniqroq so‘zlar ishlating.",pace:"Tezligingizni 100–150 so‘z/daqiqaga yaqinlashtiring.",sent:"Gaplarni biroz uzunroq va to‘liqroq tuzing.",ok:"Yaxshi ish! Murakkabroq grammatika (shart gaplar, passiv) qo‘shib ko‘ring."},
ru:{len:"Ответ короткий. Добавьте причины и примеры.",conn:"Используйте связки: because, however, for example, also.",fill:"Уменьшите слова-паразиты (um, uh), лучше делайте паузу.",voc:"Много повторов. Используйте синонимы и более точные слова.",pace:"Приблизьте темп к 100–150 слов в минуту.",sent:"Стройте предложения чуть длиннее и полнее.",ok:"Хорошо! Добавьте более сложную грамматику (условные, пассив)."},
en:{len:"Your answer is short. Add reasons and examples.",conn:"Use linking words: because, however, for example, also.",fill:"Reduce fillers like um and uh; pause instead.",voc:"Many repeated words. Use synonyms and more precise vocabulary.",pace:"Aim for about 100–150 words per minute.",sent:"Build slightly longer, fuller sentences.",ok:"Good work! Try adding complex grammar (conditionals, passive)."}};

const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const q=(p,o,c,cat,lv)=>({p,o,c,cat,lv});
function pool(lv){const L=W[lv],g=G[lv],k=lang==="ru"?2:1,out=[];
 L.forEach((w,i)=>{const o=shuffle(L.filter((_,j)=>j!==i));
  let a=shuffle([w[k],...o.slice(0,3).map(x=>x[k])]);out.push(q(T[lang].m.replace("{x}",w[0]),a,a.indexOf(w[k]),"VOCABULARY",lv));
  a=shuffle([w[0],...o.slice(0,3).map(x=>x[0])]);out.push(q(T[lang].e.replace("{x}",w[k]),a,a.indexOf(w[0]),"VOCABULARY",lv))});
 g.forEach(x=>{const a=shuffle(x.slice(1));out.push(q(T[lang].g+x[0],a,a.indexOf(x[1]),"GRAMMAR",lv))});
 return out}
function buildQuestions(){
 if(track==="english"){
  if(level==="placement")return LV.flatMap(l=>shuffle(pool(l)).slice(0,5));
  return shuffle(pool(level==="ielts"?"intermediate":level)).slice(0,20).map(x=>({...x,lv:level}))}
 return shuffle(TECH[track].map(x=>{const a=shuffle(x.slice(1));return q(x[0],a,a.indexOf(x[1]),track.toUpperCase())}))}

function show(id){["site","quiz","speak","results","spRes"].forEach(s=>$("#"+s).classList.toggle("hidden",s!==id));window.scrollTo({top:0})}
function setTrack(t){track=t;$$(".direction-card").forEach(c=>c.classList.toggle("active",c.dataset.track===t));$("#englishLevels").classList.toggle("hidden",t!=="english"&&t!=="speaking")}
function startTest(){
 name=$("#studentName").value.trim();
 if(!name){$("#errorMessage").textContent=T[lang].need;$("#studentName").focus();return}
 $("#errorMessage").textContent="";level=$("#englishLevel").value;
 if(track==="speaking")return startSpeaking();
 Q=buildQuestions();A=Array(Q.length).fill(null);cur=0;
 $("#quizTrack").textContent=track.toUpperCase();
 $("#quizTitle").textContent=track==="english"?(level==="placement"?"English Placement Test":LN[level]):track.toUpperCase()+" TEST";
 $("#qTotal").textContent="/ "+Q.length;show("quiz");renderQuestion()}
function renderQuestion(){
 const x=Q[cur],N=Q.length,t=T[lang];
 $("#questionNumber").textContent=String(cur+1).padStart(2,"0");
 $("#questionLabel").textContent=t.q+" "+(cur+1);
 $("#questionText").textContent=x.p;$("#questionCategory").textContent=x.cat+(x.lv&&track==="english"?" · "+LN[x.lv]:"");
 const pc=Math.round((cur+1)/N*100);$("#progressBar").style.width=pc+"%";$("#progressText").textContent=pc+"%";
 const box=$("#answers");box.innerHTML="";
 x.o.forEach((o,i)=>{const b=document.createElement("button");b.className="answer-option"+(A[cur]===i?" chosen":"");
  const l=document.createElement("span");l.className="answer-letter";l.textContent=String.fromCharCode(65+i);
  const s=document.createElement("span");s.textContent=o;b.append(l,s);
  b.onclick=()=>{A[cur]=i;renderQuestion()};box.append(b)});
 $("#previousBtn").disabled=cur===0;
 $("#nextBtn").classList.toggle("hidden",cur===N-1);$("#finishBtn").classList.toggle("hidden",cur!==N-1);
 $("#previousBtn").textContent=t.prev;$("#nextBtn").textContent=t.next;$("#finishBtn").textContent=t.fin}
function finishTest(){
 const N=Q.length,ok=Q.filter((x,i)=>A[i]===x.c).length,empty=A.filter(a=>a===null).length,wrong=N-ok-empty,pc=Math.round(ok/N*100);
 let lvl;
 if(track==="english"&&level==="placement"){lvl=LN.beginner;LV.forEach(l=>{const s=Q.filter(x=>x.lv===l);if(s.filter(x=>A[Q.indexOf(x)]===x.c).length/s.length>=.6)lvl=LN[l]})}
 else if(track==="english")lvl=LN[level]+(pc<45?" · more practice":"");
 else lvl=pc>=80?"Advanced":pc>=60?"Intermediate":pc>=35?"Beginner":"Starter";
 show("results");$("#resName").textContent=T[lang].hi+", "+name+"!";
 $("#scorePercent").textContent=pc+"%";$("#scoreCircle").style.background=`conic-gradient(var(--g) ${pc*3.6}deg,var(--gl) 0deg)`;
 $("#levelResult").textContent=lvl;$("#levelDescription").textContent=pc>=75?T[lang].good:pc>=45?T[lang].mid:T[lang].low;
 $("#correctCount").textContent=ok;$("#wrongCount").textContent=wrong;$("#emptyCount").textContent=empty;
 $("#toSpeak").classList.toggle("hidden",track!=="english");
 const gr={};Q.forEach((x,i)=>{const g=gr[x.cat]||(gr[x.cat]={t:0,c:0});g.t++;if(A[i]===x.c)g.c++});
 const ta=$("#topicAnalysis");ta.innerHTML="";
 Object.entries(gr).forEach(([n,d])=>{const p=Math.round(d.c/d.t*100);ta.insertAdjacentHTML("beforeend",`<div class="topic-row"><div class="topic-info"><b>${n}</b><span>${p}%</span></div><div class="topic-bar"><span style="width:${p}%"></span></div></div>`)});
 const rv=$("#answerReview");rv.innerHTML="";
 Q.forEach((x,i)=>{const d=document.createElement("div");d.className="review-item";
  const b=document.createElement("b");b.textContent=(i+1)+". "+x.p;
  const good=A[i]===x.c,s=document.createElement("span");s.className=good?"review-good":"review-bad";s.textContent=good?"✓ ":"✕ ";
  const r=document.createElement("span");r.textContent=good?x.o[x.c]:`${T[lang].you}: ${A[i]===null?T[lang].none:x.o[A[i]]} · ${T[lang].right}: ${x.o[x.c]}`;
  d.append(b,s,r);rv.append(d)})}

/* ---------- AI Speaking ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let rec=null,recOn=false,tick=null,secs=0,sLevel="preintermediate",topic="";
function startSpeaking(){
 sLevel=level==="placement"?"preintermediate":level;newTopic();show("speak")}
function newTopic(){
 stopRec();const list=TOPICS[sLevel];topic=list[Math.floor(Math.random()*list.length)];
 $("#spLevel").textContent="Speaking · "+LN[sLevel];
 $("#spPart").textContent=T[lang].sp.toUpperCase();$("#spTopic").textContent=topic;
 $("#spHint").textContent=`${TARGET[sLevel]}+ ${T[lang].w}`;
 $("#spTranscript").value="";secs=0;$("#timer").textContent="00:00";$("#micState").textContent=T[lang].tryS}
function stopRec(){recOn=false;clearInterval(tick);$("#micBtn").classList.remove("rec");if(rec){try{rec.stop()}catch(e){}}}
function toggleMic(){
 if(recOn){stopRec();$("#micState").textContent=T[lang].tryS;return}
 if(!SR){$("#micState").textContent=T[lang].noSR;$("#spTranscript").focus();return}
 rec=new SR();rec.lang="en-US";rec.continuous=true;rec.interimResults=true;
 const base=$("#spTranscript").value.trim();
 rec.onresult=e=>{let s="";for(let i=0;i<e.results.length;i++)s+=e.results[i][0].transcript+" ";$("#spTranscript").value=(base+" "+s).trim()};
 rec.onerror=()=>{stopRec();$("#micState").textContent=T[lang].noSR};
 rec.onend=()=>{if(recOn)try{rec.start()}catch(e){}};
 try{rec.start()}catch(e){return}
 recOn=true;$("#micBtn").classList.add("rec");$("#micState").textContent=T[lang].rec;
 tick=setInterval(()=>{secs++;$("#timer").textContent=String(Math.floor(secs/60)).padStart(2,"0")+":"+String(secs%60).padStart(2,"0")},1000)}
function localAnalysis(t){
 const w=t.toLowerCase().match(/[a-z']+/g)||[],n=w.length,u=new Set(w).size,lng=w.filter(x=>x.length>=7).length;
 const sc=Math.max(1,(t.match(/[.!?]+/g)||[]).length),fill=w.filter(x=>["um","uh","er","erm"].includes(x)).length;
 const conn=["because","however","although","also","but","so","firstly","moreover","therefore","for example","while","if","then","finally","besides"].filter(c=>new RegExp("\\b"+c+"\\b","i").test(t)).length;
 const wpm=secs>5?n/(secs/60):0,tg=TARGET[sLevel],avg=n/sc;
 const clamp=v=>Math.max(0,Math.min(100,Math.round(v)));
 const con=clamp(n/tg*100),voc=clamp(u/Math.max(n,1)*65+lng/Math.max(n,1)*150),
  gra=clamp(25+conn*13+(avg>=7&&avg<=22?20:0)),flu=clamp(wpm?100-Math.abs(wpm-120)*.8-fill*6:90-fill*10);
 const tips=[],tp=TIPS[lang];
 if(con<70)tips.push(tp.len);if(conn<3)tips.push(tp.conn);if(fill>2)tips.push(tp.fill);if(voc<50)tips.push(tp.voc);
 if(wpm&&(wpm<85||wpm>170))tips.push(tp.pace);if(avg<6)tips.push(tp.sent);if(!tips.length)tips.push(tp.ok);
 const all=(con*.3+voc*.2+gra*.25+flu*.25),band=Math.round(Math.min(9,Math.max(1,all/100*9))*2)/2;
 return{band,scores:{fluency:flu,vocabulary:voc,grammar:gra,content:con},tips,n}}
async function checkSpeaking(){
 stopRec();const t=$("#spTranscript").value.trim();
 if(t.split(/\s+/).length<5){$("#micState").textContent=T[lang].short;return}
 let r=null,src=T[lang].srcLoc;
 if(API_URL){try{const res=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({transcript:t,level:sLevel,topic,seconds:secs,lang})});
  r=await res.json();r.n=t.split(/\s+/).length;src=T[lang].srcAI}catch(e){r=null}}
 if(!r)r=localAnalysis(t);
 show("spRes");$("#spSource").textContent=src;
 $("#spBand").textContent=r.band;$("#spCircle").style.background=`conic-gradient(var(--g) ${r.band/9*360}deg,var(--gl) 0deg)`;
 $("#spLvl").textContent=LN[sLevel];$("#spWords").textContent=r.n+" "+T[lang].w+(secs?` · ${secs}s`:"");
 const names={fluency:T[lang].flu,vocabulary:T[lang].voc,grammar:T[lang].gra,content:T[lang].con},c=$("#spCriteria");c.innerHTML="";
 Object.entries(r.scores).forEach(([k,v])=>c.insertAdjacentHTML("beforeend",`<div class="topic-row"><div class="topic-info"><b>${names[k]}</b><span>${v}%</span></div><div class="topic-bar"><span style="width:${v}%"></span></div></div>`));
 const ul=$("#spTips");ul.innerHTML="";r.tips.forEach(x=>{const li=document.createElement("li");li.textContent=x;ul.append(li)})}

/* ---------- Til va hodisalar ---------- */
function setLang(l){lang=l;document.documentElement.lang=l;$$("[data-i]").forEach(e=>e.textContent=I[l][e.dataset.i]);
 $("#previousBtn").textContent=T[l].prev;$("#nextBtn").textContent=T[l].next;$("#finishBtn").textContent=T[l].fin;
 if(!$("#quiz").classList.contains("hidden"))renderQuestion()}
$$(".direction-card").forEach(c=>c.onclick=()=>setTrack(c.dataset.track));
$("#language").onchange=e=>setLang(e.target.value);
$$("[data-home]").forEach(a=>a.addEventListener("click",()=>{stopRec();if($("#site").classList.contains("hidden")){show("site")}}));
$("#startTest").onclick=startTest;$("#nextBtn").onclick=()=>{if(cur<Q.length-1){cur++;renderQuestion()}};
$("#previousBtn").onclick=()=>{if(cur>0){cur--;renderQuestion()}};$("#finishBtn").onclick=finishTest;
$("#retryBtn").onclick=()=>{show("site");$("#selection").scrollIntoView()};
$("#toSpeak").onclick=()=>{track="speaking";sLevel=level==="placement"?"preintermediate":level;newTopic();show("speak")};
$("#micBtn").onclick=toggleMic;$("#spNew").onclick=newTopic;$("#spCheck").onclick=checkSpeaking;
$("#spBack").onclick=()=>{stopRec();show("site");$("#selection").scrollIntoView()};
$("#spAgain").onclick=()=>{newTopic();show("speak")};$("#spHome").onclick=()=>show("site");
$("#year").textContent=new Date().getFullYear();setTrack("english");