/* ===== historias.js: escolhas que voltam depois e filhos que crescem ===== */
const gente=(n,f,s,g='adulto')=>({n,f,s,g});
const NPC={zefa:gente('Dona Zefa',1,4411,'velho'),biel:gente('Biel',0,902),rita:gente('Rita Prado',1,7310),vitor:gente('Seu Vitor',0,5127,'velho'),dudu:gente('DJ Dudu',0,3308,'jovem'),mendes:{...gente('Delegado Mendes',0,86),look:{cab:1,barba:1,oculos:2,roupa:6,corrente:0,cor:5}}};
/* cada passo: espera (dias), título, texto, opções [rótulo, efeitos, próximo passo, resposta] */
const HIST={
 zefa:{quem:'zefa',passos:[
  {espera:2,t:'A casa da Dona Zefa',txt:'A enchente levou tudo. Ela pede ajuda para levantar a parede.',op:[['Ajudar com R$ 500',{money:-500,resp:4,moral:6},1,'Ela chorou e te abençoou.'],['Não dá agora',{},null,'Ela entendeu, calada.']]},
  {espera:14,t:'Um prato na mesa',txt:'Dona Zefa te chama pra almoçar e conta que o neto passou numa escola técnica. Falta o material.',op:[['Pagar o material (R$ 300)',{money:-300,fam:6,resp:3},2,'“Aqui a porta é sua.”'],['Só almoçar',{stress:-10},2,'A comida estava boa demais.']]},
  {espera:20,t:'A porta dos fundos',txt:'“Meu filho, a minha casa tem uma saída que ninguém conhece. Se apertar, corre pra cá.”',op:[['Guardar o favor',{favor:1},null,'Você ganhou um esconderijo: use quando a polícia te parar.']]}]},
 biel:{quem:'biel',passos:[
  {espera:12,t:'Amigo de infância',txt:'Biel, que dividia pipa com você, voltou. Agora veste farda.',op:[['Cumprimentar',{},1,'Vocês lembraram dos velhos tempos.'],['Virar as costas',{resp:2},null,'Ele ficou olhando você ir.']]},
  {espera:18,t:'Proposta do Biel',txt:'“Posso sumir com umas folhas da mesa do delegado. Mas quero R$ 2.000.”',op:[['Pagar',{money:-2000,dossie:-30},2,'O dossiê emagreceu.'],['Recusar',{},2,'“Depois não diz que não avisei.”']]},
  {espera:25,t:'Biel em apuros',txt:'A corregedoria está atrás dele. Ele pede um lugar pra passar a noite.',op:[['Abrigar',{heat:15,resp:6,favor:1},null,'Ele ficou te devendo uma saída.'],['Fechar a porta',{dossie:20},null,'Ele falou o que sabia pra se salvar.']]}]},
 rita:{quem:'rita',passos:[
  {espera:20,t:'A repórter',txt:'Rita Prado quer gravar sobre a vida na favela.',op:[['Falar sem mostrar o rosto',{fama:8,dossie:8},1,'A reportagem foi ao ar.'],['Mandar embora',{resp:2},null,'Ela foi procurar outro.']]},
  {espera:15,t:'Segunda parte',txt:'A matéria fez barulho. Ela quer mostrar a escola sem professor e o posto sem médico.',op:[['Ajudar ela a gravar',{moral:12,resp:5,fam:5},2,'A comunidade gostou de ser ouvida.'],['Chega de câmera',{heat:-8},null,'Você sumiu do mapa dela.']]},
  {espera:20,t:'O prêmio',txt:'A série ganhou um prêmio e o posto de saúde voltou a funcionar.',op:[['Que bom',{resp:10,moral:10,fama:6},null,'Falaram bem de você até no asfalto.']]}]},
 vitor:{quem:'vitor',passos:[
  {espera:15,t:'O dono da padaria',txt:'Seu Vitor diz que reconhece você de um corre antigo.',op:[['Devolver R$ 1.000 e pedir desculpa',{money:-1000,dossie:-10},1,'Ele pegou sem sorrir.'],['Fazer cara feia',{resp:3,dossie:12},2,'Ele baixou a porta mais cedo.']]},
  {espera:22,t:'Seu Vitor lembra',txt:'“Poucos voltam pra consertar. Tenho um forno parado, quer ser sócio?”',op:[['Virar sócio (R$ 3.000)',{money:-3000,clean:4500,fam:8},null,'Negócio honesto. O dinheiro voltou limpo.'],['Deixar pra lá',{},null,'Ele desejou sorte.']]},
  {espera:30,t:'A audiência',txt:'Seu Vitor foi chamado para depor.',op:[['Pagar o advogado dele (R$ 2.500)',{money:-2500,dossie:-20},null,'Ele disse que não lembrava de nada.'],['Deixar falar',{dossie:30},null,'Ele lembrou de tudo.']]}]},
 dudu:{quem:'dudu',passos:[
  {espera:8,t:'DJ Dudu',txt:'“Tenho um beat com a sua cara. Bora gravar?”',op:[['Bancar o estúdio (R$ 800)',{money:-800,fama:6},1,'Ficou pesado.'],['Sem tempo',{},null,'Ele guardou o beat.']]},
  {espera:12,t:'Estourou',txt:'A música tocou em todos os bailes.',op:[['Cantar no baile',{fama:12,heat:10,clean:1500},2,'A favela cantou junto.'],['Só receber os direitos',{clean:900},2,'Dinheiro limpo caindo.']]},
  {espera:20,t:'A gravadora',txt:'Uma gravadora do asfalto quer contratar o Dudu e você como sócio.',op:[['Investir R$ 10.000',{money:-10000,clean:16000,fama:10},null,'Deu lucro, e tudo declarado.'],['Deixar o Dudu voar sozinho',{resp:6,fam:4},null,'Ele agradeceu no palco.']]}]}};

function efeitos(e){apply(e);if(e.moral)S.moral=clamp(S.moral+e.moral,0,100);if(e.fam)S.fam=clamp(S.fam+e.fam,0,100);if(e.dossie)S.dossie=clamp(S.dossie+e.dossie,0,100);if(e.stress)S.stress=clamp(S.stress+e.stress,0,100);if(e.fama)S.fama=clamp(S.fama+e.fama,0,100);if(e.clean)S.clean+=e.clean;if(e.favor)S.favor=(S.favor||0)+e.favor}
/* abre um capítulo por vez, no máximo um por dia */
function historiaDia(){if(S.scene)return;
 const livres=Object.keys(HIST).filter(id=>!S.hist[id]);
 if(livres.length&&S.day>5&&Object.values(S.hist).filter(h=>!h.fim).length<2&&roll(12)){const id=any(livres);S.hist[id]={i:0,em:S.day+HIST[id].passos[0].espera,diario:[]}}
 const id=Object.keys(S.hist).find(k=>!S.hist[k].fim&&S.day>=S.hist[k].em);if(!id)return;
 const h=HIST[id],p=h.passos[S.hist[id].i];
 S.scene={t:p.t,text:p.txt,p:NPC[h.quem],sub:'capítulo '+(S.hist[id].i+1)+' de '+h.passos.length,opts:p.op.map((o,k)=>[o[0],'h:'+id+':'+k])}}
function escolher(id,k){const st=S.hist[id],p=HIST[id].passos[st.i],[rotulo,e,prox,resp]=p.op[k];
 if(e.money<0&&S.money<-e.money){toast('Você não tem esse dinheiro.');return false}
 efeitos(e);st.diario.push(p.t+': '+rotulo+'. '+resp);toast(resp);
 if(prox==null)st.fim=true;else{st.i=prox;st.em=S.day+HIST[id].passos[prox].espera}return true}
const historiasView=()=>{const l=Object.entries(S.hist).filter(([,h])=>h.diario.length);return `<h2>Histórias</h2>${S.favor?card('Favores guardados',`<p>${S.favor} saída(s) de emergência.</p>`):''}${l.map(([id,h])=>`<div class="card">${who(NPC[HIST[id].quem],h.fim?'história encerrada':'continua...')}${h.diario.map(t=>`<p class="mute">${esc(t)}</p>`).join('')}</div>`).join('')||'<p class="mute">Suas escolhas vão aparecer aqui.</p>'}`};

/* ---------- filhos: cada 20 dias de jogo vale 1 ano deles ---------- */
const DIAS_ANO=20;
const anosFilho=k=>Math.floor((S.day-k.born)/DIAS_ANO);
const herdeiro=()=>S.life.kids.find(k=>k.rumo!=='estudo');
function filhosDia(){S.life.kids.forEach(k=>{if(k.born==null)k.born=S.day;
  if(k.rumo==='estudo'&&S.day%7===0){if(S.money>=200)S.money-=200;else S.fam=clamp(S.fam-3,0,100)}
  if(k.rumo==='estudo'&&!k.formou&&anosFilho(k)>=18){k.formou=1;S.fam=100;news(k.n+' se forma. Orgulho de '+S.nick+'.');if(!S.scene)S.scene={t:'Formatura',p:k,sub:'18 anos',text:`${k.n} pegou o diploma e te procurou na plateia.`,opts:[['Aplaudir','ok']]}}});
 const k=S.life.kids.find(k=>!k.rumo&&anosFilho(k)>=6);
 if(k&&!S.scene)S.scene={t:'O futuro de '+k.n,p:k,sub:anosFilho(k)+' anos',text:`Que vida você quer para ${k.f?'ela':'ele'}? Quem estuda não herda o seu nome.`,opts:[['Escola em primeiro lugar (R$ 200 por semana)','f:'+S.life.kids.indexOf(k)+':estudo'],['Um dia o nome da família é seu','f:'+S.life.kids.indexOf(k)+':nome']]}}
function rumoFilho(i,r){const k=S.life.kids[i];k.rumo=r;note(k.n+(r==='estudo'?' vai se dedicar à escola.':' cresce para levar o nome da família.'));toast('Decidido.')}
const filhosView=()=>S.life.kids.map((k,i)=>`<div class="card">${who(k,anosFilho(k)+' anos · '+(k.formou?'se formou':k.rumo==='estudo'?'estudando, fora da herança':'pode herdar'))}${anosFilho(k)>=6&&anosFilho(k)<18?vx(k.rumo==='estudo'?'Mudar: preparar para herdar':'Mudar: priorizar a escola','y:rumo:'+i+':'+(k.rumo==='estudo'?'nome':'estudo')):''}</div>`).join('');
