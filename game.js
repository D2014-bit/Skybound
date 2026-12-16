import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9abdc5);
scene.fog=new THREE.Fog(0x9abdc5,90,360);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,700);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
document.body.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9f4ff,0x59645b,2.0));
const sun=new THREE.DirectionalLight(0xffe1b5,3.2);sun.position.set(-80,120,50);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-160;sun.shadow.camera.right=160;sun.shadow.camera.top=160;sun.shadow.camera.bottom=-160;scene.add(sun);
const mat=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const asphalt=mat(0x343b40),sidewalk=mat(0x9b9e96),lineMat=mat(0xe8dfc7),glass= new THREE.MeshPhysicalMaterial({color:0x7fa8b4,metalness:.45,roughness:.18,transparent:true,opacity:.76}),concrete=mat(0xc0b9a9),white=mat(0xe9e5d9),dark=mat(0x202a30);
function box(parent,x,y,z,w,h,d,material){let o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function ground(x,z,w,d,material,y=-.2){let o=box(scene,x,y,z,w,.4,d,material);return o}
ground(0,0,500,500,mat(0x66765e));
// city grid, roads and sidewalks
const blocks=[];
for(let i=-4;i<=4;i++){
 let z=i*42;ground(0,z,430,12,asphalt,-.05);ground(0,z+8,430,4,sidewalk,.0);ground(0,z-8,430,4,sidewalk,.0);
 for(let x=-205;x<210;x+=18){box(scene,x,.17,z,8,.025,.13,lineMat)}
 let x=i*42;ground(x,0,12,430,asphalt,-.04);ground(x+8,0,4,430,sidewalk,0);ground(x-8,0,4,430,sidewalk,0);
 for(let zz=-205;zz<210;zz+=18)box(scene,x,.17,zz,.13,.025,8,lineMat);
}
// city buildings in blocks
const buildingMats=[0xb8a995,0x9aa9a8,0xc8c0ae,0x7e9298,0xd1c4ad,0x89979b].map(c=>mat(c,.88));
for(let gx=-4;gx<4;gx++)for(let gz=-4;gz<4;gz++){
 if(Math.abs(gx)<2&&Math.abs(gz)<2)continue;
 const cx=gx*42+21,cz=gz*42+21;
 for(let n=0;n<3;n++){
  let x=cx+(n%2?8:-8),z=cz+(n===2?9:-8),w=10+Math.random()*6,d=10+Math.random()*6,h=12+Math.random()*38;
  let b=box(scene,x,h/2,z,w,h,d,buildingMats[Math.floor(Math.random()*buildingMats.length)]);
  // facade glass strips and windows
  for(let yy=3;yy<h-1;yy+=3.4){
   for(let xx=-w/2+1;xx<w/2-1;xx+=2.6){
    box(scene,x+xx,yy,z+d/2+.012,1.45,1.5,.04,glass);
    box(scene,x+xx,yy,z-d/2-.012,1.45,1.5,.04,glass);
   }
  }
  if(h>30){let roof=box(scene,x,h+1,z,w*.35,2,d*.35,mat(0x59666a));}
  blocks.push(b);
 }
}
// waterfront promenade + ocean
ground(0,-222,500,70,mat(0x2d8192),-.45);
for(let x=-240;x<240;x+=18){let wave=new THREE.Mesh(new THREE.BoxGeometry(8,.08,.6),mat(0x8ac8c7));wave.position.set(x,-.1,-222+Math.sin(x)*4);scene.add(wave)}
// palm trees
function palm(x,z,s=1){let g=new THREE.Group();g.position.set(x,0,z);scene.add(g);let trunk=new THREE.Mesh(new THREE.CylinderGeometry(.28*s,.42*s,7*s,8),mat(0x806044));trunk.position.y=3.5*s;trunk.rotation.z=-.12;trunk.castShadow=true;g.add(trunk);for(let i=0;i<7;i++){let a=i*Math.PI*2/7;let leaf=new THREE.Mesh(new THREE.ConeGeometry(.65*s,5*s,5),mat(0x286b4d));leaf.position.set(Math.cos(a)*1.5*s,7*s+Math.sin(i*2)*.3,Math.sin(a)*1.5*s);leaf.rotation.z=-Math.cos(a)*.9;leaf.rotation.x=Math.sin(a)*.9;leaf.castShadow=true;g.add(leaf)}}
for(let x=-220;x<=220;x+=22){palm(x,-185,1.05);palm(x,-155,.8)}
// street lamps
for(let x=-190;x<=190;x+=38)for(let z=-190;z<=190;z+=42){let pole=box(scene,x,3,z, .22,6,.22,dark);box(scene,x+1,6,z,.9,.16,.22,mat(0xe6d7a2));}
// playable human character built from capsule/spheres
const player=new THREE.Group();scene.add(player);
const skin=mat(0xc88f6d),shirt=mat(0x243b4b),pants=mat(0x222a33),shoe=mat(0x15191d),hair=mat(0x27201c);
const torso= new THREE.Mesh(new THREE.CapsuleGeometry(.43,.7,5,9),shirt);torso.position.y=1.45;torso.castShadow=true;player.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.34,16,12),skin);head.position.y=2.28;head.castShadow=true;player.add(head);
const hairMesh=new THREE.Mesh(new THREE.SphereGeometry(.35,16,8,0,Math.PI*2,0,Math.PI*.52),hair);hairMesh.position.y=2.38;player.add(hairMesh);
for(let side of [-1,1]){let arm=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.62,4,8),skin);arm.position.set(side*.55,1.42,0);arm.rotation.z=side*-.13;player.add(arm);let leg=new THREE.Mesh(new THREE.CapsuleGeometry(.17,.62,4,8),pants);leg.position.set(side*.22,.55,0);player.add(leg);let foot=box(player,side*.22,.17,.12,.32,.18,.55,shoe)}
player.position.set(0,0,0);
let car=new THREE.Group();scene.add(car);
const carBody=box(car,0,.75,0,2.25,.75,4.2,mat(0x1d7f78,.32,.35));carBody.castShadow=true;
box(car,0,1.35,-.2,1.8,.65,2.15,glass);
for(let x of [-1,1])for(let z of [-1.35,1.35]){let wheel=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.25,16),dark);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.43,z);wheel.castShadow=true;car.add(wheel)}
car.visible=false;

// Originale Lieferroute mit drei Wegpunkten, zu Fuß oder im Auto erreichbar.
const missionStops=[
 new THREE.Vector3(84,0,84),
 new THREE.Vector3(-84,0,42),
 new THREE.Vector3(126,0,-84)
];
let missionIndex=0;
let money=2450;
const marker=new THREE.Group();
const markerRing=new THREE.Mesh(
 new THREE.TorusGeometry(4.2,.22,10,40),
 new THREE.MeshStandardMaterial({color:0x75ffe2,emissive:0x18b99c,emissiveIntensity:2.1,metalness:.25,roughness:.25})
);
markerRing.rotation.x=Math.PI/2;
markerRing.position.y=.25;
marker.add(markerRing);
const markerBeam=new THREE.Mesh(
 new THREE.CylinderGeometry(.55,1.8,12,16,1,true),
 new THREE.MeshBasicMaterial({color:0x55f5d2,transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false})
);
markerBeam.position.y=6;
marker.add(markerBeam);
const markerTop=new THREE.Mesh(
 new THREE.SphereGeometry(.55,16,12),
 new THREE.MeshBasicMaterial({color:0xcafff4})
);
markerTop.position.y=12.3;
marker.add(markerTop);
scene.add(marker);
marker.position.copy(missionStops[0]);

const keys={};addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(e.key.toLowerCase()))e.preventDefault();if(e.key.toLowerCase()==='e')toggleCar();if(e.key===' ')jump()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
let yaw=0,pitch=.18,velocity=0,carMode=false,carSpeed=0,onGround=true,jumpV=0,clock=0;
renderer.domElement.addEventListener('click',()=>{if(innerWidth>800)renderer.domElement.requestPointerLock?.()});
addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement){yaw-=e.movementX*.0022;pitch=Math.max(-.1,Math.min(.65,pitch+e.movementY*.0015))}});
function toast(t){let el=document.querySelector('#toast');el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),1900)}
function updateDeliveryMission(dt){
 if(missionIndex>=missionStops.length){marker.visible=false;return}
 const goal=missionStops[missionIndex];
 marker.visible=true;
 marker.position.copy(goal);
 marker.rotation.y+=dt*.8;
 const actor=carMode?car.position:player.position;
 const distance=actor.distanceTo(goal);
 const title=document.querySelector('#missionTitle');
 const detail=document.querySelector('#missionText');
 const progress=document.querySelector('#missionProgress');
 if(distance<6){
  missionIndex++;
  money+=750;
  document.querySelector('#money').textContent=`$ ${money.toLocaleString('de-DE')}`;
  if(missionIndex>=missionStops.length){
   marker.visible=false;
   title.textContent='Lieferroute abgeschlossen';
   detail.textContent='Alle drei Wegpunkte erreicht. Gute Arbeit!';
   progress.textContent='ABSCHLUSS · +$ 2.250';
   toast('Lieferroute abgeschlossen · $ 2.250 verdient');
  }else{
   title.textContent='Nächster Lieferstopp';
   detail.textContent='Wegpunkt erreicht. Weiter zum nächsten Lichtsignal.';
   progress.textContent=`STOPP ${missionIndex+1}/3 · +$750`;
   toast('Wegpunkt erreicht · $750 erhalten');
  }
  return;
 }
 title.textContent=missionIndex===0?'Lieferroute: Vice Bay':'Nächster Lieferstopp';
 detail.textContent=`Leuchtenden Wegpunkt erreichen · ${Math.round(distance)} m`;
 progress.textContent=`STOPP ${missionIndex+1}/3 · BELOHNUNG $750`;
}

function toggleCar(){if(!carMode&&player.position.distanceTo(car.position)<5){carMode=true;player.visible=false;car.visible=true;toast('Du bist eingestiegen. Viel Spaß!')}else if(carMode){carMode=false;player.visible=true;car.visible=false;player.position.copy(car.position).add(new THREE.Vector3(2,0,0));toast('Du bist ausgestiegen.')}else toast('Gehe näher an das Auto heran.')}
function jump(){if(!carMode&&onGround){jumpV=7.5;onGround=false}}
document.querySelector('#enterBtn').onclick=toggleCar;document.querySelector('#jumpBtn').onclick=jump;
document.querySelector('#runBtn').onpointerdown=()=>keys.shift=true;document.querySelector('#runBtn').onpointerup=()=>keys.shift=false;
let stick={x:0,y:0};const stickEl=document.querySelector('#moveStick'),nub=stickEl.querySelector('.nub');
stickEl.addEventListener('pointerdown',e=>{stickEl.setPointerCapture(e.pointerId);moveStick(e)});stickEl.addEventListener('pointermove',e=>{if(e.buttons)moveStick(e)});function moveStick(e){let r=stickEl.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),m=Math.min(1,len/43);stick.x=len?dx/len*m:0;stick.y=len?dy/len*m:0;nub.style.transform=`translate(${stick.x*35}px,${stick.y*35}px)`}stickEl.addEventListener('pointerup',()=>{stick.x=stick.y=0;nub.style.transform=''});
const look=document.querySelector('#lookZone');let lookLast=null;look.addEventListener('pointerdown',e=>lookLast=[e.clientX,e.clientY]);look.addEventListener('pointermove',e=>{if(!lookLast)return;yaw-=(e.clientX-lookLast[0])*.006;pitch=Math.max(-.1,Math.min(.65,pitch+(e.clientY-lookLast[1])*.003));lookLast=[e.clientX,e.clientY]});look.addEventListener('pointerup',()=>lookLast=null);look.addEventListener('pointercancel',()=>lookLast=null);
function loop(t){requestAnimationFrame(loop);let dt=Math.min(.04,(t-(loop.last||t))/1000);loop.last=t;clock+=dt;
 let forward=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-stick.y;
 let side=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+stick.x;
 if(!carMode){let speed=(keys.shift?9:5.2);let dir=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));let right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));player.position.addScaledVector(dir,forward*speed*dt);player.position.addScaledVector(right,side*speed*dt);player.position.y+=jumpV*dt;jumpV-=20*dt;if(player.position.y<0){player.position.y=0;jumpV=0;onGround=true}if(Math.abs(forward)+Math.abs(side)>.1)player.rotation.y=Math.atan2(dir.x*forward+right.x*side,dir.z*forward+right.z*side);player.position.x=THREE.MathUtils.clamp(player.position.x,-225,225);player.position.z=THREE.MathUtils.clamp(player.position.z,-245,190);
 }else{carSpeed+=(forward*24-carSpeed*2.2)*dt;carSpeed=THREE.MathUtils.clamp(carSpeed,-12,28);car.rotation.y+=side*carSpeed*.025*dt;car.position.x+=Math.sin(car.rotation.y)*carSpeed*dt;car.position.z+=Math.cos(car.rotation.y)*carSpeed*dt;car.position.x=THREE.MathUtils.clamp(car.position.x,-230,230);car.position.z=THREE.MathUtils.clamp(car.position.z,-240,190)}
 updateDeliveryMission(dt);
 const target=carMode?car.position:player.position;let dist=carMode?10:7.5;let desired=new THREE.Vector3(target.x-Math.sin(yaw)*Math.cos(pitch)*dist,target.y+(carMode?4:3.1)+Math.sin(pitch)*dist,target.z-Math.cos(yaw)*Math.cos(pitch)*dist);
 camera.position.lerp(desired,1-Math.exp(-5*dt));camera.lookAt(target.x,target.y+(carMode?1.2:1.5),target.z);
 document.querySelector('#mode').textContent=carMode?'FAHRZEUG':'ZU FUSS';
 document.querySelector('#clock').textContent=`${String(18+Math.floor(clock/90)%6).padStart(2,'0')}:${String(Math.floor(clock*1.1)%60).padStart(2,'0')}`;
 renderer.render(scene,camera);
}
requestAnimationFrame(loop);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
document.querySelector('#loading').style.display='none';
setTimeout(()=>document.querySelector('#help').style.opacity='0',11000);
