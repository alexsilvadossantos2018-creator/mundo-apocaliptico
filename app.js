// Mundo Apocalíptico — Episódio 1 em código (canvas pixel art, sem imagens externas)
// Linha do tempo: mesmas frases e durações da narração do vídeo (voz grossa).
const FRASES = [
["Às 19h07, o mundo apagou. E o meu celular mostrou uma mensagem de amanhã.",6.50,1],
["Rafael estava fechando a oficina quando a luz piscou três vezes e morreu.",5.53,1],
["Não foi só a oficina. A rua inteira. A cidade inteira.",4.35,1],
["Ele olhou o celular: sem sinal, bateria cheia, e uma mensagem de amanhã: Não bebam da fonte.",9.17,1],
["Na praça, o relógio tinha parado às 19h07.",4.07,1],
["Um carro novo, com o dono desesperado girando a chave, não dava nem sinal.",5.20,1],
["Rafael, eletricista, abriu o capô e entendeu: não era bateria.",5.55,1],
["Era como se a eletricidade tivesse esquecido como funcionar.",4.38,1],
["Foi quando um senhor caiu no escuro, tropeçando no meio-fio.",4.18,2],
["Mara, técnica de enfermagem, ajoelhou do lado dele com a lanterna: respiração, pulso, calma.",9.18,2],
["Ele tá vivo. Só desmaiou de susto.",2.94,2],
["Alice, de 8 anos, encostou o ouvido na parede: Tem água correndo atrás daqui. Muita água.",9.04,2],
["Seu Otávio, 72 anos, sentou no banco com um rádio antigo de pilha.",7.48,3],
["Esse aqui é do meu tempo. Esse não precisa de torre.",3.22,3],
["Ele girou o dial. Chiado.",2.92,3],
["Uma voz de mulher, cansada: Praça central. Repito: praça central. Não bebam da fonte.",10.42,3],
["Todo mundo olhou para a fonte no meio da praça.",3.69,3],
["Um homem estava debruçado nela, bebendo com as duas mãos.",7.28,3],
["Dona Lúcia apertou a bolsa de sementes: Isso não é presente. Isso é isca.",9.03,3],
["O homem levantou a cabeça, sorriu para o grupo, e caiu de lado, sem barulho.",5.54,3],
["Mara correu. Rafael segurou Alice. O rádio tinha morrido.",7.49,4],
["Só então Enzo, de 11 anos, abriu o caderno com a mão tremendo.",5.32,4],
["Desenhado naquela manhã, antes do apagão: a praça, o grupo, a fonte, e um homem caído.",9.88,4],
["Eu desenhei isso hoje cedo. Eu não sei por quê.",4.15,4],
["No céu, a aurora verde pulsou uma vez, como um coração.",4.45,4],
["Querem a próxima parte?",1.74,4],
];
const CENAS={1:"Cena 1 · O apagão",2:"Cena 2 · Mara e Alice",3:"Cena 3 · O rádio e a fonte",4:"Cena 4 · O desenho do Enzo"};
const TOTAL=FRASES.reduce((a,f)=>a+f[1],0);
const cv=document.getElementById('screen'),ctx=cv.getContext('2d');
ctx.imageSmoothingEnabled=false;
const sub=document.getElementById('subtitle'),label=document.getElementById('sceneLabel'),
bar=document.getElementById('bar'),clock=document.getElementById('clock'),
playBtn=document.getElementById('playBtn'),voiceBtn=document.getElementById('voiceBtn'),
speedSel=document.getElementById('speed');
let playing=false,t0=0,elapsed=0,lastIdx=-1,voice=true;
const audio=document.getElementById('narracao');
const fmt=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
clock.textContent=`0:00 / ${fmt(TOTAL)}`;

// ---------- desenho pixel art ----------
const P=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x|0,y|0,w,h)};
// sprite simples 12x20 a partir de mapa de caracteres
function sprite(map,x,y,pal,s=3){map.forEach((row,j)=>{[...row].forEach((ch,i)=>{if(pal[ch])P(x+i*s,y+j*s,s,s,pal[ch])})})}
const PERSON=[
"....hhhh....","...hhhhhh...","...ssssss...","...se sse...".replace(/ /g,'s'),
"....ssss....","..cccccccc..",".cccccccccc.",".sccccccccs.",".sccccccccs.",
"..pppppppp..","..ppp..ppp..","..ppp..ppp..","..ppp..ppp..","..bbb..bbb.."];
function person(x,y,skin,hair,shirt,pants,bob=0,s=3){
 sprite(PERSON,x,y+bob,{h:hair,s:skin,e:'#111',c:shirt,p:pants,b:'#222'},s)}
function sky(t){
 const g=ctx.createLinearGradient(0,0,0,300);g.addColorStop(0,'#06121f');g.addColorStop(.7,'#12303a');g.addColorStop(1,'#3a2b1e');
 ctx.fillStyle=g;ctx.fillRect(0,0,270,480);
 // aurora verde pulsante
 for(let i=0;i<5;i++){ctx.globalAlpha=.16+.12*Math.sin(t/700+i);
  ctx.fillStyle='#39ff88';ctx.beginPath();
  for(let x=0;x<=270;x+=10)ctx.lineTo(x,34+i*13+Math.sin(x/38+t/900+i)*10);
  ctx.lineTo(270,0);ctx.lineTo(0,0);ctx.fill()}
 ctx.globalAlpha=1;
 // estrelas
 ctx.fillStyle='#cfe8ff';for(let i=0;i<40;i++)ctx.fillRect((i*67)%270,(i*41)%150,2,2);
}
function buildings(){
 const b=[[0,150,46,180],[42,120,38,210],[196,132,40,198],[232,158,38,172]];
 b.forEach(([x,y,w,h])=>{P(x,y,w,h,'#101820');
  for(let wy=y+12;wy<y+h-12;wy+=18)for(let wx=x+6;wx<x+w-8;wx+=14)
   P(wx,wy,7,9,((wx+wy)%5===0)?'#ffd76a':'#1d2b36')});
}
function plaza(){
 P(0,330,270,150,'#20241f');P(0,330,270,6,'#39412f');
 for(let i=0;i<8;i++)P(i*36,392,22,4,'#2c332a');
}
function fountain(t,manDown=false){
 P(96,318,78,12,'#4a5a63');P(104,330,62,26,'#33424b');
 P(128,282,14,38,'#4a5a63');P(116,272,38,12,'#5b6f7a');
 ctx.fillStyle='#57c8ff';for(let i=0;i<7;i++){const a=t/300+i;
  ctx.fillRect(132+Math.sin(a)*16,286+((t/12+i*9)%34),3,5)}
 P(104,322,62,5,'#2e7fa8');
 if(manDown){P(70,352,44,10,'#7a4a2b');P(58,348,13,13,'#e8b88a')} // homem caído
}
function clockTower(){
 P(112,150,46,182,'#26313a');P(106,138,58,14,'#18222a');
 ctx.fillStyle='#e8e0c8';ctx.beginPath();ctx.arc(135,182,19,0,7);ctx.fill();
 ctx.strokeStyle='#111';ctx.lineWidth=3;ctx.beginPath();
 ctx.moveTo(135,182);ctx.lineTo(135,168);ctx.moveTo(135,182);ctx.lineTo(145,186);ctx.stroke();
}
function car(){
 P(26,356,86,24,'#7a1f1f');P(42,338,50,20,'#932626');P(48,342,16,12,'#9fd8e8');P(68,342,16,12,'#9fd8e8');
 P(38,376,16,16,'#111');P(86,376,16,16,'#111');P(104,362,8,6,'#555');
}
function radio(x,y,t,glow=true){
 P(x,y,34,22,'#5b3a1e');P(x+4,y+4,16,14,'#2b1c0e');
 if(glow){ctx.globalAlpha=.5+.4*Math.sin(t/180);P(x+23,y+5,7,7,'#39ff88');ctx.globalAlpha=1}
 ctx.strokeStyle='#aaa';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+30,y);ctx.lineTo(x+46,y-26);ctx.stroke();
}
function draw(t,scene,idx){
 sky(t);buildings();
 if(scene===1){clockTower();plaza();car();
  const bob=Math.round(Math.sin(t/260)*2);
  person(150,338,'#c98a5a','#1a1a1a','#2456a8','#26303a',bob); // Rafael
  P(178,366+bob,8,12,'#cfe8ff'); // celular aceso
  if(idx>=3){P(168,318,86,26,'#fff');ctx.fillStyle='#111';ctx.font='bold 9px monospace';
   ctx.fillText('NÃO BEBAM',176,330);ctx.fillText('DA FONTE',176,341)}}
 if(scene===2){plaza();P(196,210,74,140,'#2c2c34'); // parede
  for(let i=0;i<5;i++)P(206,232+i*22,54,3,'#3d3d48');
  P(70,368,52,11,'#6b6b7a');P(56,364,14,14,'#e8b88a'); // senhor caído
  person(96,318,'#8a5a3b','#111','#e8e8f0','#2456a8',Math.round(Math.sin(t/300)*1)); // Mara
  P(128,346,10,6,'#ff5a5a');
  ctx.globalAlpha=.25;ctx.fillStyle='#ffe9a8';ctx.beginPath();
  ctx.moveTo(120,350);ctx.lineTo(66,392);ctx.lineTo(120,392);ctx.fill();ctx.globalAlpha=1;
  person(176,344,'#e8b88a','#3a2410','#e86aa8','#5b3a8a',0,2); // Alice na parede
  ctx.fillStyle='#57c8ff';for(let i=0;i<4;i++)ctx.fillRect(214,300+((t/14+i*16)%46),3,6)}
 if(scene===3){plaza();fountain(t,idx>=19);
  P(28,356,64,10,'#4a3520');P(34,366,8,20,'#332412');P(78,366,8,20,'#332412'); // banco
  person(42,306,'#e8b88a','#ddd','#5b6b4a','#3a3a3a',0); // Seu Otávio
  P(40,300,38,7,'#7a5a2b'); // chapéu
  radio(84,338,t,idx>=14&&idx<20);
  person(196,330,'#c98a5a','#444','#7a2b6b','#26303a',Math.round(Math.sin(t/280)*2)); // Dona Lúcia
  P(222,360,14,16,'#c9a84c'); // bolsa de sementes
  if(idx>=15&&idx<20){ctx.fillStyle='#7dff9a';ctx.font='bold 10px monospace';
   ctx.fillText('♪ chiado… voz no rádio ♪',52,120)}}
 if(scene===4){plaza();fountain(t,true);
  person(34,330,'#c98a5a','#1a1a1a','#2456a8','#26303a',0); // Rafael
  person(76,334,'#8a5a3b','#111','#e8e8f0','#2456a8',0); // Mara
  person(196,330,'#e8b88a','#ddd','#5b6b4a','#3a3a3a',0); // Otávio
  const shake=idx>=21?Math.round(Math.sin(t/60)*1):0;
  person(122+shake,344,'#e8b88a','#241408','#2b8a4a','#26303a',0,2); // Enzo
  P(108+shake,386,54,40,'#f2ead8');P(133+shake,386,3,40,'#c9bfa8'); // caderno
  ctx.strokeStyle='#335';ctx.lineWidth=2;ctx.strokeRect(116+shake,394,16,12);
  ctx.beginPath();ctx.arc(148+shake,402,7,0,7);ctx.stroke();
  P(116+shake,416,34,3,'#335');
  if(idx===25){ctx.fillStyle='#7dff9a';ctx.font='bold 15px monospace';
   ctx.fillText('QUEREM A',84,110);ctx.fillText('PRÓXIMA PARTE?',58,132)}}
 // vinheta
 ctx.strokeStyle='#0008';ctx.lineWidth=10;ctx.strokeRect(0,0,270,480);
}

// ---------- reprodução sincronizada ----------
function idxAt(sec){let a=0;for(let i=0;i<FRASES.length;i++){a+=FRASES[i][1];if(sec<a)return i}return FRASES.length-1}
function speak(text){if(!voice||!audio.error||!('speechSynthesis' in window))return; // fallback só se narracao.mp3 falhar
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);
 u.lang='pt-BR';u.pitch=.55;u.rate=1.02;
 const v=speechSynthesis.getVoices().find(v=>v.lang&&v.lang.startsWith('pt'));
 if(v)u.voice=v;speechSynthesis.speak(u)}
function frame(now){
 if(playing)elapsed=voice?Math.min(TOTAL,audio.currentTime):Math.min(TOTAL,(now-t0)/1000*Number(speedSel.value)+elapsed0);
 const idx=idxAt(elapsed),f=FRASES[idx];
 if(idx!==lastIdx){lastIdx=idx;sub.textContent=f[0];label.textContent=CENAS[f[2]];
  if(playing)speak(f[0])}
 bar.style.width=(elapsed/TOTAL*100)+'%';
 clock.textContent=`${fmt(elapsed)} / ${fmt(TOTAL)}`;
 draw(now,f[2],idx);
 if(elapsed>=TOTAL&&playing){playing=false;audio.pause();audio.currentTime=0;playBtn.textContent='↻ Assistir de novo';elapsed=0;elapsed0=0;lastIdx=-1}
 requestAnimationFrame(frame);
}
let elapsed0=0;
playBtn.onclick=()=>{
 if(playing){playing=false;elapsed0=elapsed;audio.pause();playBtn.textContent='▶ Continuar';
  if('speechSynthesis' in window)speechSynthesis.cancel()}
 else{playing=true;elapsed0=elapsed;t0=performance.now();lastIdx=-1;
  audio.playbackRate=Number(speedSel.value);
  if(voice){audio.currentTime=elapsed;audio.play().catch(()=>{})}
  playBtn.textContent='⏸ Pausar'}};
speedSel.onchange=()=>{audio.playbackRate=Number(speedSel.value);
 if(playing&&!voice){elapsed0=elapsed;t0=performance.now()}};
voiceBtn.onclick=()=>{voice=!voice;
 voiceBtn.textContent=voice?'🔊 Narração (voz grossa): ligada':'🔇 Narração (voz grossa): desligada';
 voiceBtn.setAttribute('aria-pressed',voice);
 if(voice&&playing){audio.currentTime=elapsed;audio.play().catch(()=>{})}
 if(!voice){audio.pause();elapsed0=elapsed;t0=performance.now();
  if('speechSynthesis' in window)speechSynthesis.cancel()}
 lastIdx=-1};
requestAnimationFrame(frame);
