const KEY='rds-cria-v2',$=id=>document.getElementById(id),R=n=>'R$ '+Math.round(n).toLocaleString('pt-BR'),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const any=a=>a[Math.floor(Math.random()*a.length)],roll=p=>Math.random()*100<p,between=(a,b)=>a+Math.random()*(b-a);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const FAC=[['Irmandade do Norte','Subida longa','287 favelas · 84 donos. Muita vaga disputada.',30],['Tropa do Leão','Médio','112 favelas · 46 donos. Nem tão grande, nem tão pequena.',25],['Conselho da Serra','Subida curta','39 favelas · 10 donos. Sobe rápido, mas a facção é fraca.',20]];
const FAV=[['Vila do João','Maré','Vidro','da Maré'],['Pedreira','Costa Barros','Paulista','da Pedreira'],['Complexo da Coréia','Senador Camará','Barão do Galpão','da Coréia'],['Acari','Acari','Raio','de Acari'],['Cidade Alta','Cordovil','Sonho','da Cidade Alta'],['São Carlos','Estácio','Periquito Cansado','do São Carlos']];
const MOM=['Raquel','Sônia','Cida','Rosana','Márcia','Luciene','Tereza','Simone'],SIS=['Daniele','Jéssica','Larissa','Bianca','Paloma','Vitória'],UNC=['Cristiano','Jorge','Nélio','Valdir','Sidney','Marcão'];
const NICK=['Vampiro','Coroa','Gordão','Sombra','Biriba','Teco','Fumaça','Zóio','Magrão','Cabuloso','Professor','Naldo','Tubarão','Pardal'],PAL=['Traíra','Rádio','Mudo','Kiko','Neguim','Playboy','Dentinho','Sabará','Feijão','Ligeirinho','Canjica','Japa'];
const RANKS_F=['Olheira','Fogueteira','Aviãozinho','Vapor','Soldada','Gerente da boca','Gerente geral','Frente','Dona do morro','Cabeça da facção'];
const RANKS=['Olheiro','Fogueteiro','Aviãozinho','Vapor','Soldado','Gerente da boca','Gerente geral','Frente','Dono do morro','Cabeça da facção'];
/* os 3 primeiros cargos sobem por dias; depois, por missão, agrado do chefe e um feito específico */
const NEED=[{d:15},{d:15},{d:15},
{mis:5,agr:35,r:25,feat:['corres que deram certo',3,()=>S.cnt.crime]},
{mis:6,agr:45,r:50,feat:['arma própria ou alugada',1,()=>gunPw()?1:0]},
{mis:8,agr:55,r:90,feat:['pessoas na quadrilha',3,()=>S.crew.length]},
{mis:10,agr:65,r:150,fama:20,feat:['bonde rival derrotado',1,()=>S.cnt.rival]},
{mis:12,agr:75,r:230,fama:35,feat:['rivais derrotados',3,()=>S.cnt.rival],m:50000},
{r:350,fama:50,feat:['favelas sob seu comando',4,()=>S.mine.length],m:500000}];
const PAY=[0,0,0,0,0,150,500,1500,4000,4000];
/* país: custo por dia, chance de traição */
const PLACES=[['Rio de Janeiro',0,0],['Paraguai',800,2],['Portugal',2500,3],['Dubai',6000,4]];
const MISSIONS=[['Levar um recado em outra favela',120,85],['Cobrar um comerciante que deve ao chefe',250,70],['Buscar uma moto para o bonde',500,60],['Assalto encomendado pelo chefe',1200,50]];
const defaults=()=>{if(S&&S.sold===undefined)Object.assign(S,{sold:10,moral:50,turf:1,arrego:false,place:0,mission:false})};
const income=()=>S.rank<8?PAY[S.rank]:PAY[S.rank]*S.turf+(S.rank===9?20000:0);
const mult=()=>1+Math.max(0,S.rank-2);
const GUNS=[{n:'Revólver .38 usado',price:700,pw:6},{n:'Revólver .38 novo',price:900,pw:8},{n:'Pistola 9mm',price:1900,pw:12,rent:150},{n:'Submetralhadora',price:6000,pw:18,min:4},{n:'Fuzil 5.56',price:35000,pw:26,min:5},{n:'Fuzil 7.62',price:55000,pw:32,min:7}];
const VEH=[['moto','Moto popular',8000,0],['esportiva','Moto esportiva',30000,3],['carro','Carro popular',45000,8],['jet','Jet ski',90000,10],['luxo','Carro de luxo',250000,18]];
const JOBS=[{n:'Plantão na entrada',d:'o mais seguro',pay:0,risk:0,en:25,perf:1,resp:0},{n:'Recado para o gerente',d:'o que paga mais',pay:30,risk:2,en:35,perf:1,resp:0},{n:'Rádio na subida principal',d:'o que dá respeito',pay:8,risk:3,en:35,perf:2,resp:1}];
const CRIMES=[{n:'Furto',min:140,max:560,ch:63,en:25},{n:'Assalto à loja',min:400,max:1500,ch:52,en:40,gun:1},{n:'Roubo de moto',min:600,max:1800,ch:50,en:45,gun:1},{n:'Saidinha de banco',min:800,max:2800,ch:46,en:45,moto:1},{n:'Roubo de carro',min:1500,max:4500,ch:42,en:50,gun:1},{n:'Roubo de casa no asfalto',min:900,max:3200,ch:42,en:55,hab:35},{n:'Roubo de carga',min:3000,max:9000,ch:40,en:70,gun:1,rank:4}];
/* como fazer: ch = chance, money = multiplicador, heat = procura, en = disposição, voz = precisa de arma */
const WAYS=[{n:'Esperar no beco',d:'demora mais, chance maior',ch:10,money:.85,heat:6,en:15},{n:'Ir no vacilo',d:'pega o que aparecer, rápido',ch:0,money:1,heat:10,en:0},{n:'Dar a voz',d:'ganha mais, chama muito mais atenção',ch:6,money:1.6,heat:24,en:0,voz:1}];
const SK={corre:['Corre','chance nos corres'],tiro:['Tiro','não se dar mal quando reagem'],fuga:['Fuga','escapar da polícia'],labia:['Lábia','desenrolar com a polícia'],lider:['Liderança','quadrilha rendendo mais'],cabeca:['Cabeça','menos tempo preso']};
let S=null,tab='hoje',sub=null,pick={f:0,fac:1,fav:0,nick:'Canela',look:{},seed:Math.floor(Math.random()*1e6)},sure=false;
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}

defaults();
const RANKS_M=[...RANKS];
/* G('texto masculino','texto feminino') conforme quem está jogando */
const G=(m,f)=>(S?S.me.f:pick.f)?f:m;
function genero(){RANKS.splice(0,RANKS.length,...G(RANKS_M,RANKS_F))}
const bebe=()=>{const f=roll(50)?1:0;return person(any(f?['Alice','Helena','Sophia','Laura','Valentina','Manuela']:['Davi','Kauã','Arthur','Miguel','Ryan','Bernardo','Enzo']),f)};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let tt;function toast(m){const t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,3600)}
const person=(name,fem)=>({n:name,s:Math.floor(Math.random()*1e6),f:fem?1:0});
const who=(p,sub2)=>`<div class="who">${face(p)}<div><b>${esc(p.n)}</b><br><span class="mute">${sub2}</span></div></div>`;
function msg(p,role,text,opts){S.zap.unshift({p,role,text,opts:opts||[],day:S.day});S.zap=S.zap.slice(0,15)}
function news(t){S.news.unshift({day:S.day,t});S.news=S.news.slice(0,6);note(t)}
function start(){sel=null;open_=null;const f=FAV[pick.fav],nick=pick.nick.trim()||'Canela',pals=[...PAL].sort(()=>Math.random()-.5).map(n=>({...person(n+' '+f[3]),trust:Math.round(between(30,50))}));
 S={nick,me:{n:nick,s:pick.seed,f:pick.f,look:{...pick.look},pele:pick.look.pele},fac:pick.fac,fav:pick.fav,day:1,money:150,en:100,resp:5,perf:20,heat:0,rank:0,
 sk:{corre:20,tiro:10,fuga:10,labia:18,lider:10,cabeca:18},guns:[],rent:0,moto:false,done:[],idle:true,zap:[],news:[],scene:null,
 chief:person(any(NICK)),mom:person(any(MOM),1),sis:person(any(SIS),1),uncle:person('Tio '+any(UNC)),crew:pals.slice(0,2).map((p,i)=>({...p,trust:67+i*3,order:0})),block:pals.slice(2,7)};
 genero();S.debt={left:1200,due:12};S.dif=pick.dif??1;defaults();world();migrate();
 msg(S.chief,'seu chefe · gerente geral','Seu plantão começa hoje. Viu polícia, solta os fogos.',[['Pode deixar, chefe.',{perf:2},'Ele só balançou a cabeça.'],['Quanto paga?',{resp:1,perf:-1},'“Paga quando mostrar serviço.”']]);
 msg(S.mom,'mãe',G('Meu filho','Minha filha')+', toma cuidado. Eu não aguento perder mais ninguém.',[['Prometo, mãe.',{heat:-4},'Ela ficou mais calma.'],['Tá tudo sob controle.',{resp:1},'Ela não acreditou.']]);
 msg(S.uncle,'tio (do movimento)','Falei de você para o gerente. Não me faz passar vergonha.',[['Pode deixar, tio.',{perf:2},'O gerente ouviu falar bem de você.'],['Me arruma um adiantamento?',{money:100,perf:-2},'Veio o dinheiro, junto com a cara feia.']]);
 news(FAC[S.fac][0]+': '+f[2]+' é o dono; '+S.chief.n+' comanda o plantão.');tab='hoje';sub=null;save();draw();scrollTo(0,0)}
function apply(e){S.money=Math.max(0,S.money+(e.money||0));S.resp=Math.max(0,S.resp+(e.resp||0));S.perf=clamp(S.perf+(e.perf||0),0,100);S.heat=clamp(S.heat+(e.heat||0),0,100);S.en=clamp(S.en+(e.en||0),0,100)}
function up(k,v){S.sk[k]=Math.min(100,S.sk[k]+v)}
const gunPw=()=>S.rent>0?12:S.guns.reduce((m,i)=>Math.max(m,GUNS[i].pw),0);
const blocked=c=>c.rank&&S.rank<c.rank?'Só a partir de '+RANKS[4].toLowerCase():c.gun&&!gunPw()?'Precisa de arma (Celular › Arsenal)':c.moto&&!S.moto?'Precisa de moto (Celular › Desapega)':c.hab&&S.sk.corre<c.hab?`Abre com Corre ${c.hab} (o seu é ${S.sk.corre})`:'';
const chance=(c,w)=>clamp(Math.round(c.ch+w.ch+DIF[S.dif??1][1]+({chuva:4,'calorão':-3}[S.clima]||0)+(S.sk.corre-20)*.6-S.heat*.2+(w.voz?gunPw()-8:0)),5,90);
/* cenas: onde dá ruim */
function scene(t,text,opts){if(/Operação|parou|rodou|reagiu/.test(t))fx('alert',t);S.scene={t,text,opts}}
function run(ci,wi){ensure();const c=CRIMES[ci],w=WAYS[wi],en=c.en+w.en;if(S.en<en)return toast('Falta disposição.');S.en-=en;S.idle=false;sub=null;up('corre',1);
 const take=Math.round(between(c.min,c.max)*w.money);
 if(roll(chance(c,w))){S.cnt.crime++;if(ci===2)S.stole.moto=S.day;if(ci===4)S.stole.carro=S.day;apply({money:take,heat:w.heat,resp:w.voz?1:0});up('corre',2);
  if(roll(S.heat*.25))police(take,'Deu certo, mas na saída uma viatura fecha a rua. O sargento olha a sua mochila.');
  else scene('Deu bom',`${c.n}: você saiu com ${R(take)}.`,[['Seguir o dia','ok']])}
 else{apply({heat:w.heat});
  if(w.voz&&roll(45-S.sk.tiro))if(roll(2))die('A reação veio armada.');else scene('A vítima reagiu','Gritaria, empurrão, gente saindo na porta. Você tem um segundo para decidir.',[['Sair correndo','flee'],['Segurar a situação (Tiro)','hold']]);
  else if(roll(50))police(0,'Deu errado e a polícia já estava perto. “Perdeu, perdeu. Encosta.”');
  else scene('Deu ruim',`${c.n} não deu em nada. Você voltou de mão vazia e com a cara marcada.`,[['Voltar pra favela','ok']])}
 if(S.scene&&/Deu ruim|reagiu/.test(S.scene.t)&&roll(30)){S.stress+=8;hurt(20,'O ferimento não teve jeito.')}
 save();draw();scrollTo(0,0)}
function police(loot,text){ensure();const price=Math.round((200+loot*.5+S.heat*6+Math.max(0,S.rank-2)*300)*DIF[S.dif][2]);marcado([200,80,200]);
 if(S.dog&&roll(12)){toast(S.dog+' latiu antes da blitz. Você desviou a tempo.');return}S.loot=loot;S.price=price;
 scene('A polícia te parou',text+` “Quanto é que vale a sua liberdade? ${R(price)} e ninguém viu nada.”`,[[`Pagar ${R(price)}`,'pay'],['Desenrolar (Lábia)','talk'],['Meter o pé (Fuga)','flee'],['Se entregar','give'],['Correr pelas vielas','vielas'],...(S.favor?[['Esconder na casa de quem te deve um favor','favor']]:[])])}
function act(a){ensure();
 if(a.startsWith('pj:')||a.startsWith('jail:')){const [,d,c]=a.split(':');S.scene=null;book(d,c);save();return draw()}
 if(a.startsWith('v:'))return answerV(a.slice(2));
 if(a.startsWith('h:')){const [,id,n]=a.split(':');const antes=S.scene;S.scene=null;if(!escolher(id,+n))S.scene=antes;save();return draw()}
 if(a.startsWith('f:')){const [,i,r]=a.split(':');S.scene=null;rumoFilho(+i,r);save();return draw()}
 if(a==='favor'||a==='vielas'){saida(a);save();return draw()}
 if(a.startsWith('viela:')){viela(a.split(':')[1]);save();return draw()}
 const [k,d]=a.split(':');const loot=S.loot||0,prev=S.scene;S.scene=null;
 if(k==='heir')return heir();if(k==='over'){S=null;try{localStorage.removeItem(KEY)}catch(e){}draw();return}
 if(k==='riv'){rivalAct(d,prev);check();save();draw();return}
 if(k==='pay'){if(S.money<S.price){toast('Você não tem tudo isso.');arrest(0)}else{S.money-=S.price;apply({heat:-6});toast('Ele pegou o dinheiro e mandou sumir.')}}
 else if(k==='talk'){up('labia',2);if(roll(20+S.sk.labia)){S.money=Math.max(0,S.money-Math.round(loot*.3));toast('Desenrolou. Ficou só um pedaço com eles.')}else{S.money=Math.max(0,S.money-loot);arrest(1)}}
 else if(k==='flee'){up('fuga',3);if(roll(35+S.sk.fuga)){apply({heat:12,resp:1});toast('Você sumiu pelas vielas.')}else{S.money=Math.max(0,S.money-loot);arrest(3)}}
 else if(k==='hold'){up('tiro',3);if(roll(30+S.sk.tiro*1.5)){const v=Math.round(between(200,900));apply({money:v,heat:18,resp:2});toast('Você segurou e saiu com '+R(v)+'.')}else arrest(5)}
 else if(k==='give'){S.money=Math.max(0,S.money-loot);arrest(-1)}
 else if(k==='op'){up('lider',1);if(d==='warn'){apply({perf:5,resp:2,heat:10});if(roll(30-S.sk.fuga))police(0,'Depois de soltar os fogos, te cercaram na viela.');else toast('O aviso salvou a boca. Seu nome subiu.')}else{apply({perf:-3,heat:-5});toast('Ninguém te pegou. Também ninguém te viu.')}}
 check();save();draw();scrollTo(0,0)}
function tickWeek(){if(S.rent>0&&--S.rent===0){if(S.money>=150){S.money-=150;S.rent=7}else news('A pistola alugada foi devolvida.')}}
function debtCheck(){if(S.debt&&S.debt.due<0){S.debt=null;apply({resp:-2,perf:-2});msg(S.sis,'irmã','Tranquei a faculdade. Deixa pra lá.')}}
function check(){const n=NEED[S.rank];if(!n)return;
 if(!goals(n).every(g=>g[0]))return;S.rank++;S.since=S.day;S.tasks=0;fx('promo',RANKS[S.rank]);conquer();if(S.rank===8)S.sold=Math.max(S.sold,40);
 msg(S.chief,'seu chefe',`A partir de hoje você é ${RANKS[S.rank].toLowerCase()}. Não me decepciona.`);news(S.nick+' vira '+RANKS[S.rank].toLowerCase()+'.');toast('Promoção: agora você é '+RANKS[S.rank]+'!')}
/* cada meta: [cumprida, texto] */
function goals(n){const g=[],add=(label,have,want)=>g.push([have>=want,label+' '+(want>999?R(Math.min(have,want))+' de '+R(want):Math.floor(Math.min(have,want))+'/'+want)]);
 if(n.d)add('dias no cargo',S.day-S.since,n.d);if(n.mis)add('missões do chefe',S.tasks,n.mis);if(n.agr)add('agrado do chefe',S.perf,n.agr);if(n.r)add('reputação',S.resp,n.r);if(n.fama)add('fama',S.fama,n.fama);if(n.feat)add(n.feat[0],n.feat[2](),n.feat[1]);if(n.m)add('caixa',S.money,n.m);return g}
function job(i){const j=JOBS[i];if(S.en<j.en||S.done.includes(i))return;S.en-=j.en;S.done.push(i);S.idle=false;apply({money:j.pay*mult(),perf:j.perf,resp:j.resp,heat:j.risk*2});toast(j.n+' feito.');check();save();draw()}
function newChief(){const old=S.chief.n,why=any(['foi preso numa operação','morreu numa troca de tiro','caiu por sumir com dinheiro','subiu para cuidar de outra favela']);let n;do{n=any(NICK)}while(n===old);S.chief=person(n);
 news(old+' '+why+'. '+n+' assume o plantão.');msg(S.chief,'seu novo chefe · gerente geral',`O ${old} ${why}. Agora é comigo, e eu não te conheço.`,[['Tô junto.',{perf:2},'Ele anotou seu nome.'],['Vamos ver.',{resp:2,perf:-3},'Ele não gostou. A rua gostou.']]);S.perf=Math.round(S.perf*.6)}
function ruaDay(){worldDay();if(S.idle&&S.rank<3){S.perf=clamp(S.perf+.5,0,100)}/* sem fazer nada: plantão pela metade */
 S.crew.forEach(c=>{if(c.order===1){apply({perf:.4+S.sk.lider/100});up('lider',.2)}else if(c.order===2){if(roll(55)){apply({money:Math.round(between(40,160)*(1+S.sk.lider/100)),heat:3});up('lider',.5)}else{apply({heat:6});c.trust=Math.max(0,c.trust-3)}}});
 S.day++;S.en=100;S.mission=false;
 if(S.rank>=3&&S.idle)S.perf=Math.max(0,S.perf-.5);
 if(S.rank>=5){apply({money:income(),resp:1});
  if(S.arrego){const cost=200*S.rank*S.turf;if(S.money>=cost){S.money-=cost;S.heat=Math.max(0,S.heat-5)}else{S.arrego=false;news('O arrego atrasou. A polícia voltou.')}}}
 if(S.place){const p=PLACES[S.place];S.heat=0;if(S.money<p[1]){S.place=0;news(S.nick+' fica sem dinheiro lá fora e volta para o Rio.')}else{S.money-=p[1];S.moral=Math.max(0,S.moral-1);if(S.moral<40&&roll(p[2]*3)&&S.turf>1){S.mine.pop();turfSync();S.sold=Math.round(S.sold*.7);news('Traição: um frente virou e levou uma favela.');scene('Traíram você','Com o chefe longe, um frente seu passou pro outro lado.',[['Seguir','ok']])}}}
 else S.moral=Math.max(0,S.moral-.2);S.done=[];S.idle=true;S.heat=Math.max(0,S.heat-7);tickWeek();
 if(S.debt){S.debt.due--;debtCheck()}
 if(S.rank<8&&S.day>8&&roll(3))newChief();
 if(S.scene||S.place){}else if(roll(14+S.heat*.2)&&!(tem('radio')&&roll(50)))scene('Operação na favela','Caveirão na entrada logo cedo. O que você faz?',[['Soltar os fogos e avisar','op:warn'],['Sumir até passar','op:hide']]);
 else if(roll(S.heat*.15))police(0,'Blitz na subida da favela.');
 else if(roll(22)){const e=any([[S.chief,'seu chefe','Sumiu dinheiro do plantão. Quero saber quem foi.',[['Não sei de nada.',{resp:1},'Ele engoliu.'],['Completo do meu bolso (R$ 80)',{money:-80,perf:4},'Ele anotou quem resolve.']]],[S.mom,'mãe','O gás acabou. Consegue ajudar?',[['Mando R$ 120',{money:-120,resp:1},'“Deus te abençoe.”'],['Hoje não dá',{},'Ela disse que se vira.']]],[S.sis,'irmã','Vem almoçar domingo? A mãe pergunta todo dia.',[['Vou sim',{heat:-8},'Um dia longe da rua.'],['Tô no corre',{perf:1},'Ela mandou só um “tá”.']]]]);msg(e[0],e[1],e[2],e[3])}
 rivalDay();check()}
function day1(){ensure();if(S.end)return;if(S.jail)jailDay();else{ruaDay();vidaDay();extrasDia()}fechaDia()}
function pass(n){ensure();const antes=foto();let i=0,start0=S.chief.n,r=S.rank;while(i<n&&!S.scene){day1();i++;if(S.chief.n!==start0||S.rank!==r)break}if(n>1)toast('Passaram '+i+' dia(s).');resumo(antes);save();draw();scrollTo(0,0)}
function reply(i,o){const m=S.zap[i],opt=m.opts[o],e=opt[1];if(e.money<0&&S.money<-e.money)return toast('Você não tem esse dinheiro.');apply(e);up('labia',.5);m.opts=[];m.answer=opt[0];toast(opt[2]);check();save();draw()}
function payDebt(){const v=Math.min(S.money,S.debt.left);if(!v)return toast('Sem dinheiro.');S.money-=v;S.debt.left-=v;if(!S.debt.left){S.debt=null;apply({resp:3});msg(S.sis,'irmã','Paguei a mensalidade. Obrigada, de verdade.')}save();draw()}
function buy(i,rent){const g=GUNS[i],cost=rent?g.rent:g.price;if(S.money<cost)return toast('Faltam '+R(cost-S.money)+'.');S.money-=cost;if(rent)S.rent=7;else S.guns.push(i);toast(g.n+(rent?' alugada por 7 dias.':' é sua.'));save();draw()}
function buyMoto(){if(S.money<8000)return toast('Faltam '+R(8000-S.money)+'.');S.money-=8000;S.moto=true;save();draw()}
function near(i){const p=S.block[i];if(S.en<20)return toast('Falta disposição.');S.en-=20;S.idle=false;p.trust=Math.min(100,p.trust+6+Math.round(S.sk.labia/8));up('labia',1);
 if(p.trust>=60&&S.crew.length<3){S.block.splice(i,1);S.crew.push({...p,order:0});toast(p.n+' entrou na sua quadrilha.')}else toast('Confiança de '+p.n+': '+p.trust);save();draw()}
function mission(i){const m=MISSIONS[i];if(S.mission||S.en<30)return toast('Falta disposição.');S.en-=30;S.mission=true;S.idle=false;const pay=m[1]*mult();
 if(roll(m[2]+(S.sk.corre-20)*.4)){apply({money:pay,perf:6,resp:3,heat:i*3});S.tasks++;up('corre',1.5);toast('Missão cumprida: +'+R(pay))}else{apply({perf:-2,heat:8+i*4});if(i>1&&roll(45))police(0,'A missão deu errado e a polícia chegou.');else toast('Não deu. O chefe fechou a cara.')}check();save();draw()}
function empire(a){const price={sold:5000,help:2000*S.turf,war:20000*S.turf}[a]||0;if(S.money<price)return toast('Faltam '+R(price-S.money)+'.');
 if(a==='sold'){S.money-=price;S.sold+=10;up('lider',1)}
 else if(a==='help'){S.money-=price;S.moral=Math.min(100,S.moral+10);apply({resp:3,heat:-5})}
 else if(a==='arrego'){S.arrego=!S.arrego}
 else if(a==='war'){if(S.en<60)return toast('Falta disposição.');if(S.sold<20)return toast('Precisa de 20 soldados.');S.money-=price;S.en-=60;S.idle=false;const win=clamp(25+S.sold*.5+S.sk.lider*.4-S.turf*4,10,85);
  if(roll(win)){S.turf++;S.sold-=Math.round(between(3,10));apply({resp:20,heat:S.place?0:25});news('O bonde de '+S.nick+' toma mais uma favela.');scene('Favela tomada','A bandeira é sua. Agora são '+S.turf+' favelas.',[['Seguir','ok']])}
  else{S.sold=Math.round(S.sold*.6);apply({resp:-8,heat:S.place?0:20});scene('Invasão fracassou','Você perdeu soldados e voltou pra trás.',[['Seguir','ok']])}}
 check();save();draw();scrollTo(0,0)}
function move(i){if(S.money<PLACES[i][1]*10&&i)return toast('Junte pelo menos '+R(PLACES[i][1]*10)+' para ir.');S.place=i;if(i)S.heat=0;news(S.nick+(i?' é visto em '+PLACES[i][0]+'.':' volta para o Rio.'));save();draw()}
function testUp(){if(S.rank>=9)return;S.rank++;S.since=S.day;S.tasks=0;fx('promo',RANKS[S.rank]);conquer();S.money=Math.max(S.money,[0,500,1000,2000,5000,15000,30000,60000,200000,900000][S.rank]);const n=NEED[S.rank-1];if(n.r)S.resp=Math.max(S.resp,n.r);if(n.agr)S.perf=Math.max(S.perf,n.agr);if(S.rank===8)S.sold=40;S.scene=null;toast('Modo teste: agora você é '+RANKS[S.rank]);save();draw()}
function empireView(){const king=S.rank===9&&S.turf>=10&&S.place;return `<h2>Seu império</h2>${king?`<div class="card scene"><b class="gold">Você é ${G('o Rei','a Rainha')} do Submundo.</b><p>Dez favelas, comando total e vida lá fora.</p></div>`:''}<div class="card"><div class="row"><span>Entra por dia</span><b class="teal">${R(income())}</b></div><div class="row"><span>Favelas sob seu comando</span><b>${S.rank<8?'0':S.turf}</b></div><div class="row"><span>Soldados</span><b>${S.sold}</b></div><div class="row"><span>Moral com a comunidade</span><b>${Math.round(S.moral)}</b></div></div>
<button data-a="emp" data-v="help">Ajudar a comunidade · ${R(2000*S.turf)}</button><button data-a="emp" data-v="arrego">Arrego da polícia: ${S.arrego?'pagando':'não paga'} · ${R(200*S.rank*S.turf)}/dia</button>
${S.rank>=6?'<button data-a="emp" data-v="sold">Recrutar 10 soldados · '+R(5000)+'</button>':'<p class="mute">Recrutar abre com gerente geral.</p>'}
${S.rank>=8?'<button data-a="tab" data-v="mapa">Invadir favela: escolha no mapa</button>':'<p class="mute">Guerra por território abre com ${RANKS[8].toLowerCase()}.</p>'}
${S.rank===9?'<h2>Onde você mora</h2>'+PLACES.map((p,i)=>`<button class="row ${S.place===i?'sel':''}" data-a="move" data-v="${i}"><span><b>${p[0]}</b><br><span class="mute">${i?'sem polícia na porta, risco de traição se a moral cair':'perto do movimento'}</span></span><span class="gold">${p[1]?R(p[1])+'/dia':''}</span></button>`).join(''):'<p class="mute">Morar em outro país abre com cabeça da facção.</p>'}`}
/* ===== mapa, rivais, vida pessoal, efeitos e tutorial ===== */
const HOODS=[['Vila do João',292,92],['Pedreira',188,44],['Coréia',82,112],['Acari',224,50],['Cidade Alta',248,80],['São Carlos',286,174],['Alemão',238,114],['Penha',270,60],['Jacarezinho',240,148],['Mangueira',274,142],['Providência',316,152],['Rocinha',258,228],['Vidigal',296,240],['Cidade de Deus',160,176],['Chapadão',152,60],['Vila Kennedy',52,88],['Santa Cruz',30,170],['Rio das Pedras',200,200]];
let sel=null,soundOn=true,ac=null;
function beep(notes){if(!soundOn)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();notes.forEach(([f,t])=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.type='triangle';g.gain.setValueAtTime(.12,ac.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t+.22);o.connect(g).connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+.25)})}catch(e){}}
function fx(kind,title){const old=$('fx');if(old)old.remove();const d=document.createElement('div');d.id='fx';d.className=kind;d.innerHTML='<h1>'+esc(title)+'</h1>';document.body.appendChild(d);setTimeout(()=>d.remove(),1900);
 beep(kind==='promo'?[[523,0],[659,.15],[784,.3],[1046,.45]]:[[880,0],[620,.25],[880,.5],[620,.75]])}
function world(){if(!S||S.mine)return;
 const names=['Ratão','Caveira','Nanico','Dente de Ouro','Russo','Tigrão'].sort(()=>Math.random()-.5);
 S.rivals=names.slice(0,3).map(n=>({...person(n),grudge:0,log:[]}));
 S.mine=S.rank>=8?[S.fav]:[];if(S.rank>=8)S.turf=1;
 S.own=HOODS.map((h,i)=>i%3);S.life={love:null,kids:[],house:0,car:false,gen:1};S.tut=S.day>3?9:0}
const turfSync=()=>S.turf=Math.max(1,S.mine.length);
const conquer=()=>{if(S.rank>=8&&!S.mine.length){S.mine=[S.fav];turfSync()}};
function remember(r,text,g){r.grudge=clamp(r.grudge+g,0,100);r.log.unshift('Dia '+S.day+': '+text);r.log=r.log.slice(0,4)}
function die(how){const kid=herdeiro(),formado=S.life.kids.find(k=>k.rumo==='estudo');marcado(600);fx('alert','Você morreu');
 S.scene={t:'Fim da linha',text:how+(kid?` Anos depois, ${kid.n}, ${kid.f?'sua filha':'seu filho'}, sobe o morro para continuar o seu nome.`:formado?` ${formado.n} seguiu outro caminho, longe do crime. O seu nome morre aqui, e o sangue segue livre.`:' Você não deixou herdeiro. A história acaba aqui.'),opts:kid?[['Continuar com '+kid.n,'heir']]:[['Começar outra vida','over']]}}
function heir(){const L=S.life,kid=herdeiro(),keep=Math.round(S.money*.4),house=L.house,gen=L.gen+1,rivals=S.rivals,{tl,ach,clean,stats,dead,dif,hist,itens}=S;pick.dif=dif;
 const pai=S.me.f;pick.f=kid.f?1:0;pick.nick=kid.n;pick.seed=kid.s;pick.look=kid.pele!=null?{pele:kid.pele}:{};start();S.money=keep+150;S.resp=15;S.rivals=rivals;S.life.house=house;S.life.gen=gen;S.debt=null;
 rivals.forEach(r=>remember(r,'jurou acabar também com '+kid.n,10));news(kid.n+', '+(kid.f?'filha':'filho')+' de '+(pai?'uma antiga':'um antigo')+' chefe, entra no movimento.');
 ensure();delete itens.tatuagem;delete itens.dente;Object.assign(S,{tl,ach,clean,stats,dead,dif,hist,itens});note(S.nick+' assume o nome da família.');save();draw()}
const warCost=()=>20000*Math.max(1,S.mine.length);
function invade(i){if(S.rank<8||S.mine.includes(i))return;const price=warCost();
 if(S.money<price)return toast('Faltam '+R(price-S.money)+'.');if(S.en<60)return toast('Falta disposição.');if(S.sold<20)return toast('Precisa de 20 soldados (Império).');
 S.money-=price;S.en-=60;S.idle=false;const r=S.rivals[S.own[i]],win=clamp(25+S.sold*.5+S.sk.lider*.4-S.mine.length*4,10,85);
 if(roll(win)){S.mine.push(i);turfSync();S.sold=Math.max(0,S.sold-Math.round(between(3,10)));apply({resp:20,heat:S.place?0:25});remember(r,'você tomou '+HOODS[i][0],25);news('O bonde de '+S.nick+' toma '+HOODS[i][0]+'.');fx('promo',HOODS[i][0]+' é sua');S.scene={t:'Favela tomada',text:`${HOODS[i][0]} agora é sua. ${r.n} não vai esquecer.`,opts:[['Seguir','ok']]}}
 else{S.sold=Math.round(S.sold*.6);apply({resp:-8,heat:S.place?0:20});remember(r,'você tentou tomar '+HOODS[i][0],15);S.scene={t:'Invasão fracassou',text:'Você perdeu soldados e voltou pra trás.',opts:[['Seguir','ok']]};if(!S.place&&roll(6))die('A invasão virou uma emboscada.')}
 check();save();draw();scrollTo(0,0)}
function rivalDay(){if(S.scene||S.place)return;const r=any(S.rivals);if(S.day<10||!roll(2+r.grudge/8))return;S.atk=S.rivals.indexOf(r);fx('alert',r.n+' na área');
 S.scene={t:r.n+' veio cobrar',text:r.grudge>30?`${r.n} não esqueceu (${r.log[0]||'vocês têm conta aberta'}). O bonde dele está na sua área.`:`${r.n} quer mostrar quem manda e manda recado na sua área.`,opts:[['Encarar (Tiro)','riv:fight'],['Desenrolar (Lábia)','riv:talk'],['Pagar para acalmar','riv:pay']]}}
function rivalAct(k,prev){const r=S.rivals[S.atk],cost=300+Math.max(0,S.rank-2)**2*700;
 if(k==='pay'){if(S.money<cost){S.scene=prev;return toast('Faltam '+R(cost-S.money)+'. Escolha outra saída.')}S.money-=cost;remember(r,'você pagou '+R(cost),-20);toast(r.n+' pegou '+R(cost)+' e recuou.')}
 else if(k==='talk'){up('labia',2);if(roll(25+S.sk.labia)){remember(r,'vocês desenrolaram',-10);toast('Conversa resolvida.')}else{remember(r,'a conversa terminou em ameaça',15);apply({resp:-3});toast('Ele riu da sua cara.')}}
 else{up('tiro',3);if(roll(35+S.sk.tiro+gunPw()+Math.min(20,S.sold/5)+bonusBriga())){apply({resp:8,heat:12});S.cnt.rival++;baixa('no confronto com o bonde de '+r.n);remember(r,'você botou o bonde dele pra correr',20);toast('Eles recuaram. Seu nome subiu.')}
  else{remember(r,'ele te humilhou na sua área',-5);apply({resp:-5,money:-Math.round(S.money*.2)});if(S.mine.length>1){S.mine.pop();turfSync()}if(roll(10))die(r.n+' não deixou você sair vivo.');else toast('Você perdeu essa.')}}}
const HOUSES=[['Quarto na casa da mãe',0],['Casa na laje',15000],['Cobertura na favela',120000],['Mansão com piscina',1500000]];
function life(a){const L=S.life,pay=v=>{if(S.money<v){toast('Faltam '+R(v-S.money)+'.');return false}S.money-=v;return true};
 if(a==='meet'){if(S.en<30)return toast('Falta disposição.');if(!pay(150))return;S.en-=30;if(roll(35+S.sk.labia)){L.love={...person(any(G(['Camila','Aline','Thaís','Rafaela','Juliana','Monique'],['Lucas','Matheus','Rafael','Diego','Vinícius','Caio'])),G(1,0)),bond:30};toast('Você conheceu '+L.love.n+' no baile.')}else toast('O baile foi bom, mas ninguém ficou.')}
 else if(a==='date'){if(S.en<20)return toast('Falta disposição.');if(!pay(300))return;S.en-=20;L.love.bond=Math.min(100,L.love.bond+12);apply({heat:-6})}
 else if(a==='kid'){if(L.love.bond<70)return toast('A relação precisa chegar a 70.');if(!pay(2000))return;const kid={...bebe(),born:S.day};L.kids.push(kid);news('Nasce '+kid.n+', '+(kid.f?'filha':'filho')+' de '+S.nick+'.');fx('promo',kid.n+' nasceu')}
 else if(a==='house'){const h=HOUSES[L.house+1];if(!h||!pay(h[1]))return;L.house++;apply({resp:4*L.house});toast(h[0]+' é sua.')}
 else if(a==='car'){if(L.car||!pay(45000))return;L.car=true;S.veh.push('carro');if(estreia('carro')){apply({resp:5});up('fuga',10)}}
 save();draw()}
function mancha(x,y,r,k){return Array.from({length:9},(_,j)=>{const a=j*.698,d=r*(.7+((k*7+j*13)%10)/18);return (x+Math.cos(a)*d).toFixed(1)+','+(y+Math.sin(a)*d*.82).toFixed(1)}).join(' ')}
function mapView(){const i=sel==null?S.fav:sel,mine=S.mine.includes(i),r=S.rivals[S.own[i]],col=['#d9433f','#178a5a','#c77d00'];
 const ruas='M0 168Q90 150 150 112T318 132M172 0Q168 60 190 100T262 218M40 0Q70 90 24 270M190 100Q110 190 130 236',quadras=Array.from({length:90},(_,n)=>`<rect x="${(n*67)%350}" y="${(n*41)%215}" width="${5+n%4*2}" height="${4+n%3*2}"/>`).join('');
 return `<h2>Mapa</h2><svg class="map" viewBox="0 0 360 270" role="group" aria-label="Mapa das favelas">
 <rect width="360" height="270" fill="#e6e0d3"/><g fill="#d3ccbc">${quadras}</g>
 <path d="M0 40Q40 30 52 0H0ZM70 190q30-30 62-6t4 38q-40 16-66-32zM232 30q30-22 46 6t-22 34q-34-8-24-40z" fill="#b7cfa8"/>
 <path d="M360 0H300Q322 40 310 72Q300 100 330 122Q340 140 330 158L360 180ZM0 222Q60 196 120 226T230 250Q300 262 360 200V270H0Z" fill="#8fb8d8"/>
 <path d="${ruas}" stroke="#14213d" stroke-width="6" fill="none" opacity=".25"/><path d="${ruas}" stroke="#fff" stroke-width="3.5" fill="none"/>
 ${HOODS.map((h,k)=>{const m=S.mine.includes(k),c=m?'#1d4ed8':col[S.own[k]],on=k===i;return `<g data-a="hood" data-v="${k}" tabindex="0" role="button" aria-label="${h[0]}${m?', sua':''}"><polygon points="${mancha(h[1],h[2],on?23:18,k)}" fill="${c}" fill-opacity="${on?.8:.45}" stroke="${on?'#14213d':c}" stroke-width="${on?2.5:1.5}" stroke-linejoin="round"/><circle cx="${h[1]}" cy="${h[2]}" r="${k===S.fav?6:3.5}" fill="${k===S.fav?'#ffc53d':'#fff'}" stroke="#14213d" stroke-width="1.5"/></g>`}).join('')}
 ${[...new Set([S.fav,...S.mine,i])].map(k=>{const h=HOODS[k];return `<text x="${Math.min(312,Math.max(48,h[1]))}" y="${h[2]-20}" text-anchor="middle">${h[0]}</text>`}).join('')}</svg>
 <p class="mute"><i class="leg" style="--c:#1d4ed8"></i>Seu <i class="leg" style="--c:#d9433f"></i><i class="leg" style="--c:#178a5a"></i><i class="leg" style="--c:#c77d00"></i>Rivais. O ponto amarelo é onde você nasceu. Toque numa favela.</p>
 <div class="card"><h2>${HOODS[i][0]}</h2>${mine?'<p class="teal">Sob o seu comando.</p>':`${who(r,'comanda · raiva de você '+r.grudge)}<button data-a="invade" data-v="${i}" ${S.rank<8?'disabled':''}>${S.rank<8?'Invadir abre com '+RANKS[8].toLowerCase():'Invadir · '+R(warCost())+' · energia 60'}</button>`}</div>`}
function lifeView(){const L=S.life,h=HOUSES[L.house+1];return `<h2>Vida pessoal</h2>${casa()}<p class="mute">${L.gen}ª geração · mora em: ${HOUSES[L.house][0]}</p>${familia()}
 <div class="card"><b>Namoro</b>${L.love?who(L.love,'relação '+L.love.bond+' de 100')+`<button data-a="life" data-v="date">Sair juntos · R$ 300 · energia 20</button><button data-a="life" data-v="kid">Ter um bebê · R$ 2.000</button>`:'<button data-a="life" data-v="meet">Ir no baile · R$ 150 · energia 30</button>'}</div>
 <div class="card"><b>Filhos</b>${L.kids.length?filhosView():'<p class="mute">Nenhum. Sem filhos, se você morrer a história acaba.</p>'}</div>
 <div class="card"><b>Casa e carro</b>${h?`<button data-a="life" data-v="house">${h[0]} · ${R(h[1])}</button>`:'<p class="teal">Você já mora na melhor casa.</p>'}<button data-a="life" data-v="car" ${L.car?'disabled':''}>${L.car?'Carro na garagem':'Carro · R$ 45.000'}</button></div>`}
const TUT=[['Dia 1: conheça o corre','Em Corre, faça a missão do chefe e um plantão. Cada ação gasta disposição (energia ).'],['Dia 2: cuidado com a procura','Quanto mais alta a procura, mais a polícia aparece. Passar dias faz ela baixar.'],['Dia 3: suba na vida','Para ser promovido você precisa de dias, respeito e desempenho. A meta fica logo abaixo.']];
const tutCard=()=>S.tut<3&&S.day<=3?`<div class="card scene"><b class="gold">${TUT[S.day-1][0]}</b><p>${TUT[S.day-1][1]}</p><button data-a="skiptut">Pular tutorial</button></div>`:'';
const ICON={hoje:'<path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/>',corre:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',mapa:'<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>',imp:'<path d="M3 8l5 4 4-7 4 7 5-4-2 11H5z"/>',cel:'<path d="M7 3h10v18H7zM11 18h2"/>'};
/* ===== versão 5: instagram, lojas, mundo vivo ===== */
function migrate(){if(!S||S.v===5)return;if(S.rank>=1&&S.day>1)S.rank+=2;defaults();
 Object.assign(S,{v:5,since:S.day,tasks:0,fama:0,followers:120,posts:[],posted:0,cnt:{crime:0,rival:0},stole:{},veh:S.moto?['moto']:[]});if(S.mine&&S.rank>=8&&!S.mine.length){S.mine=[S.fav];S.turf=1}}
const POSTS={favela:{t:'Foto na favela',d:'Laje, baile, cordão. Pouca fama, quase nenhum risco.',fama:2,heat:1,cap:['Cria da quebrada','Sextou na laje','Só os verdadeiros']},
 armado:{t:'Foto armado',d:'Muita fama. A polícia vê.',fama:8,heat:16,why:()=>gunPw()?'':'Precisa de arma (Arsenal)',cap:['Tropa pesada','Aqui não se cria','Respeita']},
 moto:{t:'Vídeo com a moto roubada',d:'Viraliza fácil. Vira prova.',fama:10,heat:22,why:()=>S.day-(S.stole.moto??-99)<=3?'':'Só até 3 dias depois de roubar uma moto',cap:['Grau na pista','Peguei emprestada']},
 carro:{t:'Vídeo do carro roubado',d:'O que mais dá visualização e o que mais chama a polícia.',fama:13,heat:28,why:()=>S.day-(S.stole.carro??-99)<=3?'':'Só até 3 dias depois de roubar um carro',cap:['Novo brinquedo','Só passeio']},
 luxo:{t:'Ostentação',d:'Dinheiro, nave e mansão.',fama:7,heat:10,why:()=>S.money>=20000||S.life.house>1?'':'Precisa de R$ 20.000 ou casa boa',cap:['O corre compensou','Deus é fiel']}};
function post(k){const p=POSTS[k];if(S.posted===S.day)return toast('Você já postou hoje.');if(p.why&&p.why())return;const gain=Math.round(between(20,80)*p.fama*(1+S.fama/25)*(fds()?1.5:1));
 S.posted=S.day;S.fama=Math.min(100,S.fama+p.fama);S.followers+=gain;S.idle=false;apply({heat:p.heat,resp:Math.round(p.fama/4)});
 S.posts.unshift({k,eu:{...S.me},day:S.day,cap:any(p.cap),likes:Math.round(S.followers*between(.1,.6)),com:any([[S.mom.n,G('Apaga isso, meu filho.','Apaga isso, minha filha.')],[S.uncle.n,G('Se cuida, moleque.','Se cuida, menina.')],[any(S.rivals).n,'Tô vendo você.'],[S.sis.n,'Meu Deus.']])});S.posts=S.posts.slice(0,12);
 toast('Postado. +'+gain+' seguidores');if(p.heat>10&&roll(S.heat*.4)){news('Polícia identifica '+S.nick+' por publicação na internet.');police(0,'Eles viram o seu post e foram atrás de você.')}check();save();draw()}
function delPost(i){const [x]=S.posts.splice(i,1);S.fama=Math.max(0,S.fama-4);if(S.day-x.day<=1)apply({heat:-Math.min(8,POSTS[x.k].heat)});save();draw()}
const thumb=(k,eu)=>{eu=eu||S.me;
 const bg={favela:'#c9703f',armado:'#8e2f3d',moto:'#2f6f8e',carro:'#5b3f8e',luxo:'#b08a2e'}[k],rosto=(x,y)=>face(eu,false,`x="${x}" y="${y}" width="50" height="50"`);
 const cena={favela:'<path d="M0 64V30h16v34zm15 0V20h17v44zm17 0V34h17v30zm17 0V24h15v40z" fill="#0005"/><path d="M4 36h5v6H4zm17-9h5v6h-5zm17 14h5v6h-5zm16-11h5v6h-5z" fill="#ffe29a"/>'+rosto(7,14),
  armado:rosto(2,14)+'<path transform="translate(27 20) scale(.75)" d="M12 28h36v9H34l-3 16h-10l3-16H12z" fill="#111" stroke="#ddd" stroke-width="1.500"/>',
  moto:rosto(7,3)+'<g transform="translate(0 12)" stroke="#111" stroke-width="5" fill="none"><circle cx="17" cy="45" r="9"/><circle cx="47" cy="45" r="9"/><path d="M17 45l12-16h12l6 16M29 29l6 16"/></g>',
  carro:rosto(7,0)+'<g transform="translate(0 10)"><path d="M4 44q6-7 16-7h24q10 0 16 7v10H4z" fill="#161616"/><circle cx="17" cy="54" r="6" fill="#333"/><circle cx="47" cy="54" r="6" fill="#333"/></g>',
  luxo:rosto(7,14)+'<path d="M21 17l1-13 6 6 4-9 4 9 6-6 1 13z" fill="#ffe29a" stroke="#6b4e10"/>'}[k];
 return `<svg viewBox="0 0 64 64" style="width:100%;display:block;background:${bg}" aria-hidden="true">${cena}</svg>`};
let open_=null;
function instaView(){const at='@'+S.nick.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'')+'_'+FAV[S.fav][1].toLowerCase().normalize('NFD').replace(/[^a-z]/g,'');const p=S.posts[open_];
 return `<div class="ig"><div class="row"><b>${esc(at)}</b></div><div class="row"><span class="ring">${face(S.me)}</span>${[[S.posts.length,'posts'],[S.followers.toLocaleString('pt-BR'),'seguidores'],[180+S.fama*2,'seguindo']].map(x=>`<div class="stat"><b>${x[0]}</b><br><span class="mute">${x[1]}</span></div>`).join('')}</div>
 <p><b>${esc(S.nick)}</b><br>${RANKS[S.rank]} · ${FAV[S.fav][1]} <br><span class="mute">Fama ${S.fama} de 100</span></p><div class="bar"><i style="width:${S.fama}%"></i></div>
 ${p?`<div class="card">${thumb(p.k,p.eu)}<b> ${p.likes.toLocaleString('pt-BR')} curtidas</b><p><b>${esc(at)}</b> ${p.cap}</p><p><b>${esc(p.com[0])}</b> ${p.com[1]}</p><p class="mute">dia ${p.day}</p><button data-a="delpost" data-v="${open_}">Apagar (fama −4; só post recente baixa a procura)</button><button data-a="open" data-v="-1">Fechar</button></div>`:''}
 <div class="feed">${S.posts.map((q,i)=>`<button data-a="open" data-v="${i}" aria-label="${POSTS[q.k].t}, dia ${q.day}">${thumb(q.k,q.eu)}</button>`).join('')}</div>${S.posts.length?'':'<p class="mute">Nenhuma publicação ainda.</p>'}
 <h2>Nova publicação</h2>${Object.entries(POSTS).map(([k,o])=>{const w=o.why?o.why():'';return `<button data-a="post" data-v="${k}" ${w||S.posted===S.day?'disabled':''}><b>${o.t}</b><br><span class="mute">${w||o.d}</span></button>`}).join('')}</div>`}
const arsenalView=()=>`<h2>Arsenal</h2>${GUNS.map((g,i)=>{const lock=g.min&&S.rank<g.min;return `<div class="card"><div class="row"><b>${g.n}</b><span class="mute">poder ${g.pw}</span></div>${lock?`<p class="mute">Abre com ${RANKS[g.min].toLowerCase()}.</p>`:`<div class="grid"><button data-a="buy" data-v="${i}" ${S.guns.includes(i)?'disabled':''}>${S.guns.includes(i)?'É sua':'Comprar '+R(g.price)}</button>${g.rent?`<button data-a="rent" data-v="${i}" ${S.rent?'disabled':''}>${S.rent?'Alugada':'Alugar '+R(g.rent)+'/semana'}</button>`:''}</div>`}</div>`}).join('')}`;
const desapegaView=()=>`<h2>Desapega</h2><p class="mute">Veículos. Vender devolve metade.</p>${VEH.map(v=>{const has=S.veh.includes(v[0]);return `<button class="row" data-a="veh" data-v="${v[0]}"><span><b>${v[1]}</b><br><span class="mute">${has?'na garagem · toque para vender':S.jaTeve.includes(v[0])?'sem fama nova: você já teve':'fama +'+Math.round(v[3]/2)}</span></span><span class="gold">${R(has?v[2]/2:v[2])}</span></button>`}).join('')}`;
/* bônus de veículo só vale na primeira vez que você tem ele */
function estreia(id){if(S.jaTeve.includes(id))return false;S.jaTeve.push(id);return true}
function vehicle(id){const v=VEH.find(x=>x[0]===id),has=S.veh.includes(id);if(has){S.veh=S.veh.filter(x=>x!==id);S.money+=v[2]/2}else{if(S.money<v[2])return toast('Faltam '+R(v[2]-S.money)+'.');S.money-=v[2];S.veh.push(id);if(estreia(id))S.fama=Math.min(100,S.fama+Math.round(v[3]/2))}
 S.moto=S.veh.includes('moto')||S.veh.includes('esportiva');S.life.car=S.veh.includes('carro')||S.veh.includes('luxo');save();draw()}
/* o mundo anda enquanto você joga */
function worldDay(){S.fama=Math.max(0,S.fama-.3);S.fama=Math.round(S.fama*10)/10;
 if(roll(7)){const k=Math.floor(Math.random()*HOODS.length),to=Math.floor(Math.random()*3);if(!S.mine.includes(k)&&S.own[k]!==to){news(S.rivals[to].n+' toma '+HOODS[k][0]+' de '+S.rivals[S.own[k]].n+'.');S.own[k]=to}}
 if(roll(3))news(any(['Operação no Alemão fecha escolas.','Preço do arrego sobe na Zona Norte.','Baile na Penha reúne milhares.','Delegado promete caçar quem posta arma na internet.','Racha na facção rival preocupa moradores.']))}
function attack(i){const r=S.rivals[i];if(!gunPw())return toast('Precisa de arma.');if(S.en<50)return toast('Falta disposição.');S.en-=50;S.idle=false;up('tiro',3);
 if(roll(clamp(30+S.sk.tiro+gunPw()+S.crew.length*5-r.grudge*.1,10,85))){S.cnt.rival++;apply({resp:10,heat:S.place?0:18,perf:3});remember(r,'você botou o bonde dele pra correr',25);fx('promo',r.n+' recuou');toast('O bonde de '+r.n+' correu.')}
 else{apply({resp:-4,heat:S.place?0:14});baixa('num ataque que deu errado');remember(r,'você atacou e perdeu',10);if(roll(6))die('O ataque ao bonde de '+r.n+' deu errado.');else toast('Deu ruim. Vocês recuaram.')}check();save();draw()}
/* telas */
const pendencias=()=>S.zap.filter(m=>m.opts.length).length+(S.debt?1:0);
const header=()=>`<div class="row">${who(S.me,RANKS[S.rank]+' · '+FAC[S.fac][0])}<span class="mute">Dia ${S.day} · ${['seg','ter','qua','qui','sex','sáb','dom'][(S.day-1)%7]}</span></div>
<div class="placa"><span>${fds()?'Dia de baile':'Dinheiro na mão'}</span><div class="money">${R(S.money)}</div><span>reputação ${S.resp} · fama ${Math.floor(S.fama)}</span></div><div class="medidores">${medidor('Disposição',S.en,'')}${medidor('Procurado',Math.round(S.heat),'quente')}</div>`;
function goal(){const n=NEED[S.rank];if(!n)return `<div class="card"><b class="gold">Você comanda a facção.</b><p>Tome 10 favelas e vá morar fora para virar ${G('o Rei','a Rainha')} do Submundo.</p></div>`;
 return `<div class="card"><b>Para virar ${RANKS[S.rank+1].toLowerCase()}</b><div class="chips">${goals(n).map(g=>`<span class="chip ${g[0]?'ok':''}">${g[0]?'ok ':''}${g[1]}</span>`).join('')}</div>${n.d?'<p class="mute">Os três primeiros cargos sobem com o tempo.</p>':'<p class="mute">Pular dias não adianta: o chefe quer ver serviço.</p>'}</div>`}
const passBtns=()=>`<button class="go" data-a="pass" data-v="1">Passar o dia</button><div class="grid"><button data-a="pass" data-v="3">Pular 3 dias</button><button data-a="pass" data-v="7">Pular 7 dias</button></div>`;
const zapCard=(m,i)=>`<div class="card">${who(m.p,m.role+' · dia '+m.day)}<p>${m.text}</p>${m.answer?`<p class="teal">Você: ${m.answer}</p>`:''}${m.opts.map((o,k)=>`<button data-a="reply" data-v="${i},${k}">${o[0]}</button>`).join('')}</div>`;
const views={
mapa:mapView,
imp:empireView,
hoje:()=>{const open=S.zap.map((m,i)=>[m,i]).filter(x=>x[0].opts.length),g=S.goal&&GOALS[S.goal.i];return `${resumoCard()}${g?card('Meta da semana',`<p>${g[0]} · vale dinheiro e reputação</p>`):''}${tutCard()}${goal()}<h2>Para resolver</h2>${S.debt?`<div class="card">${who(S.sis,'irmã · faculdade')}<p>Mensalidade: ${R(S.debt.left)} · ${S.debt.due===0?'vence hoje':'vence em '+S.debt.due+' dias'}</p><button data-a="debt">Pagar o que der</button></div>`:''}${open.slice(0,3).map(x=>zapCard(...x)).join('')}${!S.debt&&!open.length?'<p class="mute">Nada pendente.</p>':''}${passBtns()}`},
corre:()=>{if(sub!=null){const c=CRIMES[sub];return `<h2>${c.n}</h2><p class="mute">Como você quer fazer? ${R(c.min)} a ${R(c.max)}.</p>${WAYS.map((w,i)=>{const why=w.voz&&!gunPw()?'Precisa de arma':'';return `<button data-a="run" data-v="${sub},${i}" ${why||S.en<c.en+w.en?'disabled':''}><b>${w.n}</b><br><span class="mute">${why||w.d}</span><br><span class="teal">chance ${chance(c,w)}%</span> · energia ${c.en+w.en}</button>`}).join('')}<button data-a="back">Voltar</button>`}
 return `${S.rank<8?'<h2>Missão do chefe</h2>'+(S.mission?'<p class="mute">Feita hoje. Amanhã tem outra.</p>':MISSIONS.slice(0,Math.max(1,S.rank)).map((m,i)=>`<button class="row" data-a="mission" data-v="${i}" ${S.en<30?'disabled':''}><span><b>${m[0]}</b><br><span class="teal">+${R(m[1]*mult())}</span></span><span>energia 30</span></button>`).join('')):''}<h2>No movimento</h2>${JOBS.map((j,i)=>`<button data-a="job" data-v="${i}" ${S.done.includes(i)||S.en<j.en?'disabled':''}><b>${j.n}</b><br><span class="mute">${S.done.includes(i)?'feito hoje':j.d}</span><br><span>${j.pay?'<span class="teal">+'+R(j.pay*mult())+'</span> · ':''}<span class="mute">risco ${j.risk}%</span> · energia ${j.en}</span></button>`).join('')}
 <p class="mute">Se não fizer nada no dia, vale o plantão pela metade.</p><h2>Por fora</h2>${CRIMES.map((c,i)=>{const why=blocked(c);return `<button class="row" data-a="crime" data-v="${i}" ${why||S.en<c.en?'disabled':''}><span><b>${c.n}</b><br><span class="mute">${why||R(c.min)+' a '+R(c.max)}</span></span><span>energia ${c.en}</span></button>`}).join('')}${passBtns()}`},
cel:()=>{const extra=APPS.find(a=>a[0]===sub);if(extra)return '<button data-a="back">‹ Celular</button>'+extra[2]();
 if(!sub){const u=S.zap.filter(m=>m.opts.length).length;return `<h2>Celular</h2>${celular(u)}${S.rank<9?'<button data-a="test">Modo teste: subir de cargo</button>':''}<button data-a="sound">Som: ${soundOn?'ligado':'desligado'}</button><button data-a="reset">${sure?'Toque de novo para apagar esta partida':'Nova partida'}</button>`}
 const back='<button data-a="back">‹ Celular</button>';
 if(sub==='zap')return back+'<h2>Zap</h2>'+S.zap.map(zapCard).join('');
 if(sub==='vida')return back+lifeView();
 if(sub==='rivais')return back+'<h2>Rivais</h2>'+S.rivals.map(r=>`<div class="card">${who(r,'raiva de você '+r.grudge+' de 100')}${r.log.length?r.log.map(l=>`<p class="mute">${l}</p>`).join(''):'<p class="mute">Ainda não tem história com você.</p>'}<button data-a="attack" data-v="${S.rivals.indexOf(r)}">Atacar o bonde dele · energia 50</button></div>`).join('');
 if(sub==='news')return back+'<h2>Notícias</h2>'+S.news.map(n=>`<div class="card"><p><span class="mute">dia ${n.day}</span> ${esc(n.t)}</p></div>`).join('');
 if(sub==='voce')return back+`<h2>Seu visual</h2><div class="row">${face(S.me,true)}<span class="mute">Toque para trocar. O rosto envelhece e mostra estresse e machucado.</span></div>${editor(S.me)}<h2>Suas habilidades</h2><div class="card">${Object.entries(SK).map(([k,v])=>`<div class="row"><b>${v[0]}</b><span class="teal">${Math.floor(S.sk[k])}</span></div><div class="bar"><i style="width:${S.sk[k]}%"></i></div><p class="mute">${v[1]}</p>`).join('')}</div><h2>A subida</h2><div class="card">${RANKS.map((r,i)=>`<p class="${i===S.rank?'teal':i>S.rank?'mute':''}">${i===S.rank?'▶ ':''}${r}</p>`).join('')}</div>`;
 if(sub==='arsenal')return back+arsenalView();
 if(sub==='desapega')return back+desapegaView();
 if(sub==='insta')return back+instaView();
 return back+`<h2>Sua quadrilha (${S.crew.length}/3)</h2>${S.crew.length?'<button data-y="churras">Churrasco com a rapaziada · R$ 250</button>':''}${S.crew.map((c,i)=>`<div class="card">${who(c,'confiança '+c.trust+' · '+TRACOS[c.traco||'leal'].join(': '))}<button data-a="order" data-v="${i}">Ordem: ${['Folga','Plantão (desempenho)','Corre (dinheiro e procura)'][c.order]} · trocar</button></div>`).join('')}<h2>A rapaziada</h2>${S.block.map((p,i)=>`<div class="card">${who(p,'confiança em você '+p.trust+' · entra com 60')}<button data-a="near" data-v="${i}" ${S.en<20?'disabled':''}>Chegar junto · energia 20</button></div>`).join('')}`}};
function create(){return `<div class="hero"><h1>Laje Alta</h1><p>Começou de ${G('olheiro','olheira')}. Vai terminar ${G('dono','dona')} da facção.</p></div>
<h2>Quem é você</h2><div class="grid">${['Homem','Mulher'].map((n,i)=>`<button class="${pick.f===i?'sel':''}" data-a="sexo" data-v="${i}" aria-pressed="${pick.f===i}"><b>${n}</b></button>`).join('')}</div><div class="row">${face({s:pick.seed,f:pick.f,look:pick.look},true)}<button data-a="face">Sortear outro rosto</button></div>${editor({s:pick.seed,f:pick.f,look:pick.look})}<input id="nick" maxlength="16" aria-label="Seu vulgo">
<h2>Dificuldade</h2><div class="grid">${DIF.map((d,i)=>`<button class="${(pick.dif??1)===i?'sel':''}" data-y="dif:${i}"><b>${d[0]}</b></button>`).join('')}</div>
<h2>A facção</h2>${FAC.map((f,i)=>`<button class="${pick.fac===i?'sel':''}" data-a="fac" data-v="${i}" aria-pressed="${pick.fac===i}"><b>${f[0]}</b> · ${f[1]}<br><span class="mute">${f[2]}</span></button>`).join('')}
<h2>Onde você nasceu</h2>${FAV.map((f,i)=>`<button class="row ${pick.fav===i?'sel':''}" data-a="fav" data-v="${i}" aria-pressed="${pick.fav===i}"><span><b>${f[0]}</b> <span class="mute">${f[1]}</span></span><span class="mute">dono: ${f[2]}</span></button>`).join('')}
<button class="go" data-a="start">Começar</button><p class="mute">Sua família e seu chefe são sorteados. Obra de ficção · +18</p>`}
function draw(){world();migrate();ensure();vestir();genero();const a=$('app'),n=$('nav');
 if(S&&!S.goal&&!S.jail)weekGoal();
 if(S&&S.end){n.hidden=true;a.innerHTML=endView();return}
 if(S&&S.jail&&!S.scene){n.hidden=true;a.innerHTML=header()+jailView();return}
 if(!S){a.innerHTML=create();n.hidden=true;$('nick').value=pick.nick;$('nick').oninput=e=>pick.nick=e.target.value;return}
 if(S.scene){const c=S.scene;a.innerHTML=header()+`<div class="card scene"><h2>${c.t}</h2>${c.p?who(c.p,c.sub||''):''}<p>${c.text}</p>${c.opts.map(o=>`<button data-a="act" data-v="${o[1]}">${o[0]}</button>`).join('')}</div>`;n.hidden=true;return}
 a.innerHTML=header()+views[tab]();n.hidden=false;
 n.innerHTML=[['hoje','Hoje'],['corre','Corre'],['mapa','Mapa'],...(S.rank>=5?[['imp','Império']]:[]),['cel','Celular']].map(([k,l])=>`<button data-a="tab" data-v="${k}" aria-current="${tab===k}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>${l}${k==='hoje'&&pendencias()?` <b class="gold">${pendencias()}</b>`:''}</button>`).join('')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v;if(a!=='reset')sure=false;
 if(a==='fac'){pick.fac=+v;draw()}else if(a==='fav'){pick.fav=+v;draw()}else if(a==='face'){pick.seed=Math.floor(Math.random()*1e6);pick.look={};draw()}else if(a==='look'){if(S){trocar(S.me,v);save()}else trocar({s:pick.seed,f:pick.f,get look(){return pick.look},set look(x){pick.look=x}},v);draw()}else if(a==='sexo'){pick.f=+v;pick.look=pick.look.pele!=null?{pele:pick.look.pele}:{};draw()}else if(a==='start')start();
 else if(a==='tab'){tab=v;sub=null;draw();scrollTo(0,0)}else if(a==='app'){sub=v;draw();scrollTo(0,0)}else if(a==='back'){sub=null;draw()}
 else if(a==='job')job(+v);else if(a==='post')post(v);else if(a==='delpost'){open_=null;delPost(+v)}else if(a==='open'){open_=+v<0?null:+v;draw()}else if(a==='veh')vehicle(v);else if(a==='attack')attack(+v);else if(a==='hood'){sel=+v;draw()}else if(a==='invade')invade(+v);else if(a==='life')life(v);else if(a==='skiptut'){S.tut=9;save();draw()}else if(a==='sound'){soundOn=!soundOn;draw()}else if(a==='mission')mission(+v);else if(a==='emp')empire(v);else if(a==='move')move(+v);else if(a==='test')testUp();else if(a==='crime'){sub=+v;draw();scrollTo(0,0)}else if(a==='run')run(...v.split(',').map(Number));else if(a==='act'){if(v==='ok'){S.scene=null;check();save();draw()}else act(v)}
 else if(a==='pass'){pass(+v)}else if(a==='reply')reply(...v.split(',').map(Number));else if(a==='debt')payDebt();
 else if(a==='buy')buy(+v);else if(a==='rent')buy(+v,true);else if(a==='moto')buyMoto();else if(a==='near')near(+v);else if(a==='order'){S.crew[+v].order=(S.crew[+v].order+1)%3;save();draw()}
 else if(a==='reset'){if(!sure){sure=true;draw()}else{sure=false;S=null;sub=null;pick.seed=Math.floor(Math.random()*1e6);try{localStorage.removeItem(KEY)}catch(e){}draw();scrollTo(0,0)}}});
/* o jogo liga no fim do vida.js, depois que tudo carregou */

function medidor(n,v,c){return `<div class="${c}"><span>${n}</span><b>${v}%</b><div class="bar"><i style="width:${Math.min(100,v)}%"></i></div></div>`}
function celular(u){const todos=[['Gente',[['zap','zap','Zap',u?u+' esperando resposta':'tudo respondido'],['vida','vida','Vida pessoal'],['insta','insta','Instagram'],['voce','voce','Você']]],
 ['Corre',[['mov','mov','Movimento',S.crew.length+' na quadrilha'],['rivais','rivais','Rivais'],['arsenal','arsenal','Arsenal',S.guns.length+' guardadas'],['news','news','Notícias']]],
 ['Dinheiro',[['banco','banco','Banco',R(S.money)],['desapega','desapega','Desapega']]]];
 const usados=todos.flatMap(g=>g[1].map(a=>a[0])),resto=APPS.filter(a=>!usados.includes(a[0])).map(a=>[a[0],'mais',a[1]]);
 return [...todos,['Mais',resto]].map(([t,l])=>`<h2>${t}</h2><div class="grid">${l.map(([k,i,n,st])=>`<button class="atalho" data-a="app" data-v="${k}"><span>${ico(i)}</span><b>${n}</b>${st?`<small>${st}</small>`:''}</button>`).join('')}</div>`).join('')}
const PATHS={'zap': 'M4 5h16v11H10l-5 4v-4H4z', 'vida': 'M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6', 'insta': 'M4 7h4l2-3h4l2 3h4v13H4zM12 10a3.5 3.5 0 1 0 .1 0', 'voce': 'M12 4a4 4 0 1 0 .1 0M4 21q1-8 8-8t8 8', 'mov': 'M9 5a3 3 0 1 0 .1 0M3 20q0-7 6-7t6 7M16 6a3 3 0 0 1 0 6M17 14q4 1 4 6', 'rivais': 'M5 3l14 14M19 3L5 17M4 15l5 5M20 15l-5 5', 'arsenal': 'M12 4a8 8 0 1 0 .1 0M12 1v6M12 17v6M1 12h6M17 12h6', 'news': 'M4 4h13v16H4zM17 8h3v12h-3M7 8h7M7 12h7M7 16h4', 'banco': 'M3 9l9-6 9 6zM5 10v8M10 10v8M14 10v8M19 10v8M3 21h18', 'desapega': 'M3 3h8l10 10-8 8L3 11zM7.5 7.5h.1', 'mais': 'M4 6h16M4 12h16M4 18h16'};
function ico(k){return `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[k]}"/></svg>`}
