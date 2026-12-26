/* ===== rosto.js: aparência das pessoas (SVG desenhado a partir de um número) ===== */
const PELE=['#4a2c1d','#633c28','#7f5036','#9c6844','#b8855c','#d0a078','#e6bd98'];
const COR=[['Preto','#15100d'],['Castanho','#3a2416'],['Ruivo','#8a3b1c'],['Loiro','#b8893a'],['Nevou','#efe6c8'],['Grisalho','#8d8d8d']];
const CAB_M=['Raspado','Degradê','Risquinho','Black power','Cacheado','Dreads','Trança nagô','Careca','Boné aba reta','Bucket'];
const CAB_F=['Liso longo','Cacheado','Tranças','Coque','Curto','Rabo de cavalo'];
const BARBA=['Sem barba','Bigodinho','Cavanhaque','Barba cheia'];
const OCULOS=['Sem óculos','Juliet','De grau'];
const CORRENTE=['Sem corrente','Prata','Ouro','Ouro grossa'];
const ROUPA=[['Vermelha','#c0392b'],['Azul','#2e86c1'],['Verde','#27ae60'],['Roxa','#8e44ad'],['Amarela','#d4a017'],['Branca','#eeeeee'],['Preta','#222b36'],['Listrada','#b3262e']];

/* gerador com semente: o mesmo número sempre dá a mesma pessoa */
function sorteio(seed){let a=(seed+1)>>>0;return n=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return Math.floor(((t^t>>>14)>>>0)/4294967296*n)}}

/* traços de uma pessoa: sorteio + idade + o que o jogador escolheu (p.look) */
function tracos(p){const r=sorteio(p.s),f=!!p.f,g=p.g||'jovem';
 const t={pele:r(PELE.length),cab:r(f?CAB_F.length:CAB_M.length),cor:[0,0,0,0,1,1,1,2,3][r(9)],barba:[0,0,0,1,2,3][r(6)],oculos:[0,0,0,0,0,1,2][r(7)],corrente:[0,0,0,1,2][r(5)],roupa:r(ROUPA.length),fundo:r(5),olho:r(3),boca:r(3),rosto:r(3),brinco:r(f?2:6)===0,cicatriz:r(10)===0};
 if(!f&&r(8)===0)t.cor=4;                          /* nevou */
 if(p.pele!=null)t.pele=p.pele;
 Object.entries(p.look||{}).forEach(([k,v])=>{if(v!=null)t[k]=v});
 if(g==='velho'){t.cor=5;t.oculos=t.oculos||2;t.corrente=Math.min(t.corrente,1)}
 if(g==='crianca'||g==='bebe'){Object.assign(t,{barba:0,oculos:0,corrente:0,cicatriz:false,brinco:false,cor:t.cor>2?1:t.cor,cab:g==='bebe'?(f?4:0):(f?[1,2,4,5][t.cab%4]:[0,1,4][t.cab%3])})}
 if(f)t.barba=0;
 return t}

function cabelo(t,f,c,roupa){
 const q=(d,x='')=>`<path d="${d}" fill="${c}"${x}/>`;
 const bolas=l=>l.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
 const fios=(l,w)=>`<g stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none">${l.map(d=>`<path d="${d}"/>`).join('')}</g>`;
 const topo='M19 24Q19 12 32 12T45 24Q39 18 32 18T19 24Z';
 if(f)return [
  [q('M14 46Q9 8 32 9T50 46L43 44Q47 24 40 21Q28 24 21 20Q17 30 21 44Z'),''],
  [bolas([[17,26,8],[18,38,7],[22,16,9],[32,12,10],[42,16,9],[47,26,8],[46,38,7]]),q('M19 24Q22 14 32 15T45 24Q38 19 32 20T19 24Z')],
  [fios(['M19 22Q14 36 16 56','M22 20Q19 34 21 52','M45 22Q50 36 48 56','M42 20Q45 34 43 52'],3.4),q(topo)],
  [bolas([[32,9,8]]),q(topo)],
  [q('M17 36Q13 10 32 11T47 36L43 33Q45 20 36 19Q26 24 21 22L20 34Z'),''],
  [q('M44 16Q58 18 52 44Q50 30 43 25Z'),q(topo)]][t.cab%CAB_F.length];
 const casca=(o,d='M19 24Q19 13 32 13T45 24Q39 19 32 19T19 24Z')=>q(d,` opacity="${o}"`);
 return [
  ['',casca(.55)],
  ['',casca(.3,'M18.5 29Q17 12 32 12T45.500 29L43 22Q38 18 32 18T21 22Z')+q('M21 20Q21 9 34 10T43 20Q38 16 32 16T21 20Z')],
  ['',casca(.85)+'<path d="M21 21l8-5M22.500 24l4-3" stroke="#e8c4a0" stroke-width="1" fill="none"/>'],
  [bolas([[32,17,15],[19,23,6],[45,23,6]]),q('M20 23Q24 15 32 16T44 23Q38 20 32 20T20 23Z')],
  ['',bolas([[22,19,5],[27,14,6],[34,13,6],[40,16,5.500],[44,21,4],[20,23,3.500]])],
  [fios(['M21 19Q15 28 16 40','M24 17Q20 28 21 36','M43 19Q49 28 48 40','M40 17Q44 28 43 36'],3.6),q(topo)+fios(['M26 15l-2 6','M32 13v7','M38 15l2 6'],3)],
  ['',casca(.35)+fios(['M22 21Q23 13 28 12','M27 19Q28 13 31 12','M33 12Q36 13 37 19','M37 12Q42 14 42 21'],2)],
  ['','<path d="M25 17q5-3 11-1" stroke="#ffffff33" stroke-width="2" fill="none"/>'],
  ['',`<path d="M18 23Q18 8 32 8T46 23Z" fill="${roupa}" stroke="#0004"/><rect x="28" y="19" width="26" height="4.500" rx="2" fill="${roupa}" stroke="#0006"/>`],
  ['',`<path d="M21 20Q21 9 32 9T43 20Z" fill="${roupa}" stroke="#0004"/><path d="M14 25Q20 17 32 17T50 25Q40 21 32 21T14 25Z" fill="${roupa}" stroke="#0006"/>`]][t.cab%CAB_M.length]}

/* pos = atributos para encaixar o rosto dentro de outro desenho (sem fundo) */
function face(p,grande,pos){
 const t=tracos(p),f=!!p.f,g=p.g||'jovem',kid=g==='crianca'||g==='bebe';
 const pele=PELE[t.pele],c=COR[t.cor][1],roupa=ROUPA[t.roupa][1],fundo=['#3a1620','#122c3a','#173524','#2d1d3d','#38301a'][t.fundo];
 const rx=kid?13.5:[12,13,14][t.rosto],ry=kid?13.5:[15.5,15,14][t.rosto];
 const [atras,frente]=cabelo(t,f,c,roupa);
 const ouro=['','#cfd6da','#efc96a','#efc96a'][t.corrente];
 const barba=['',`<path d="M26 35Q29 33.500 32 35Q35 33.500 38 35" stroke="${c}" stroke-width="1.500" fill="none"/>`,
  `<path d="M26 35q6-3 12 0" stroke="${c}" stroke-width="1.500" fill="none"/><path d="M27 41Q32 40 37 41Q35 46 32 46T27 41Z" fill="${c}"/>`,
  `<path d="M19.500 30Q20 46 32 46T44.500 30Q42 36 38 34.500Q32 32 26 34.500Q22 36 19.500 30Z" fill="${c}" opacity=".92"/><path d="M28 37.500Q32 40 36 37.500" stroke="#d9a48c" stroke-width="1.300" fill="none"/>`][t.barba];
 const boca={bravo:'M28 40q4-2.500 8 0',manso:'M27.500 37.500q4.500 4.500 9 0',marrento:'M28 39q5 .5 8.500-2.500'}[p.hum]||['M28 38Q32 40.500 36 38','M28 38.500H36','M28 38Q33 40 36.500 36.500'][t.boca];
 const oculos=['',`<path d="M19 27Q32 24 45 27Q45 33 39 33Q34 33 32 29Q30 33 25 33Q19 33 19 27Z" fill="#3fd0e0" stroke="#d9dde0" stroke-width="1.200"/><path d="M23 28l4 0M36 28l4 0" stroke="#fff" stroke-width="1"/>`,
  `<g fill="none" stroke="#1b1b1b" stroke-width="1.300"><rect x="22" y="26" width="8.500" height="6.500" rx="2"/><rect x="33.500" y="26" width="8.500" height="6.500" rx="2"/><path d="M30.500 28h3"/></g>`][t.oculos];
 return `<svg ${pos||`class="av${grande?' gr':''}"`} viewBox="0 0 64 64" aria-hidden="true">${pos?'':`<rect width="64" height="64" fill="${fundo}"/><circle cx="32" cy="26" r="28" fill="#fff" opacity=".07"/><circle cx="32" cy="26" r="20" fill="#fff" opacity=".07"/><path d="M44 0h20v30z" fill="#ffc53d" opacity=".12"/>`}${atras}
 <path d="M${kid?14:8} 64Q${kid?16:10} 46 32 46T${kid?50:56} 64Z" fill="${roupa}" stroke="#12090a" stroke-width="1.100"/>${t.roupa===7?'<path d="M20 49v15M28 46.500v17.500M36 46.500v17.500M44 49v15" stroke="#fff" stroke-width="3" opacity=".8"/>':''}
 <path d="M32 46Q${kid?48:54} 46 ${kid?50:56} 64H38Z" fill="#000" opacity=".24"/><path d="M14 62Q16 49 27 47" stroke="#fff" stroke-width="1.6" opacity=".3" fill="none"/><path d="M19 64q1-7 4-10M45 64q-1-7-4-10" stroke="#000" opacity=".25" fill="none"/>
 <rect x="27" y="39" width="10" height="10" fill="${pele}"/><path d="M27 43q5 4 10 0v3q-5 3-10 0z" fill="#0002"/>
 <path d="M25 46q7 6 14 0" stroke="#000" stroke-width="2.200" opacity=".3" fill="none"/>
 ${ouro?`<path d="M25 47Q32 ${t.corrente===3?62:58} 39 47" stroke="${ouro}" stroke-width="${t.corrente===3?3.4:1.8}" fill="none"/>${t.corrente===3?`<circle cx="32" cy="55" r="3" fill="${ouro}" stroke="#8a6a1f"/>`:''}`:''}
 <ellipse cx="${32-rx}" cy="30" rx="2.400" ry="3.500" fill="${pele}"/><ellipse cx="${32+rx}" cy="30" rx="2.400" ry="3.500" fill="${pele}"/><path d="${queixo(rx,ry,kid?0:p.s%4)}" fill="${pele}" stroke="#1a0d08" stroke-width="1.100" stroke-linejoin="round"/>
 <path d="M32 ${29-ry}C${32+rx*1.3} ${29-ry} ${32+rx*1.3} ${29+ry} 32 ${29+ry}C${32+rx*.7} ${29+ry*.5} ${32+rx*.8} ${29-ry*.5} 32 ${29-ry}Z" fill="#3a0f05" opacity=".2"/><ellipse cx="27" cy="21" rx="5" ry="3" fill="#fff" opacity=".13"/><ellipse cx="24" cy="33" rx="3" ry="1.800" fill="#fff" opacity=".12"/><ellipse cx="${32-rx}" cy="30" rx="1" ry="1.800" fill="#000" opacity=".2"/><ellipse cx="${32+rx}" cy="30" rx="1" ry="1.800" fill="#000" opacity=".25"/>
 ${t.brinco?`<circle cx="${32-rx}" cy="34" r="1.400" fill="#efc96a"/>`:''}${barba}
 <path d="${({bravo:'M23 23.500l7.500 2.500M41 23.500l-7.500 2.500',manso:'M23 25.500q3.500-3 7-2M34 23.500q3.500-1 7 2',marrento:'M23 25h7M34 23.500q3-2.500 7 0'})[p.hum]||`M23 25q4-${t.olho===2?1:2.5} 7 0M34 25q3-${t.olho===2?1:2.5} 7 0`}" stroke="${t.cor===4?'#3a2416':c}" stroke-width="${f?1.3:2}" stroke-linecap="round" fill="none"/>
 ${[22,32].map((_,i)=>{const x=i?37:27;return `<ellipse cx="${x}" cy="29" rx="${kid?3:2.700}" ry="${kid?2.4:[2,1.5,1.3][t.olho]}" fill="#f5efe6"/><circle cx="${x}" cy="29" r="${kid?1.9:1.500}" fill="#150d08"/>${f&&!kid?`<path d="M${x-3} 27.500q3-2 6 0" stroke="#150d08" stroke-width="1" fill="none"/>`:''}`}).join('')}
 <path d="M24 27.500q3-1.800 6 0M34 27.500q3-1.800 6 0" stroke="#2a120a" stroke-width=".9" opacity=".7" fill="none"/><circle cx="27.600" cy="28.400" r=".55" fill="#fff"/><circle cx="37.600" cy="28.400" r=".55" fill="#fff"/>
 <path d="M32 30l-1.800 4h3.400" stroke="#0005" stroke-width="1.200" fill="none"/>
 <path d="${boca}" stroke="${f&&!kid?'#8e2f45':'#3a1a14'}" stroke-width="${f&&!kid?2.200:1.600}" fill="none" stroke-linecap="round"/>
 <path d="M29 40.800q3 1.200 6 0" stroke="#fff" stroke-width="1" opacity=".22" fill="none"/>
 ${g==='velho'||p.olheira?'<path d="M24 32.500q3 1.500 6 0M34 32.500q3 1.500 6 0" stroke="#0004" fill="none"/>':''}${g==='velho'?'<path d="M25 21h14M26 34l-2 4M38 34l2 4" stroke="#0003" fill="none"/>':''}
 ${t.ouro?'<rect x="32.500" y="37.500" width="2.600" height="2.400" fill="#ffd34d"/>':''}${t.tatu?'<path d="M22 33l1.500 3 3 .4-2.2 2 .6 3-2.9-1.5-2.9 1.5.6-3" fill="#1d3a4a" opacity=".8"/>':''}${t.cicatriz?'<path d="M40 31l4 7" stroke="#e7b9a8" stroke-width="1.200"/>':''}${frente}${oculos}
 ${p.ferido?'<g transform="rotate(-20 40 21)"><rect x="35" y="19" width="11" height="4.500" rx="2" fill="#e8d5b5"/></g>':''}</svg>`}

/* idade, parentesco e estado do personagem. Também atualiza partidas antigas. */
function vestir(){if(!S)return;
 const eu=S.me;if(eu.pele==null)eu.pele=tracos(eu).pele;
 const parente=(p,g)=>{if(!p)return;p.g=g;if(p.pele==null)p.pele=clamp(eu.pele+(p.s%3)-1,0,PELE.length-1)};
 parente(S.mom,'adulto');parente(S.sis,'jovem');parente(S.uncle,'adulto');
 S.chief.g='adulto';S.chief.hum='marrento';(S.rivals||[]).forEach(r=>{r.g='adulto';r.hum='bravo'});[S.mom,S.sis].forEach(x=>{if(x)x.hum='manso'});
 if(S.life)S.life.kids.forEach(k=>{if(k.born==null)k.born=S.day;const a=(S.day-k.born)/20;parente(k,a<2?'bebe':a<13?'crianca':'jovem')});
 /* o seu rosto acompanha a vida: idade, estresse, machucado */
 const anos=typeof age==='function'?age():18;eu.g=anos>=55?'velho':anos>=30?'adulto':'jovem';
 eu.olheira=S.stress>=70;eu.ferido=S.hp!=null&&S.hp<60}

/* botões de personalização: serve na criação e no celular */
const PARTES=[['pele','Pele',PELE.map((_,i)=>'Tom '+(i+1))],['cab','Cabelo',CAB_M],['cor','Cor do cabelo',COR.map(x=>x[0])],['barba','Barba',BARBA],['oculos','Óculos',OCULOS],['corrente','Corrente',CORRENTE],['roupa','Camisa',ROUPA.map(x=>x[0])]];
const partes=p=>p.f?PARTES.filter(x=>x[0]!=='barba').map(x=>x[0]==='cab'?['cab','Cabelo',CAB_F]:x):PARTES;
const editor=p=>{const t=tracos(p);return `<div class="grid">${partes(p).map(([k,nome,l])=>`<button data-a="look" data-v="${k}"><span class="mute">${nome}</span><br><b>${l[t[k]%l.length]}</b></button>`).join('')}</div>`};
function trocar(p,k){const l=partes(p).find(x=>x[0]===k)[2],v=(tracos(p)[k]+1)%l.length;p.look={...p.look,[k]:v};if(k==='pele')p.pele=v}

function queixo(rx,ry,f){const t=29-ry,b=29+ry,[w,q]=[[.95,.62],[.8,.35],[1,.9],[.7,.5]][f];
 return `M32 ${t}C${32+rx*1.25} ${t} ${32+rx*1.1} ${29+ry*.35} ${32+rx*w*.8} ${29+ry*.6}Q${32+rx*q*.6} ${b+1} 32 ${b+1}Q${32-rx*q*.6} ${b+1} ${32-rx*w*.8} ${29+ry*.6}C${32-rx*1.1} ${29+ry*.35} ${32-rx*1.25} ${t} 32 ${t}Z`}
