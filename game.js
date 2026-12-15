console.log("Hello, World!");(()=>{
'use strict';
const c=document.querySelector('#game'),g=c.getContext('2d'),W=960,H=540;
const $=s=>document.querySelector(s),overlay=$('#overlay'),title=$('#title'),desc=$('#desc'),start=$('#start'),scoreUI=$('#score'),levelUI=$('#level');
const levels=[
{name:'Wolkenpfad',len:2700,sky:['#182e59','#4b8db0'],ground:'#294d67',plats:[[0,470,500,70],[570,420,190,22],[830,370,180,22],[1080,430,210,22],[1370,380,170,22],[1610,330,190,22],[1870,410,220,22],[2160,360,170,22],[2410,450,360,70]],coins:[[300,420],[650,370],[900,320],[1160,380],[1440,330],[1680,280],[1950,360],[2220,310],[2520,400]],foes:[[690,390],[1190,400],[1930,380]]},
{name:'Kristallhöhlen',len:3000,sky:['#152b4c','#426c91'],ground:'#31566a',plats:[[0,470,390,70],[470,410,180,22],[720,350,170,22],[970,400,210,22],[1260,330,180,22],[1510,390,190,22],[1780,330,190,22],[2040,400,180,22],[2290,340,170,22],[2530,440,500,70]],coins:[[260,420],[540,360],[790,300],[1040,350],[1330,280],[1580,340],[1850,280],[2110,350],[2360,290],[2700,390]],foes:[[530,380],[1050,370],[1600,360],[2130,370]]},
{name:'Sternengipfel',len:3200,sky:['#25244f','#b16b8c'],ground:'#4b4d79',plats:[[0,470,420,70],[500,410,160,22],[730,350,160,22],[960,290,170,22],[1200,370,180,22],[1460,420,160,22],[1690,350,180,22],[1950,290,170,22],[2200,370,180,22],[2460,320,170,22],[2700,430,600,70]],coins:[[270,420],[560,360],[790,300],[1020,240],[1270,320],[1520,370],[1780,300],[2030,240],[2280,320],[2540,270],[2850,380]],foes:[[560,380],[1010,260],[1510,390],[2020,260],[2800,400]]}
];
let idx=0,score=0,best=+(localStorage.getItem('skybound-best')||0),world,player,camera=0,running=false,paused=false,done=false,last=0,audio=null,sound=true;
const keys={left:false,right:false,jump:false};
function load(){const d=levels[idx];world={d,plats:d.plats.map(a=>({x:a[0],y:a[1],w:a[2],h:a[3]})),coins:d.coins.map(a=>({x:a[0],y:a[1],got:false,t:Math.random()*6})),foes:d.foes.map((a,i)=>({x:a[0],y:a[1],w:28,h:30,home:a[0],dir:i%2? -1:1,alive:true,t:0})),bits:[]};player={x:70,y:400,w:28,h:38,vx:0,vy:0,ground:false,coyote:0,buffer:0,inv:0,face:1};camera=0;hud()}
function hud(){scoreUI.textContent=score;levelUI.textContent=`Level ${idx+1} / 3`}
function tone(f=500,d=.08){if(!sound)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();let o=audio.createOscillator(),v=audio.createGain();o.frequency.value=f;v.gain.setValueAtTime(.05,audio.currentTime);v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(v);v.connect(audio.destination);o.start();o.stop(audio.currentTime+d)}catch(e){}}
function overlayShow(t,txt,b){title.textContent=t;desc.textContent=txt;start.textContent=b+' →';overlay.classList.remove('hide')}
function hide(){overlay.classList.add('hide')}
function toast(t){let el=$('#toast');el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),1250)}
function begin(){idx=0;score=0;done=false;paused=false;load();running=true;hide();tone(440);last=performance.now()}
start.onclick=()=>{if(!running||done)begin();else if(paused){paused=false;hide();last=performance.now()}};
$('#pause').onclick=()=>{if(!running||done)return;paused=!paused;paused?overlayShow('Pause','Dein Abenteuer wartet.','Weiter spielen'):hide()};
$('#sound').onclick=e=>{sound=!sound;e.currentTarget.textContent=sound?'♫ Ton an':'♫ Ton aus';tone(650)};
window.addEventListener('keydown',e=>{let k=e.key.toLowerCase();if(['arrowleft','arrowright','arrowup',' ','a','d','w'].includes(k))e.preventDefault();if(k==='arrowleft'||k==='a')keys.left=true;if(k==='arrowright'||k==='d')keys.right=true;if(k==='arrowup'||k==='w'||k===' '){if(!keys.jump)player.buffer=.14;keys.jump=true}if(k==='escape'||k==='p')$('#pause').click()});
window.addEventListener('keyup',e=>{let k=e.key.toLowerCase();if(k==='arrowleft'||k==='a')keys.left=false;if(k==='arrowright'||k==='d')keys.right=false;if(k==='arrowup'||k==='w'||k===' ')keys.jump=false});
window.addEventListener('blur',()=>Object.keys(keys).forEach(k=>keys[k]=false));
document.querySelectorAll('[data-key]').forEach(b=>{let k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true;if(k==='jump')player.buffer=.14});['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,e=>{e.preventDefault();keys[k]=false}))});
const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function burst(x,y,color){for(let i=0;i<9;i++)world.bits.push({x,y,vx:(Math.random()-.5)*180,vy:-Math.random()*170,life:.45,color})}
function finish(){score+=50;hud();tone(880,.2);if(idx<2){idx++;load();toast('Level geschafft! Weiter geht’s!')}else{done=true;running=false;best=Math.max(best,score);localStorage.setItem('skybound-best',best);overlayShow('Geschafft! ✦',`Alle Level geschafft. Punkte: ${score} · Rekord: ${best}.`,'Noch einmal spielen')}}
function update(dt){let p=player,d=world.d;p.buffer=Math.max(0,p.buffer-dt);p.coyote=p.ground?.11:Math.max(0,p.coyote-dt);p.inv=Math.max(0,p.inv-dt);
if(keys.left){p.vx-=1900*dt;p.face=-1}if(keys.right){p.vx+=1900*dt;p.face=1}if(!keys.left&&!keys.right)p.vx*=Math.pow(.0008,dt);p.vx=Math.max(-300,Math.min(300,p.vx));
if(p.buffer&&p.coyote){p.vy=-640;p.ground=false;p.coyote=0;p.buffer=0;tone(390)}if(!keys.jump&&p.vy< -180)p.vy+=1500*dt;p.vy=Math.min(850,p.vy+1650*dt);
let oldY=p.y;p.x=Math.max(0,Math.min(d.len-p.w,p.x+p.vx*dt));for(let q of world.plats)if(hit(p,q)){if(p.vx>0)p.x=q.x-p.w;else if(p.vx<0)p.x=q.x+q.w;p.vx=0}
p.y+=p.vy*dt;p.ground=false;for(let q of world.plats)if(hit(p,q)){if(p.vy>=0&&oldY+p.h<=q.y+8){p.y=q.y-p.h;p.vy=0;p.ground=true}else if(p.vy<0&&oldY>=q.y+q.h-5){p.y=q.y+q.h;p.vy=0}}
for(let a of world.coins){a.t+=dt*4;if(!a.got&&hit(p,{x:a.x-10,y:a.y-10,w:20,h:20})){a.got=true;score+=10;hud();burst(a.x,a.y,'#ffd76b');tone(760)}}
for(let e of world.foes){if(!e.alive)continue;e.t+=dt*5;e.x+=e.dir*75*dt;if(Math.abs(e.x-e.home)>90)e.dir*=-1;if(hit(p,e)){if(p.vy>100&&oldY+p.h<=e.y+12){e.alive=false;p.vy=-390;score+=25;hud();burst(e.x,e.y,'#ff8b9b');tone(240)}else if(!p.inv){p.inv=.9;p.vy=-390;p.vx=p.x<e.x?-260:260;score=Math.max(0,score-10);hud();toast('Autsch! Vorsicht vor Gegnern.');tone(130)}}}
world.bits=world.bits.filter(b=>b.life>0);world.bits.forEach(b=>{b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=400*dt});
if(p.y>H+130){p.x=70;p.y=400;p.vx=p.vy=0;score=Math.max(0,score-5);hud();toast('Versuch es noch einmal!')}
camera=Math.max(0,Math.min(d.len-W,p.x-W*.36));if(p.x>d.len-100)finish()}
function rr(x,y,w,h,r,color){g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function draw(){let d=world.d,gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,d.sky[0]);gr.addColorStop(1,d.sky[1]);g.fillStyle=gr;g.fillRect(0,0,W,H);
for(let i=0;i<3;i++){g.beginPath();g.moveTo(0,H);for(let x=0;x<=W+20;x+=20)g.lineTo(x,360+i*42+Math.sin((x+camera*(.12+i*.09))*.004+i)*25);g.lineTo(W,H);g.fillStyle=['#243d67','#203957','#1a3049'][i];g.fill()}
for(let i=0;i<35;i++){g.globalAlpha=.3;g.fillStyle='white';g.fillRect((i*137-camera*.07+W*3)%(W+20),35+(i*71)%230,2,2)}g.globalAlpha=1;
g.save();g.translate(-camera,0);
for(let q of world.plats){rr(q.x,q.y,q.w,q.h,7,d.ground);rr(q.x,q.y,q.w,7,4,'#78d8c3');for(let x=q.x+18;x<q.x+q.w-8;x+=38){g.fillStyle='#ffffff12';g.fillRect(x,q.y+17,13,3)}}
for(let a of world.coins)if(!a.got){g.save();g.translate(a.x,a.y+Math.sin(a.t)*4);g.fillStyle='#ffd76b';g.beginPath();g.ellipse(0,0,8,11,0,0,7);g.fill();g.strokeStyle='#fff1ae';g.stroke();g.restore()}
for(let e of world.foes)if(e.alive){rr(e.x,e.y+Math.sin(e.t)*2,e.w,e.h,9,'#f07891');g.fillStyle='white';g.fillRect(e.x+6,e.y+9,5,6);g.fillRect(e.x+18,e.y+9,5,6);g.fillStyle='#26314f';g.fillRect(e.x+8,e.y+11,2,3);g.fillRect(e.x+20,e.y+11,2,3)}
g.save();g.translate(d.len-65,410);g.shadowColor='#8cf6ed';g.shadowBlur=22;g.strokeStyle='#8cf6ed';g.lineWidth=7;g.beginPath();g.ellipse(0,0,22,44,0,0,7);g.stroke();g.restore();
let p=player;if(!p.inv||Math.floor(performance.now()/90)%2===0){g.save();g.translate(p.x+14,p.y+19);if(p.face<0)g.scale(-1,1);rr(-14,-18,28,36,9,'#6de4e4');rr(-10,-14,20,19,6,'#d8ffff');g.fillStyle='#1b3555';g.fillRect(1,-8,3,4);g.fillRect(8,-8,3,4);g.fillStyle='#3c9eac';g.fillRect(-8,12,7,7);g.fillRect(4,12,7,7);g.restore()}
for(let b of world.bits){g.globalAlpha=Math.max(0,b.life/.45);g.fillStyle=b.color;g.fillRect(b.x,b.y,4,4)}g.globalAlpha=1;g.restore();g.fillStyle='#ffffffaa';g.font='11px monospace';g.textAlign='right';g.fillText(d.name.toUpperCase(),W-20,H-18)}
function loop(t){let dt=Math.min(.033,(t-last)/1000||0);last=t;if(running&&!paused)update(dt);if(world)draw();requestAnimationFrame(loop)}
load();overlayShow('Skybound','Springe über Hindernisse, sammle Sterne und erreiche das Portal am Ende jedes Levels.','Spiel starten');requestAnimationFrame(t=>{last=t;loop(t)});
})();
