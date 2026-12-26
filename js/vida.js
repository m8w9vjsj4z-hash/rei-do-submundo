/* ===== vida.js: cadeia, dinheiro, delegado, saúde, finais e mais ===== */
const vx=(label,cmd,off)=>`<button data-x="${cmd}" ${off?'disabled':''}>${label}</button>`;
const card=(t,body)=>`<div class="card"><b>${t}</b>${body}</div>`;
const line=(a,b)=>`<div class="row"><span>${a}</span><b>${b}</b></div>`;
const age=()=>18+Math.floor((S.day-1)/365)+(S.ageBase||0);
function ensure(){if(!S)return;S.jaTeve=S.jaTeve||[...(S.veh||[])];S.usou=S.usou||{};
 if(S.life&&S.life.car&&!S.veh.some(v=>v==='carro'||v==='luxo'))S.veh.push('carro');
 if(S.v6){extrasEnsure();return}Object.assign(S,{v6:1,clean:0,stash:0,biz:[],loan:null,dossie:0,hp:100,stress:10,fam:60,dog:null,train:0,jail:null,fugitive:false,end:null,tl:S.tl||[],jaTeve:[...(S.veh||[])],usou:{},ach:S.ach||[],dead:[],goal:null,week:{money:S.money,day:S.day},nickname:'',ageSeen:18,offered:0});extrasEnsure();note('Entrou no movimento como '+G('olheiro','olheira')+'.')}
function note(t){if(S&&S.tl){S.tl.unshift({a:age(),d:S.day,t});S.tl=S.tl.slice(0,60)}}
const pay=v=>{if(S.money<v){toast('Faltam '+R(v-S.money)+' em dinheiro vivo.');return false}S.money-=v;return true};
const hurt=(n,how)=>{if(tem('colete'))n=Math.ceil(n/2);S.hp=Math.max(0,S.hp-n);if(S.hp<=0)die(how);else toast('Você se feriu. Saúde '+S.hp+'.')};
const ok=(t,text)=>{S.scene={t,text,opts:[['Seguir','ok']]}};
const ask=(t,text,opts)=>{S.scene={t,text,opts:opts.map(o=>[o[0],'v:'+o[1]])}};

/* ---------- prisão ---------- */
function arrest(extra){const days=clamp(Math.round((4+S.heat/12+(extra||0)+S.dossie/15-S.sk.cabeca/20)*3*(tem('advogado')?.7:1)),6,120);S.stats.presos++;fx('alert','Você rodou');
 S.scene={t:'Você rodou',text:`Delegacia. A pena pedida é de ${days} dias. Quem te defende?`,opts:[['Defensoria Pública (grátis)',`pj:${days}:0`],['Dra. Kátia, R$ 3.500 (pena 35% menor)',`pj:${Math.ceil(days*.65)}:3500`],['Banca cara, R$ 40.000 (pena 65% menor)',`pj:${Math.ceil(days*.35)}:40000`]]}}
function book(days,cost){days=+days;cost=+cost;if(cost&&S.money+S.clean<cost){toast('Sem dinheiro para esse advogado.');days=Math.round(days*(cost>10000?2.8:1.5));cost=0}
 const fromClean=Math.min(S.clean,cost);S.clean-=fromClean;S.money-=cost-fromClean;
 S.jail={left:days,total:days,lawyer:cost,tried:false,did:false,phone:false,sub:null,log:[]};news(S.nick+' é '+G('preso','presa')+'.');
 const who_=[...S.crew.map(c=>[c.n,c.trust]),[S.uncle.n,75]];S.cands=who_;
 ask('Quem segura sua parte?','Alguém precisa cuidar das suas coisas aqui fora. Escolha com calma: confiança baixa dá traição.',who_.map((c,i)=>[`${c[0]} · confiança ${c[1]}`,'sub:'+i]))}
const jlog=t=>{S.jail.log.unshift(t);S.jail.log=S.jail.log.slice(0,30)};
function outside(){const j=S.jail,sub=j.sub,inc=Math.round((income()||60)*.6);sub.held+=inc;
 if(roll(Math.max(0,75-sub.trust)/6)){jlog(sub.n+' sumiu com '+R(sub.held)+'.');sub.held=0;sub.trust=90;sub.n=S.uncle.n}
 else if(roll(3)&&S.mine.length>1){S.mine.pop();turfSync();jlog('Um rival invadiu e você perdeu uma favela.')}
 else if(roll(3)&&S.rank<8){const old=S.chief.n;S.chief=person(any(NICK.filter(n=>n!==old)));S.perf=Math.round(S.perf*.6);jlog(old+' caiu. '+S.chief.n+' é o novo chefe.')}
 else if(roll(2.5)&&S.crew.length){const d=S.crew.splice(Math.floor(Math.random()*S.crew.length),1)[0];S.dead.push({...d,d:S.day});jlog(d.n+' morreu numa troca de tiro.')}
 else if(S.life.love&&roll(2)){S.life.love.bond-=20;if(S.life.love.bond<=0){jlog(S.life.love.n+' seguiu a vida sem você.');S.life.love=null}else jlog(S.life.love.n+(S.life.love.f?' está cansada':' está cansado')+' de esperar.')}
 else if(roll(4))jlog(any(['Teve baile e perguntaram de você.','Operação fechou a favela por dois dias.','A chuva alagou metade da rua.','Sua mãe foi vista chorando na igreja.']))}
function jailDay(){const j=S.jail;S.day++;j.left--;j.did=false;S.dossie=Math.max(0,S.dossie-1);S.hp=Math.min(100,S.hp+2);outside();
 tickWeek();if(S.debt){S.debt.due--;debtCheck()}negocios();semana();agiota();if(S.scene)return;
 if(!j.tried&&j.total-j.left>=3){j.tried=true;const p=j.lawyer>=40000?22:j.lawyer?12:3;
  if(roll(p)){jlog('Absolvido no julgamento.');return release('Absolvido!')}
  if(roll(20)){j.left+=Math.ceil(j.total*.25);return ok('Julgamento','O juiz pesou a mão. A pena aumentou.')}return ok('Julgamento',`Condenado. Faltam ${j.left} dias.`)}
 if(j.left<=0)return release('Liberdade');
 if(roll(14))any([
  ()=>ask('Rebelião','Colchão pegando fogo no pavilhão.',[['Ficar na cela','riot:no'],['Puxar a frente','riot:yes']]),
  ()=>ask('Briga na galeria','Um preso de outra facção te encara.',[['Encarar','brawl:yes'],['Baixar a cabeça','brawl:no']]),
  ()=>{if(j.phone){j.phone=false;j.left+=10;ok('Revista','Acharam o celular. Mais 10 dias.')}else ok('Revista','Reviraram a cela. Não tinha nada seu.')},
  ()=>{j.left+=3;S.stress+=10;ok('Transferência','Te levaram para outra unidade, mais longe de casa.')},
  ()=>ask('O delegado quer conversar','“Me entrega um nome e sai muito antes.”',[['Delatar','snitch:yes'],['Ficar calado','snitch:no']]),
  ()=>{const n=person(any(PAL)+' da Galeria');S.block.push({...n,trust:55});S.block=S.block.slice(-6);ok('Amizade na cela',n.n+' fechou contigo. Procure ele na rapaziada quando sair.')}])()}
function release(title){const j=S.jail,got=j.sub?j.sub.held:0;S.money+=got;S.jail=null;S.heat=8;S.en=100;S.done=[];
 news(S.nick+' volta para a rua.');fx('promo',title);
 ok(title,`Você passou ${j.total-Math.max(0,j.left)} dias ${G('preso','presa')}. ${got?j.sub.n+' te entregou '+R(got)+'. ':''}Enquanto isso: ${j.log.length?j.log.slice(0,6).join(' '):'nada mudou.'}`)}
function jailDo(a){const j=S.jail;if(a==='next'){jailDay()}else if(a==='week'){for(let i=0;i<7&&S.jail&&!S.scene;i++)jailDay()}
 else{if(j.did)return toast('Uma atividade por dia.');j.did=true;
  if(a==='work'){S.money+=30;if(roll(50))j.left--;toast('Trabalhou na faxina: +R$ 30.')}
  else if(a==='study'){up('cabeca',2);if(roll(35))j.left--;toast('Estudou. Cabeça subiu.')}
  else if(a==='gym'){up('tiro',1);up('fuga',1);S.hp=Math.min(100,S.hp+5);toast('Treinou no pátio.')}
  else if(a==='cell'){S.resp+=3;S.perf=Math.min(100,S.perf+1);toast('Fechou com a facção lá dentro.')}
  else if(a==='visit'){S.stress=Math.max(0,S.stress-15);S.fam=Math.min(100,S.fam+4);if(S.life.love)S.life.love.bond=Math.min(100,S.life.love.bond+6);toast('Teve visita hoje.')}
  else if(a==='phone'){if(!j.phone){if(!pay(800)){j.did=false;return}j.phone=true;toast('Celular escondido na cela.')}else{j.sub.trust=Math.min(100,j.sub.trust+8);toast('Você mandou o recado: '+j.sub.n+' andou na linha.');if(roll(10)){j.phone=false;j.left+=10;ok('Pegaram você falando','Mais 10 dias na pena.')}}}
  else if(a==='escape'){if(roll(8+S.sk.fuga/4+(S.money>=20000?15:0))){if(S.money>=20000)S.money-=20000;j.left=0;S.fugitive=true;release('Você fugiu');S.heat=60}else{j.left+=25;S.hp-=20;S.hp=Math.max(5,S.hp);ok('A fuga falhou','Pegaram no muro. Mais 25 dias.')}}}
 save();draw()}
function jailView(){const j=S.jail;return `<h2>Cadeia</h2>${card('Pena',line('Faltam',j.left+' dias')+`<div class="bar"><i style="width:${clamp(100-j.left/j.total*100,0,100)}%"></i></div>`+line('Segura sua parte',j.sub?esc(j.sub.n):'-')+line('Guardado pra você',R(j.sub?j.sub.held:0))+line('Saúde',S.hp)+line('Estresse',Math.round(S.stress)))}
<p class="mute">${j.did?'Atividade de hoje feita.':'Escolha uma atividade por dia.'}</p>
<div class="grid">${vx('Trabalhar','j:work',j.did)}${vx('Estudar','j:study',j.did)}${vx('Treinar','j:gym',j.did)}${vx('Cela da facção','j:cell',j.did)}${vx('Receber visita','j:visit',j.did)}${vx(j.phone?'Mandar recado':'Celular · R$ 800','j:phone',j.did)}</div>
${vx('Tentar fugir (R$ 20.000 ajudam)','j:escape',j.did)}<button class="go" data-x="j:next">Passar o dia</button>${vx('Passar até 7 dias','j:week')}
${S.debt||S.loan?'<h2>Contas</h2>':''}${S.debt?`<button data-a="debt">Mensalidade: ${R(S.debt.left)} · ${S.debt.due} dia(s) · pagar o que der</button>`:''}${S.loan?vx(`Agiota: ${R(S.loan.v)} · ${S.loan.due} dia(s) · pagar`,'m:payloan'):''}
<h2>Lá fora</h2>${j.log.map(t=>`<p class="mute">${esc(t)}</p>`).join('')||'<p class="mute">Sem notícia ainda.</p>'}`}

/* ---------- dinheiro ---------- */
const BIZ=[['Barbearia',8000,400],['Adega',15000,900],['Lava-jato',40000,3000],['Imóveis',300000,20000]];
function money(a,n){
 if(a==='biz'){const b=BIZ[n];if(S.biz.includes(+n))return;if(!pay(b[1]))return;S.biz.push(+n);news(S.nick+' abre '+b[0].toLowerCase()+'.')}
 else if(a==='hide'){const v=Math.floor(S.money/2);if(!v)return;S.money-=v;S.stash+=v;toast(R(v)+' no esconderijo.')}
 else if(a==='dig'){S.money+=S.stash;S.stash=0}
 else if(a==='draw'){S.money+=S.clean;S.clean=0}
 else if(a==='loan'){if(S.loan)return;const v=2000*Math.max(1,S.rank);S.loan={v:Math.round(v*1.4),due:15};S.money+=v;note('Pegou dinheiro com agiota.')}
 else if(a==='payloan'){if(!pay(S.loan.v))return;S.loan=null;toast('Dívida quitada.')}
 else if(a==='burn'){const c=5000*Math.max(1,S.rank-3);if(!pay(c))return;S.dossie=Math.max(0,S.dossie-30);toast('Sumiram umas folhas do dossiê.')}
 save();draw()}
function bankView(){return `<h2>Banco</h2>${card('Seu dinheiro',line('Vivo (sujo)',R(S.money))+line('Limpo',R(S.clean))+line('Escondido',R(S.stash))+'<p class="mute">Polícia e bandido não tocam no dinheiro limpo.</p>')}
<div class="grid">${vx('Esconder metade','m:hide')}${vx('Pegar escondido','m:dig',!S.stash)}</div>${vx('Sacar o dinheiro limpo','m:draw',!S.clean)}
<h2>Negócios que lavam</h2>${BIZ.map((b,i)=>vx(`<b>${b[0]}</b><br><span class="mute">lava até ${R(b[2])} por dia, taxa 15%</span><br><span class="gold">${S.biz.includes(i)?'é seu':R(b[1])}</span>`,'m:biz:'+i,S.biz.includes(i))).join('')}
<h2>Agiota</h2>${S.loan?card('Dívida',line('Deve',R(S.loan.v))+line('Vence em',S.loan.due+' dias')+vx('Pagar','m:payloan')):vx(`Pegar ${R(2000*Math.max(1,S.rank))} (paga 40% a mais em 15 dias)`,'m:loan')}`}

/* ---------- vida ---------- */
const FUN={ball:['Futebol na quadra',0,20,12],party:['Baile',250,20,22],beach:['Praia com a família',120,30,28],gym:['Academia',80,30,8],school:['Supletivo',150,30,4],dog:['Passear com o cachorro',0,10,8],mom:['Almoço com a mãe',60,20,14]};
function fun(a){const f=FUN[a];if(S.usou[a]===S.day)return toast('Já fez isso hoje.');if(S.en<f[2])return toast('Falta disposição.');if(!pay(f[1]))return;S.usou[a]=S.day;S.en-=f[2];S.stress=Math.max(0,S.stress-f[3]);
 if(a==='gym'){up('fuga',1.5);up('tiro',.5);S.hp=Math.min(100,S.hp+4)}if(a==='school')up('cabeca',2.5);if(a==='mom'||a==='beach')S.fam=Math.min(100,S.fam+6);if(a==='party'){up('labia',1);if(S.life.love)S.life.love.bond=Math.min(100,S.life.love.bond+4)}if(a==='ball')S.resp+=1;toast(f[0]+': estresse aliviou.');save();draw()}
function other(a){
 if(a==='dog'){if(S.dog||!pay(400))return;S.dog=any(['Caramelo','Thor','Pretinha','Bolt']);note('Adotou o cachorro '+S.dog+'.')}
 else if(a==='heal'){const c=(100-S.hp)*40;if(!c||!pay(c))return;S.hp=100;toast('Saúde em dia.')}
 else if(a==='throw'){if(S.rank<3)return toast('A partir de vapor.');const c=1500*S.rank;if(!pay(c))return;S.resp+=8+S.rank;S.fama=Math.min(100,S.fama+6);S.heat=clamp(S.heat+14,0,100);S.stress=Math.max(0,S.stress-20);news('Baile bancado por '+S.nick+' lota a favela.')}
 else if(a==='quit'){return finish(S.clean>=200000?'Vida nova':'Saiu do crime',S.clean>=200000?'Com o dinheiro limpo você abriu seu negócio e nunca mais olhou pra trás.':'Sem quase nada, mas vivo e em casa. Sua mãe chorou de alívio.')}
 save();draw()}
function finish(title,text){note(title+'.');S.end={title,text};S.scene=null;fx('promo',title);save();draw()}
function lifeXView(){return `<h2>Rotina</h2>${card('Como você está',line('Idade',age()+' anos')+line('Saúde',S.hp)+line('Estresse',Math.round(S.stress))+line('Família',Math.round(S.fam))+(S.dog?line('Cachorro',S.dog):''))}
<div class="grid">${Object.entries(FUN).filter(([k])=>k!=='dog'||S.dog).map(([k,f])=>vx(`${f[0]}<br><span class="mute">${S.usou[k]===S.day?'feito hoje':(f[1]?R(f[1])+' · ':'')+'energia '+f[2]}</span>`,'f:'+k,S.usou[k]===S.day)).join('')}</div>
${vx('Hospital · '+R((100-S.hp)*40),'o:heal',S.hp>=100)}${S.dog?'':vx('Adotar um cachorro · R$ 400','o:dog')}${vx('Bancar um baile · '+R(1500*Math.max(3,S.rank)),'o:throw',S.rank<3)}${vx('Sair do crime (encerra a história)','o:quit')}`}
function copView(){return `<h2>Delegado Mendes</h2>${card('Quem está na sua cola',who(NPC.mendes,S.dossie>60?'já sabe onde você mora':'ainda juntando papel'))}${card('Dossiê sobre você',`<div class="bar"><i style="width:${S.dossie}%;background:var(--red)"></i></div><p>${Math.round(S.dossie)} de 100</p><p class="mute">Sobe com procura alta e postagens. Em 100, ele vem te buscar.</p>`+(S.rank>=5?vx('Sumir com provas · '+R(5000*Math.max(1,S.rank-3)),'m:burn'):'<p class="mute">Mexer no dossiê abre com gerente.</p>'))}${S.fugitive?card(G('Foragido','Foragida'),'<p class="red">Você fugiu da cadeia. A procura nunca zera.</p>'):''}`}

/* ---------- conquistas e linha do tempo ---------- */
const ACH=[['Primeiro corre',()=>S.cnt.crime>=1],['Virou vapor',()=>S.rank>=3],['Gerente',()=>S.rank>=5],['Dono do morro',()=>S.rank>=8],['Cabeça da facção',()=>S.rank>=9],['Cem mil na mão',()=>S.money+S.clean+S.stash>=1e5],['Milionário',()=>S.money+S.clean+S.stash>=1e6],['Pai de família',()=>S.life.kids.length>0],['Influente',()=>S.fama>=60],['Cria de cadeia',()=>S.tl.some(e=>/é pres[oa]/.test(e.t))],['Empresário',()=>S.biz.length>=3],['Herdeiro',()=>S.life.gen>1]];
const NOME_F={'Gerente':'Gerente','Dono do morro':'Dona do morro','Pai de família':'Mãe de família','Empresário':'Empresária','Herdeiro':'Herdeira'};
const rotulo=n=>G(n,NOME_F[n]||n);
const storyView=()=>`<button data-y="cartao">Gerar cartão da minha vida</button><h2>Conquistas ${S.ach.length}/${ACH.length}</h2><div class="chips">${ACH.map(a=>`<span class="chip ${S.ach.includes(a[0])?'ok':''}">${S.ach.includes(a[0])?'ok ':''}${rotulo(a[0])}</span>`).join('')}</div>
${S.dead.length?'<h2>Os que caíram</h2>'+S.dead.map(d=>`<p class="mute">${esc(d.n)} · dia ${d.d}</p>`).join(''):''}<h2>Linha do tempo</h2>${S.tl.map(e=>`<div class="card"><span class="mute">${e.a} anos · dia ${e.d}</span><p>${esc(e.t)}</p></div>`).join('')}`;
function saveView(){return `<h2>Guardar partida</h2><p class="mute">Copie o código e guarde. Cole aqui para continuar em outro aparelho.</p><textarea id="code" rows="5" style="width:100%;box-sizing:border-box;background:var(--card);color:var(--fg)"></textarea><div class="grid">${vx('Gerar código','s:out')}${vx('Carregar código','s:in')}</div>`}
function saveCode(a){const t=$('code');if(a==='out'){t.value=btoa(unescape(encodeURIComponent(JSON.stringify(S))));t.select();try{navigator.clipboard.writeText(t.value).then(()=>toast('Copiado.'),()=>{})}catch(e){}}
 else try{const o=JSON.parse(decodeURIComponent(escape(atob(t.value.trim()))));if(!o||!o.nick||!o.sk)throw 0;/* só aceita código gerado pelo jogo */if(/</.test(JSON.stringify(o)))throw 0;S=o;tab='hoje';sub=null;save();draw();toast('Partida carregada.')}catch(e){toast('Código inválido.')}}

/* ---------- meta da semana e apelido ---------- */
const GOALS=[['Faça 3 missões ou corres',()=>S.cnt.crime+S.tasks,3],['Junte mais R$ 2.000',()=>S.money+S.clean+S.stash,2000],['Ganhe 10 de reputação',()=>S.resp,10]];
function weekGoal(){const i=Math.floor(Math.random()*3),g=GOALS[i];S.goal={i,base:g[1](),until:S.day+7}}
function nick(){const c=[[S.cnt.crime>=20,G('o Ligeiro','a Ligeira')],[S.cnt.rival>=3,G('o Brabo','a Braba')],[S.fama>=50,G('o Blogueiro','a Blogueira')],[S.sk.cabeca>=50,G('o Professor','a Professora')],[S.resp>=200,G('o Patrão','a Patroa')]].find(x=>x[0]);if(c&&c[1]!==S.nickname){S.nickname=c[1];news('A rua já chama: '+S.nick+', '+c[1]+'.')}}

/* ---------- virada do dia ---------- */
/* contas que correm na rua e na cadeia */
function negocios(){S.biz.forEach(i=>{const v=Math.min(S.money,BIZ[i][2]);S.money-=v;S.clean+=Math.round(v*.85)});}
function semana(){if(S.day%7===0){const cost=(S.rank>=6?S.sold*40:0)+(S.life.kids.length*150)+(S.dog?30:0);if(cost)S.money=Math.max(0,S.money-cost);
  const diff=S.money+S.clean+S.stash-S.week.money;S.zap.unshift({p:S.mom,role:'resumo da semana',text:`Semana fechada: ${diff>=0?'ganhou ':'perdeu '}${R(Math.abs(diff))}. Despesas: ${R(cost)}.`,opts:[],day:S.day});S.week={money:S.money+S.clean+S.stash,day:S.day}}}
function agiota(){if(!S.loan||--S.loan.due>=0)return;const v=S.loan.v;S.loan.due=7;S.loan.v=Math.round(v*1.3);S.money=Math.max(0,S.money-v);
 if(S.jail){jlog('O agiota mandou cobrar lá dentro. A dívida cresceu.');hurt(25,'Os cobradores te pegaram na galeria.');return}
 hurt(35,'Os cobradores do agiota passaram do ponto.');if(!S.scene)ok('O agiota cobrou','Levaram o que você tinha e a dívida ainda cresceu.')}
function vidaDay(){
 S.stress=clamp(S.stress+1+S.heat/25-(S.dog?.5:0),0,100);S.fam=clamp(S.fam-.4,0,100);S.hp=Math.min(100,S.hp+3);
 S.dossie=clamp(S.dossie+(S.heat>30?(S.heat-30)/25:-.4),0,100);if(S.fugitive)S.heat=Math.max(25,S.heat);
 negocios();
 semana();
 agiota();
 if(age()>S.ageSeen&&!S.scene){S.ageSeen=age();note('Fez '+age()+' anos.');ok('Aniversário','Você fez '+age()+' anos. Poucos da sua turma chegaram até aqui.')}
 if(!S.scene)events()}
function fechaDia(){if(S.goal){const g=GOALS[S.goal.i];if(g[1]()-S.goal.base>=g[2]){const v=300*Math.max(1,S.rank);S.money+=v;S.resp+=4;toast('Meta da semana cumprida: +'+R(v));weekGoal()}else if(S.day>S.goal.until)weekGoal()}else weekGoal();
 ACH.forEach(a=>{if(!S.ach.includes(a[0])&&a[1]()){S.ach.push(a[0]);toast('Conquista: '+rotulo(a[0]))}});nick()}
function events(){
 if(S.dossie>=100){S.dossie=40;police(0,'O delegado Mendes em pessoa. O dossiê fechou.');if(S.scene)Object.assign(S.scene,{p:NPC.mendes,sub:'“Eu avisei que ia chegar.”'});return}
 const bad=S.crew.find(c=>c.trust<35);if(bad&&roll(6)){S.crew.splice(S.crew.indexOf(bad),1);const v=Math.round(S.money*.25);S.money-=v;S.dossie=clamp(S.dossie+20,0,100);note(bad.n+' traiu você.');return ok('Traição',bad.n+' levou '+R(v)+' e falou demais na delegacia.')}
 if(S.stash&&roll(S.heat/60)){const v=S.stash;S.stash=0;return ok('Acharam o esconderijo','Sumiram '+R(v)+'.')}
 if(S.biz.length&&roll(S.dossie/80)){const i=S.biz.pop();return ok('Fiscalização',BIZ[i][0]+' foi lacrada.')}
 if(S.stress>=85&&roll(15)){S.en=40;S.stress-=20;return ok('Cabeça cheia','Você travou. Hoje só dá pra fazer pouca coisa. Procure descansar.')}
 if(!roll(9))return;
 const list=[()=>ask('Morador pede ajuda','Uma família perdeu tudo na enchente.',[['Ajudar com R$ 500','flood:yes'],['Não dá','flood:no']]),
  ()=>ask('Eleição na área','Um candidato oferece dinheiro pra fazer campanha na favela.',[['Aceitar','vote:yes'],['Recusar','vote:no']]),
  ()=>ask('Carnaval','O bloco da favela quer patrocínio.',[['Bancar R$ 1.000','carn:yes'],['Só curtir','carn:no']]),
  ()=>ask('Futebol de domingo','Final do campeonato da comunidade.',[['Jogar','ball:yes'],['Assistir','ball:no']])];
 if(S.rank>=3&&S.money>1000)list.push(()=>{const v=Math.round(S.money*.3);ask('Sequestro','Pegaram '+S.sis.n+'. Querem '+R(v)+'.',[['Pagar','kid:'+v],['Ir buscar com o bonde','kid:war']])});
 if(S.rank>=3&&(S.life.love||S.fam<30)&&S.day-S.offered>60)list.push(()=>{S.offered=S.day;ask('Uma saída','Um primo arrumou emprego de carteira assinada em outro estado.',[['Ir embora de vez','quit:yes'],['Ficar','quit:no']])});
 any(list)()}
function answerV(a){const [k,v]=a.split(':');S.scene=null;
 if(k==='sub'){const c=S.cands[+v];S.jail.sub={n:c[0],trust:c[1],held:0}}
 else if(k==='riot'){if(v==='yes'){S.resp+=8;S.jail.left+=6;hurt(25,'Você caiu na rebelião.')}else toast('Você passou ileso.')}
 else if(k==='brawl'){if(v==='yes'){if(roll(40+S.sk.tiro)){S.resp+=6;toast('Ninguém mexe mais contigo.')}else hurt(30,'A briga na galeria acabou mal.')}else S.resp=Math.max(0,S.resp-5)}
 else if(k==='snitch'){if(v==='yes'){S.jail.left=Math.ceil(S.jail.left/3);S.resp=Math.round(S.resp*.3);S.perf=0;S.crew.forEach(c=>c.trust-=40);S.rivals.forEach(r=>r.grudge+=10);note('Delatou na cadeia.')}else S.resp+=3}
 else if(k==='flood'){if(v==='yes'&&pay(500)){S.resp+=6;S.moral=Math.min(100,S.moral+8)}}
 else if(k==='vote'){if(v==='yes'){S.money+=1500*Math.max(1,S.rank-2);S.dossie=clamp(S.dossie+12,0,100);news(S.nick+' é visto em campanha eleitoral.')}}
 else if(k==='carn'){if(v==='yes'&&pay(1000)){S.resp+=6;S.fama=Math.min(100,S.fama+5)}S.stress=Math.max(0,S.stress-15)}
 else if(k==='ball'){S.stress=Math.max(0,S.stress-15);if(v==='yes'){if(roll(12))hurt(15,'O jogo acabou mal.');else S.resp+=3}}
 else if(k==='kid'){if(v==='war'){if(roll(35+S.sk.tiro+S.crew.length*8)){S.resp+=12;S.fam=Math.min(100,S.fam+15);toast(S.sis.n+' voltou pra casa.')}else{S.fam=Math.max(0,S.fam-30);hurt(45,'O resgate foi uma armadilha.')}}else if(pay(+v))toast(S.sis.n+' voltou pra casa.');else{S.fam=Math.max(0,S.fam-30);toast('Você não tinha. A família juntou o resgate.')}}
 else if(k==='quit'&&v==='yes')return other('quit');
 save();draw()}
/* ---------- telas ---------- */
const APPS=[['banco','Banco',bankView],['rotina','Rotina',lifeXView],['deleg','Delegado',copView],['story','Sua história',storyView],['codigo','Guardar partida',saveView]];
function endView(){return `<div class="hero"><h1>${esc(S.end.title)}</h1><p>${esc(S.end.text)}</p></div>${card('Sua vida',line('Cargo',RANKS[S.rank])+line('Idade',age())+line('Dias',S.day)+line('Dinheiro',R(S.money+S.clean+S.stash)))}<button class="go" data-y="cartao">Compartilhar minha história</button>${storyView()}${vx('Começar outra vida','o:new')}`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(!b)return;const [k,a,n]=b.dataset.x.split(':');
 if(k==='j')jailDo(a);else if(k==='m')money(a,n);else if(k==='f')fun(a);else if(k==='s')saveCode(a);else if(k==='o'){if(a==='new'){S=null;try{localStorage.removeItem(KEY)}catch(x){}draw()}else if(a==='quit'&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Toque de novo para encerrar a história'}else other(a)}});
