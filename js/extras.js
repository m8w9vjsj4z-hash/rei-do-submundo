/* ===== extras.js: casa, cartão, mochila, minijogos, ranking, saves e mais ===== */
const DIF=[['Tranquilo',8,.6],['Normal',0,1],['Brabo',-8,1.5]];
const TRACOS={leal:['Leal','nunca trai'],ganancioso:['Ganancioso','traz mais dinheiro, confiança cai'],esquentado:['Esquentado','ajuda na briga, chama polícia'],esperto:['Esperto','procura cai um pouco'],medroso:['Medroso','foge da troca de tiro']};
const ITENS={colete:['Colete','ferimentos pela metade',3500],radio:['Rádio comunicador','avisa antes da operação',900],advogado:['Advogado fixo','pena 30% menor · R$ 400 por semana',2000],olheiros:['Olheiros seus','procura cai mais rápido · R$ 300 por semana',1500],estudio:['Estúdio de música','rende dinheiro limpo toda semana',25000],escolinha:['Escolinha de futebol','moral e reputação toda semana',18000],tatuagem:['Tatuagem no rosto','estilo e reputação',600],dente:['Dente de ouro','estilo e fama',1800]};
const tem=k=>!!(S&&S.itens&&S.itens[k]);
const NOVIDADES=['Resumo do dia','Aviso de pendências na aba Hoje','Clima que muda o corre','Datas especiais no calendário','Fim de semana de baile','Três níveis de dificuldade','Traços de personalidade na quadrilha','Churrasco com a quadrilha','Colete','Rádio comunicador','Olheiros contratados','Advogado fixo','Fuga pelas vielas','Disputa de pênaltis','Sinuca apostada','Estúdio de música','Escolinha de futebol','Tatuagem','Dente de ouro','Cachorro que avisa a blitz','Ranking dos crias','Estatísticas da sua vida','Três espaços de partida','Letra grande','Vibração no celular'];

function extrasEnsure(){S.itens=S.itens||{};S.hist=S.hist||{};S.stats=S.stats||{ganho:0,presos:0,maior:S.money};S.dif=S.dif??1;S.favor=S.favor||0;S.clima=S.clima||'sol';
 S.crew.forEach(c=>c.traco=c.traco||Object.keys(TRACOS)[c.s%5])}
const fds=()=>(S.day-1)%7>=4;
const marcado=t=>navigator.vibrate&&!prefs.semVibra&&navigator.vibrate(t);
let prefs={};try{prefs=JSON.parse(localStorage.getItem('rds-prefs'))||{}}catch(e){}
const savePrefs=()=>{try{localStorage.setItem('rds-prefs',JSON.stringify(prefs))}catch(e){}document.body.classList.toggle('letrona',!!prefs.grande)};

/* foto do momento, para o resumo do dia */
const foto=()=>({d:S.day,m:S.money+S.clean+S.stash,r:S.resp,h:S.heat});
function resumo(a){const b=foto();S.stats.ganho+=Math.max(0,b.m-a.m);S.stats.maior=Math.max(S.stats.maior,b.m);S.resumo={dias:b.d-a.d,m:b.m-a.m,r:b.r-a.r,h:Math.round(b.h-a.h)}}
const sinal=(v,f)=>(v>=0?'+':'−')+(f?f(Math.abs(v)):Math.abs(Math.round(v)));
const resumoCard=()=>{const r=S.resumo;return r&&r.dias>0?card(r.dias>1?`Últimos ${r.dias} dias`:'O que mudou',`<div class="chips"><span class="chip ${r.m>=0?'ok':''}">${sinal(r.m,R)}</span><span class="chip">reputação ${sinal(r.r)}</span><span class="chip">procura ${sinal(r.h)}</span></div>`):''};

function extrasDia(){
 S.clima=any(['sol','sol','sol','nublado','chuva','calorão']);
 if(tem('olheiros'))S.heat=Math.max(0,S.heat-3);
 S.crew.forEach(c=>{if(c.traco==='leal')c.trust=Math.max(c.trust,50);if(c.order===2){if(c.traco==='ganancioso'){S.money+=40;c.trust=Math.max(0,c.trust-1)}if(c.traco==='esquentado')S.heat=Math.min(100,S.heat+2)}if(c.traco==='esperto')S.heat=Math.max(0,S.heat-.5)});
 if(S.day%7===0){if(tem('estudio'))S.clean+=1800;if(tem('escolinha')){S.moral=Math.min(100,S.moral+4);S.resp+=3}
  [['advogado',400],['olheiros',300]].forEach(([k,v])=>{if(tem(k)){if(S.money>=v)S.money-=v;else{delete S.itens[k];toast(ITENS[k][0]+' foi embora: faltou pagar.')}}})}
 datas();filhosDia();historiaDia()}
function datas(){const d=(S.day-1)%365;const x={6:['Natal','Ceia na laje com a família.',{fam:8,stress:-15}],13:['Ano Novo','Fogos, roupa branca e promessa de mudar de vida.',{stress:-20}],134:['Dia das Mães','Você apareceu com flores.',{fam:12,money:-80}],181:['São João','Quadrilha, fogueira e canjica na rua.',{stress:-12,resp:2}],290:['Dia das Crianças','Você distribuiu brinquedo na favela.',{money:-300,moral:8,resp:4}]}[d];
 if(x&&!S.scene){efeitos(x[2]);S.scene={t:x[0],text:x[1],opts:[['Seguir','ok']]}}}

/* ---------- quadrilha ---------- */
function churrasco(){if(!S.crew.length)return toast('Você ainda não tem quadrilha.');if(S.feito===S.day)return toast('Já teve churrasco hoje.');if(!pay(250))return;S.feito=S.day;S.crew.forEach(c=>c.trust=Math.min(100,c.trust+8));S.stress=Math.max(0,S.stress-10);toast('A rapaziada saiu satisfeita.')}
function baixa(como){const l=S.crew.filter(c=>c.traco!=='medroso');if(!l.length||!roll(12))return;const c=any(l);S.crew.splice(S.crew.indexOf(c),1);S.dead.push({...c,d:S.day});news(c.n+' morre '+como+'.')}
const bonusBriga=()=>S.crew.filter(c=>c.traco==='esquentado').length*6;

/* ---------- polícia: saídas extras ---------- */
function saida(k){if(k==='favor'){S.favor--;S.scene=null;toast('Você sumiu pela porta dos fundos.')}
 else if(k==='vielas'){S.scene={t:'Pelas vielas',text:'Três caminhos. Só um está com viatura.',opts:[['Escadaria','viela:0'],['Beco da feira','viela:1'],['Pelo campinho','viela:2']]};S.cerco=Math.floor(Math.random()*3)}}
function viela(i){S.scene=null;if(+i===S.cerco){S.money=Math.max(0,S.money-(S.loot||0));arrest(2)}else{up('fuga',2);apply({heat:8});toast('Caminho limpo. Você escapou.')}}

/* ---------- minijogos ---------- */
function penalti(lado){if(S.usou.penalti===S.day)return toast('Só uma disputa por dia.');S.usou.penalti=S.day;const gol=+lado!==Math.floor(Math.random()*3);if(gol){S.money+=60;S.stress=Math.max(0,S.stress-8)}toast(gol?'É gol! +R$ 60.':'O goleiro pegou.')}
function sinuca(v){v=+v;if(S.usou.sinuca===S.day)return toast('Só uma partida por dia.');if(!pay(v))return;S.usou.sinuca=S.day;const ok_=roll(40+S.sk.cabeca*.3);if(ok_)S.money+=v*2;toast(ok_?'Encaçapou a oito. +'+R(v):'Perdeu '+R(v)+'.')}
const lazerView=()=>`<h2>Lazer</h2>${card('Disputa de pênaltis',`<p class="mute">Escolha o canto. Uma vez por dia.</p><div class="grid">${['Esquerda','Meio','Direita'].map((n,i)=>vx(n,'y:pen:'+i,S.usou.penalti===S.day)).join('')}</div>`)}${card('Sinuca apostada',`<p class="mute">Cabeça alta ajuda. Uma vez por dia.</p><div class="grid">${[50,500].map(v=>vx('Apostar '+R(v),'y:sin:'+v,S.usou.sinuca===S.day)).join('')}</div>`)}`;

/* ---------- loja ---------- */
function comprar(k){const [nome,,preco]=ITENS[k];if(tem(k)||!pay(preco))return;S.itens[k]=1;if(k==='tatuagem'){S.resp+=4;S.me.look={...S.me.look,tatu:1}}if(k==='dente'){S.fama=Math.min(100,S.fama+4);S.me.look={...S.me.look,ouro:1}}toast(nome+': feito.')}
const lojaView=()=>`<h2>Loja</h2>${Object.entries(ITENS).map(([k,[n,d,p]])=>vx(`<b>${n}</b><br><span class="mute">${d}</span><br><span class="gold">${tem(k)?'é seu':R(p)}</span>`,'y:buy:'+k,tem(k))).join('')}`;

/* ---------- casa desenhada ---------- */
function casa(){const n=S.life.house,carro=S.veh.some(v=>v==='carro'||v==='luxo'),moto=S.veh.some(v=>v==='moto'||v==='esportiva'),jan=(x,y,w=18,h=18)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffe29a" stroke="#0006" stroke-width="2"/>`;
 const predio=[
  `<rect x="100" y="80" width="120" height="70" fill="#8a5a3c"/><path d="M92 82L160 52L228 82Z" fill="#5d3a28"/>${jan(114,96)}<rect x="170" y="104" width="24" height="46" fill="#3a2418"/>`,
  `<rect x="90" y="60" width="140" height="90" fill="#c0693f"/><rect x="84" y="52" width="152" height="10" fill="#8a4a2c"/>${jan(104,72)}${jan(146,72)}${jan(198,72)}${jan(104,108)}<rect x="170" y="106" width="26" height="44" fill="#3a2418"/><path d="M110 40h60l-8 12h-44z" fill="#2e86c1"/>`,
  `<rect x="96" y="26" width="128" height="124" fill="#d9d2c4"/>${[34,62,90].map(y=>jan(108,y,30,18)+jan(150,y,30,18)+jan(192,y,22,18)).join('')}<rect x="90" y="18" width="140" height="10" fill="#4cc4aa"/><rect x="148" y="118" width="26" height="32" fill="#333"/>`,
  `<rect x="60" y="62" width="180" height="88" fill="#efeae0"/><path d="M50 64L150 26L250 64Z" fill="#efc96a"/>${[76,110,170,204].map(x=>jan(x,78,24,26)).join('')}<rect x="138" y="104" width="26" height="46" fill="#5d3a28"/><ellipse cx="268" cy="166" rx="42" ry="10" fill="#3fd0e0"/><path d="M36 150q-2-40 6-60" stroke="#7a5a30" stroke-width="6" fill="none"/><circle cx="42" cy="86" r="20" fill="#2f8f56"/>`][n];
 return `<svg class="casa" viewBox="0 0 320 190" role="img" aria-label="${HOUSES[n][0]}"><rect width="320" height="190" fill="${S.clima==='chuva'?'#27343c':S.clima==='nublado'?'#3a4a55':'#2b5876'}"/><circle cx="282" cy="30" r="16" fill="${S.clima==='chuva'||S.clima==='nublado'?'#8899a4':'#ffd76a'}"/>${S.clima==='chuva'?'<path d="M20 20l-8 24M70 10l-8 24M130 24l-8 24M200 8l-8 24M250 30l-8 24M305 70l-8 24" stroke="#9fd0ff" stroke-width="2"/>':''}<rect y="150" width="320" height="40" fill="#4a4038"/>${predio}
 ${carro?`<g transform="translate(14 142)"><path d="M0 26q6-6 14-7l10-13h30l12 13q14 1 14 9v4H0z" fill="${S.veh.includes('luxo')?'#efc96a':'#c0392b'}"/><circle cx="17" cy="33" r="7" fill="#111"/><circle cx="62" cy="33" r="7" fill="#111"/></g>`:''}
 ${moto?'<g transform="translate(104 150)" fill="none" stroke="#111" stroke-width="4"><circle cx="8" cy="24" r="8"/><circle cx="40" cy="24" r="8"/><path d="M8 24l10-14h14l8 14M20 10l6 14"/></g>':''}
 ${S.dog?'<g transform="translate(176 154)" fill="#d99a4e"><ellipse cx="14" cy="16" rx="13" ry="8"/><circle cx="28" cy="8" r="7"/><path d="M5 20v12M13 22v10M22 20v12M2 14l-5-8" stroke="#d99a4e" stroke-width="3"/></g>':''}</svg>`}
const familia=()=>{const l=[S.mom,S.sis,S.uncle,S.life.love,...S.life.kids].filter(Boolean);return card('Sua gente',`<div class="chips">${l.map(p=>`<div class="stat">${face(p)}<span class="mute">${esc(p.n.split(' ')[0])}</span></div>`).join('')}</div>`)};

/* ---------- ranking, números, álbum ---------- */
function rankingView(){const eu={p:S.me,n:S.nick,v:Math.round(S.resp+S.fama+S.turf*40+S.rank*30),eu:1};const l=[eu,...S.rivals.map((r,i)=>({p:r,n:r.n,v:240+i*130+Math.floor(S.day/4)})),{p:S.chief,n:S.chief.n,v:200}].sort((a,b)=>b.v-a.v);
 return `<h2>Ranking dos crias</h2>${l.map((x,i)=>`<div class="card ${x.eu?'scene':''}">${who({...x.p,n:(i+1)+'º '+x.n},x.v+' pontos')}</div>`).join('')}`}
const numerosView=()=>`<h2>Sua vida em números</h2>${card('Desde o começo',line('Dias',S.day)+line('Ganhos ao passar os dias',R(S.stats.ganho))+line('Maior fortuna',R(S.stats.maior=Math.max(S.stats.maior,S.money+S.clean+S.stash)))+line('Corres que deram certo',S.cnt.crime)+line('Rivais derrotados',S.cnt.rival)+line('Vezes preso',S.stats.presos)+line('Dificuldade',DIF[S.dif][0]))}
<h2>Os que caíram</h2>${S.dead.length?`<div class="chips">${S.dead.map(d=>`<div class="stat caido">${face({...d,s:d.s??d.n.length*97})}<b>${esc(d.n)}</b><br><span class="mute">dia ${d.d}</span></div>`).join('')}</div>`:'<p class="mute">Ninguém. Que continue assim.</p>'}`;

/* ---------- cartão para compartilhar ---------- */
function cartao(){const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d'),img=new Image();
 const txt=(t,y,s,cor,fonte='Anton,Impact,sans-serif')=>{x.fillStyle=cor;x.font=`${s}px ${fonte}`;x.textAlign='center';x.fillText(t,540,y,980)};
 img.onload=()=>{x.fillStyle='#0c1112';x.fillRect(0,0,1080,1350);x.fillStyle='#172022';x.fillRect(270,190,540,540);x.drawImage(img,270,190,540,540);
  txt('REI DO SUBMUNDO',130,80,'#4cc4aa');txt((S.nick+(S.nickname?', '+S.nickname:'')).toUpperCase(),840,86,'#f4ecde');txt(RANKS[S.rank]+' · '+FAV[S.fav][0],910,42,'#a6b4b3','sans-serif');
  txt(R(S.money+S.clean+S.stash),1030,100,'#efc96a');txt(`${age()} anos · dia ${S.day} · ${S.life.gen}ª geração`,1100,40,'#f4ecde','sans-serif');txt(`${S.ach.length} conquistas · reputação ${S.resp}`,1160,40,'#f4ecde','sans-serif');txt(S.end?S.end.title:'A história continua',1260,56,'#4cc4aa');
  c.toBlob(async b=>{const f=new File([b],'minha-vida-de-cria.png',{type:'image/png'});
   if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){}}
   const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast('Cartão baixado.')})};
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(face(S.me,false,'xmlns="http://www.w3.org/2000/svg" width="540" height="540"'))}

/* ---------- três espaços de partida e ajustes ---------- */
const lerEspaco=i=>{try{return JSON.parse(localStorage.getItem(KEY+'-espaco'+i))}catch(e){return null}};
function espaco(acao,i){if(acao==='grava'){try{localStorage.setItem(KEY+'-espaco'+i,JSON.stringify(S));toast('Guardado no espaço '+i+'.')}catch(e){toast('Sem espaço no aparelho.')}}
 else{const o=lerEspaco(i);if(!o)return toast('Espaço vazio.');S=o;tab='hoje';sub=null;toast('Partida carregada.')}}
const ajustesView=()=>`<h2>Ajustes</h2>${[1,2,3].map(i=>{const o=lerEspaco(i);return card('Espaço '+i,`<p class="mute">${o?esc(o.nick)+' · dia '+o.day:'vazio'}</p><div class="grid">${vx('Guardar aqui','y:grava:'+i)}${vx('Carregar','y:carrega:'+i,!o)}</div>`)}).join('')}
${vx('Letra grande: '+(prefs.grande?'ligada':'desligada'),'y:pref:grande')}${vx('Vibração: '+(prefs.semVibra?'desligada':'ligada'),'y:pref:semVibra')}<h2>Novidades</h2><div class="chips">${NOVIDADES.map(n=>`<span class="chip">${n}</span>`).join('')}</div>`;

APPS.push(['loja','Loja',lojaView],['lazer','Lazer',lazerView],['hist','Histórias',historiasView],['ranking','Ranking',rankingView],['numeros','Números',numerosView],['ajustes','Ajustes',ajustesView]);

document.addEventListener('click',e=>{const b=e.target.closest('[data-y]')||e.target.closest('[data-x^="y:"]');if(!b)return;const [k,a,c]=(b.dataset.y||b.dataset.x.slice(2)).split(':');
 if(k==='cartao')return cartao();
 if(k==='rumo')rumoFilho(+a,c);else if(k==='pen')penalti(a);else if(k==='sin')sinuca(a);else if(k==='buy')comprar(a);else if(k==='churras')churrasco();else if(k==='grava'||k==='carrega')espaco(k,a);
 else if(k==='pref'){prefs[a]=!prefs[a];savePrefs()}else if(k==='dif'){pick.dif=+a}
 if(S)save();draw()});

savePrefs();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
draw();
