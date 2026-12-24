
let previewLast=0;function preview(now=0){if(creator.style.display==='none'||document.hidden)return;requestAnimationFrame(preview);if(now-previewLast<50)return;previewLast=now;avatar.rotation.y=Math.sin(now*.00045)*.18;const r=document.querySelector('.avatar-stage').getBoundingClientRect();previewRenderer.setSize(Math.max(1,Math.floor(r.width)),Math.max(1,Math.floor(r.height)),false);avatarCamera.aspect=r.width/Math.max(1,r.height);avatarCamera.updateProjectionMatrix();previewRenderer.render(avatarScene,avatarCamera)}preview();

// LX GAME WORLD SYSTEMS — mission loop, traffic, pedestrians, map, day/night and local saves.
const extras=document.querySelector('#gameExtras'),pauseScreen=document.querySelector('#pauseScreen');
const missionTitle=document.querySelector('#missionTitle'),missionText=document.querySelector('#missionText'),missionBar=document.querySelector('#missionBar');
const mini=document.querySelector('#minimap'),mctx=mini.getContext('2d');
let paused=false,night=false,mapVisible=true,missionStep=0,coins=0,worldClock=0;
const missionList=[
 {title:'FIRST STEPS',text:'Visit the LXPHERE Headquarters in the city centre.',x:0,z:0,reward:100},
 {title:'CITY DISCOVERY',text:'Find the LX Mall and explore the business district.',x:-70,z:0,reward:150},
 {title:'THE NEXT CHAPTER',text:'Drive to the LX Stadium and discover the sports district.',x:0,z:70,reward:250},
 {title:'CITY EXPLORER',text:'Reach the LX Hospital and complete your first city tour.',x:70,z:0,reward:400}
];
function setMission(){const m=missionList[missionStep];if(!m){missionTitle.textContent='CITY EXPLORER';missionText.textContent='All introductory missions complete. Keep exploring LX City!';missionBar.style.width='100%';return}missionTitle.textContent=m.title;missionText.textContent=m.text;missionBar.style.width=(missionStep/missionList.length*100)+'%'}
function toast(t){const el=document.querySelector('#toast');el.textContent=t;el.style.opacity='1';clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.style.opacity='0',2300)}
function saveProgress(){try{localStorage.setItem('lxgame.progress',JSON.stringify({missionStep,coins,player:{x:player.position.x,z:player.position.z},night}))}catch(e){}toast('Progress saved on this device')}
function loadProgress(){try{const p=JSON.parse(localStorage.getItem('lxgame.progress')||'null');if(p){missionStep=Math.min(p.missionStep||0,missionList.length);coins=p.coins||0;if(p.player){player.position.x=p.player.x||-19;player.position.z=p.player.z||-19}night=!!p.night}}catch(e){}setMission()}
loadProgress();
const traffic=[];
function makeCar(x,z,color,axis,dir){const model=buildVehicle(x,z,color,'LX CITY TRAFFIC');const g=model.g;g.rotation.y=axis==='x'?(dir>0?Math.PI/2:-Math.PI/2):(dir>0?Math.PI:0);traffic.push({g,axis,dir,speed:5+rand()*4,base:axis==='x'?z:x,phase:rand()*6.28})}
for(let i=0;i<(isSmallDevice?6:10);i++){const lane=i%2?3.7:-3.7;makeCar(-100+rand()*200,Math.floor(i/2)*70+lane,[0x2474b9,0xd9dfe5,0xb63c32,0x252a31,0xc69b38][i%5],'x',i%2?1:-1)}
for(let i=0;i<(isSmallDevice?4:8);i++){const lane=i%2?3.7:-3.7;makeCar(Math.floor(i/2)*70+lane,-100+rand()*200,[0x2474b9,0xd9dfe5,0xb63c32,0x252a31][i%4],'z',i%2?1:-1)}
const people=[];
function makePerson(x,z){
 const g=new THREE.Group(),tone=[0x9b6244,0xe0ad83,0x6d4435,0xf0c6a0][Math.floor(rand()*4)],skin=mat(tone),cloth=mat([0x2463a5,0x9b4938,0x4b7455,0x333b4c][Math.floor(rand()*4)]),pants=mat(0x263342);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.22,.55,4,7),cloth);torso.position.y=1.05;g.add(torso);
 const hd=new THREE.Mesh(new THREE.SphereGeometry(.19,10,8),skin);hd.position.y=1.65;g.add(hd);
 const arms=[],legs=[];
 for(const side of [-1,1]){
  const arm=new THREE.Group();arm.position.set(side*.25,1.3,0);
  const armMesh=new THREE.Mesh(new THREE.CapsuleGeometry(.075,.38,3,6),cloth);armMesh.position.y=-.25;arm.add(armMesh);g.add(arm);arms.push(arm);
  const leg=new THREE.Group();leg.position.set(side*.12,.72,0);
  const legMesh=new THREE.Mesh(new THREE.CapsuleGeometry(.09,.42,3,6),pants);legMesh.position.y=-.25;leg.add(legMesh);g.add(leg);legs.push(leg);
 }
 g.position.set(x,0,z);scene.add(g);const angle=rand()*6.28;people.push({g,angle,step:rand()*4,arms,legs,originX:x,originZ:z,destinationX:x+Math.cos(angle)*8,destinationZ:z+Math.sin(angle)*8,pauseTimer:rand()*2,activityTimer:8+rand()*14,activity:'walking',walkSpeed:.75+rand()*.4,mode:'commute',mood:['CALM','BUSY','RELAXED'][Math.floor(rand()*3)]});
}
for(let i=0;i<(isSmallDevice?9:18);i++){const x=(rand()-.5)*180,z=(rand()-.5)*180;if(Math.abs(x%70)>10&&Math.abs(z%70)>10)makePerson(x,z)}
const markers=[];
for(const m of missionList){const ring=new THREE.Mesh(new THREE.TorusGeometry(4,.22,8,36),new THREE.MeshBasicMaterial({color:0x43c7ff}));ring.rotation.x=Math.PI/2;ring.position.set(m.x,.35,m.z);scene.add(ring);const beam=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,5,8),new THREE.MeshBasicMaterial({color:0x43c7ff,transparent:true,opacity:.3}));beam.position.set(m.x,2.8,m.z);scene.add(beam);markers.push({ring,beam})}
function drawMap(){mctx.clearRect(0,0,180,180);mctx.fillStyle='#142638';mctx.fillRect(0,0,180,180);mctx.strokeStyle='#788b9b';mctx.lineWidth=5;for(const v of [22,90,158]){mctx.beginPath();mctx.moveTo(v,0);mctx.lineTo(v,180);mctx.stroke();mctx.beginPath();mctx.moveTo(0,v);mctx.lineTo(180,v);mctx.stroke()}mctx.fillStyle='#48bfff';for(const s of sites){mctx.fillRect(90+s.x*.68-3,90+s.z*.68-3,6,6)}mctx.fillStyle='#fff';mctx.beginPath();mctx.arc(90+player.position.x*.68,90+player.position.z*.68,4,0,Math.PI*2);mctx.fill();mctx.strokeStyle='#fff';mctx.beginPath();mctx.moveTo(90+player.position.x*.68,90+player.position.z*.68);mctx.lineTo(90+player.position.x*.68+Math.sin(yaw)*10,90+player.position.z*.68-Math.cos(yaw)*10);mctx.stroke()}
document.querySelector('#mapToggle').addEventListener('click',()=>{mapVisible=!mapVisible;mini.style.display=mapVisible?'block':'none'});
document.querySelector('#dayToggle').addEventListener('click',()=>{night=!night;scene.background=new THREE.Color(night?0x101c35:0x91b6c9);scene.fog.color.copy(scene.background);sun.intensity=night?.45:2.2;sun.color.set(night?0x789bdc:0xffedcf);if(typeof streetLights!=='undefined')streetLights.forEach(light=>light.intensity=night?1.35:0);toast(night?'Night mode enabled':'Daylight restored')});
document.querySelector('#pauseGame').addEventListener('click',()=>{paused=true;pauseScreen.style.display='block'});
document.querySelector('#resumeGame').addEventListener('click',()=>{paused=false;pauseScreen.style.display='none'});
document.querySelector('#saveGame').addEventListener('click',saveProgress);
document.querySelector('#restartGame').addEventListener('click',()=>{saveProgress();pauseScreen.style.display='none';extras.style.display='none';creator.style.display='block';document.querySelector('#controls').style.display='none';paused=false;preview()});
document.querySelector('#enterCity').addEventListener('click',()=>{extras.style.display='block';loadProgress();toast('LX City systems online • Follow your first objective')});
document.querySelector('#interact').addEventListener('pointerdown',()=>{if(!paused&&missionStep<missionList.length){const m=missionList[missionStep];if(Math.hypot(player.position.x-m.x,player.position.z-m.z)<13){coins+=m.reward;missionStep++;setMission();toast('MISSION COMPLETE • +'+m.reward+' LX credits');saveProgress()}}});
// LX CITY MILESTONE 24 — public bus network, stops and passenger boarding.
const lxBusStops=[
 {name:'LX MALL',x:-70,z:-10},{name:'LXPHERE HQ',x:0,z:-10},
 {name:'LX HOSPITAL',x:70,z:-10},{name:'LX HOTEL',x:10,z:-70},
 {name:'LX STADIUM',x:10,z:70},{name:'LX POLICE',x:-70,z:70}
];
const lxBusRoute=[lxBusStops[0],lxBusStops[1],lxBusStops[2],{name:'NORTH TURN',x:70,z:-70},lxBusStops[3],lxBusStops[4],{name:'WEST TURN',x:-70,z:70},lxBusStops[5],lxBusStops[0]];
function lxCreateCityBus(){
 const g=new THREE.Group(),paint=new THREE.MeshStandardMaterial({color:0x087db7,roughness:.38,metalness:.3}),glass=new THREE.MeshStandardMaterial({color:0x142d3c,roughness:.2,metalness:.35}),rubber=mat(0x101318),white=mat(0xe8f2f5);
 const part=(geo,ma,x,y,z)=>{const m=new THREE.Mesh(geo,ma);m.position.set(x,y,z);m.castShadow=true;g.add(m);return m};
 part(new THREE.BoxGeometry(2.65,2.55,7.2),paint,0,1.55,0);
 part(new THREE.BoxGeometry(2.68,.22,7.25),white,0,.38,0);
 part(new THREE.BoxGeometry(2.5,.85,6.55),glass,0,2.12,-.02);
 part(new THREE.BoxGeometry(2.72,.22,1.15),paint,0,2.88,0);
 for(const z of [-2.55,-1.25,.1,1.45,2.65]){part(new THREE.BoxGeometry(.045,.76,.06),white,-1.34,2.12,z);part(new THREE.BoxGeometry(.045,.76,.06),white,1.34,2.12,z)}
 for(const x of [-1.05,1.05])for(const z of [-2.35,2.35]){const wheel=part(new THREE.CylinderGeometry(.48,.48,.25,12),rubber,x,.55,z);wheel.rotation.z=Math.PI/2}
 for(const x of [-.78,.78])part(new THREE.BoxGeometry(.38,.22,.12),white,x,1.05,3.64);
 const board=document.createElement('canvas');board.width=512;board.height=128;const ctx=board.getContext('2d');ctx.fillStyle='#06243a';ctx.fillRect(0,0,512,128);ctx.fillStyle='#8ee0ff';ctx.font='900 64px Arial';ctx.textAlign='center';ctx.fillText('LX CITY BUS',256,88);
 const tex=new THREE.CanvasTexture(board);tex.colorSpace=THREE.SRGBColorSpace;
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.55),new THREE.MeshBasicMaterial({map:tex}));sign.position.set(0,2.95,3.66);g.add(sign);
 g.position.set(lxBusRoute[0].x,0,lxBusRoute[0].z);scene.add(g);return {g,segment:0,progress:0,stopTimer:3.5,passengers:[],capacity:12};
}
const lxCityBuses=isSmallDevice?[lxCreateCityBus()]:[lxCreateCityBus(),lxCreateCityBus()];
lxCityBuses.forEach((bus,i)=>{if(i){bus.segment=3;const p=lxBusRoute[3];bus.g.position.set(p.x,0,p.z);}});
const lxBusHud=document.createElement('div');lxBusHud.id='lxBusHud';lxBusHud.innerHTML='<b>LX CITY BUS</b><span id="lxBusStatus">CITY LOOP • WAITING</span><small id="lxBusPassengers">PASSENGERS 0/12</small>';document.body.appendChild(lxBusHud);
const lxBusCss=document.createElement('style');lxBusCss.textContent='#lxBusHud{display:none;position:fixed;z-index:9;left:12px;bottom:76px;max-width:190px;padding:9px 12px;border:1px solid #63c9f088;border-radius:10px;background:#071827df;color:#fff;font:10px Arial;pointer-events:none}#lxBusHud b{display:block;color:#8bdcff;font-size:9px;letter-spacing:1.3px}#lxBusHud span,#lxBusHud small{display:block;margin-top:4px;font-size:9px}';document.head.appendChild(lxBusCss);
function lxBusUpdate(dt){
 for(const bus of lxCityBuses){
  if(bus.stopTimer>0){
   bus.stopTimer-=dt;
   if(bus.stopTimer<=0){
    const stop=lxBusRoute[bus.segment];
    bus.passengers=bus.passengers.filter(passenger=>{
     if(passenger.leaveAt===bus.segment){const person=passenger.person;person.onBus=false;person.g.visible=true;person.g.position.set(stop.x+(rand()-.5)*4,0,stop.z+4+rand()*2);person.mode='commute';person.activity='walking';person.destinationX=person.g.position.x+(rand()-.5)*18;person.destinationZ=person.g.position.z+(rand()-.5)*18;return false}return true;
    });
    if(lxBusStops.some(p=>p.name===stop.name))for(const person of people){
     if(bus.passengers.length>=bus.capacity)break;
     if(person.activity==='inside'||!person.g.visible||person.onBus)continue;
     if(Math.hypot(person.g.position.x-stop.x,person.g.position.z-stop.z)<7&&rand()<.55){person.onBus=true;person.g.visible=false;bus.passengers.push({person,leaveAt:(bus.segment+1+Math.floor(rand()*3))%lxBusRoute.length})}
    }
    bus.stopTimer=0;
   }continue;
  }
  const nextIndex=(bus.segment+1)%lxBusRoute.length,a=lxBusRoute[bus.segment],b=lxBusRoute[nextIndex],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
  bus.progress=Math.min(1,bus.progress+dt*7/Math.max(1,length));bus.g.position.set(a.x+dx*bus.progress,0,a.z+dz*bus.progress);bus.g.rotation.y=Math.atan2(dx,dz);
  if(bus.progress>=1){bus.segment=nextIndex;bus.progress=0;bus.stopTimer=3.2;const stop=lxBusRoute[bus.segment];if(lxBusStops.some(p=>p.name===stop.name)){const status=document.querySelector('#lxBusStatus');if(status)status.textContent='STOP: '+stop.name}}
 }
 const total=lxCityBuses.reduce((n,b)=>n+b.passengers.length,0),el=document.querySelector('#lxBusPassengers');if(el)el.textContent='PASSENGERS '+total+'/'+(lxCityBuses.length*12);
}

let lastWorld=performance.now();
function worldSystems(now){requestAnimationFrame(worldSystems);const dt=Math.min((now-lastWorld)/1000,.05);lastWorld=now;if(paused||creator.style.display!=='none')return;worldClock+=dt;
lxBusUpdate(dt);
for(const t of traffic){
 const tx=t.g.position.x,tz=t.g.position.z;
 const target=walking?player.position:car?car.g.position:player.position;
 const nearPlayer=Math.hypot(tx-target.x,tz-target.z)<10;
 const nearWalker=people.some(p=>Math.hypot(tx-p.g.position.x,tz-p.g.position.z)<4.2);
 const desired=nearPlayer||nearWalker||lxTrafficIsRed(t)?0:t.speed;
 t.currentSpeed=THREE.MathUtils.damp(t.currentSpeed??t.speed,desired,2.8,dt);
 t.g.position[t.axis]+=t.dir*t.currentSpeed*dt;
 if(t.g.position[t.axis]>108)t.g.position[t.axis]=-108;
 if(t.g.position[t.axis]<-108)t.g.position[t.axis]=108;
 t.g.rotation.y=t.axis==='x'?(t.dir>0?Math.PI/2:-Math.PI/2):(t.dir>0?0:Math.PI);
}
// Citizens travel between neighbourhoods and public destinations.
const lxPublicDestinations=[
 {name:'LX MALL',x:-70,z:18,activity:'shopping'},
 {name:'LX HOTEL',x:0,z:-56,activity:'hotel check-in'},
 {name:'LX HOSPITAL',x:70,z:17,activity:'hospital visit'},
 {name:'LX STADIUM',x:0,z:91,activity:'stadium visit'},
 {name:'LX POLICE STATION',x:-70,z:80,activity:'public service'}
];
for(const p of people){
 p.step+=dt;
 if(p.activity==='inside'){
  p.activityTimer-=dt;
  if(p.activityTimer<=0){
   p.activity='walking';p.g.visible=true;
   const d=p.lastDestination||lxPublicDestinations[0];
   p.g.position.set(d.x+(rand()-.5)*3,0,d.z+5+(rand()*2));
   p.destinationX=p.g.position.x+(rand()-.5)*22;
   p.destinationZ=p.g.position.z+(rand()-.5)*22;
   p.pauseTimer=.5+rand()*1.5;
  }
  continue;
 }
 const target=walking?player.position:car?car.g.position:player.position;
 const dx=p.g.position.x-target.x,dz=p.g.position.z-target.z,distance=Math.hypot(dx,dz);
 if(distance<5.5){
  p.mode='avoid';p.angle=Math.atan2(dx,dz);
  p.destinationX=p.g.position.x+Math.sin(p.angle)*9;
  p.destinationZ=p.g.position.z+Math.cos(p.angle)*9;p.pauseTimer=0;
 }else{
  if(p.mode==='avoid'&&distance>9){
   p.mode='commute';p.destinationX=p.originX+(rand()-.5)*26;p.destinationZ=p.originZ+(rand()-.5)*26;
  }
  p.pauseTimer=Math.max(0,p.pauseTimer-dt);
  p.activityTimer=(p.activityTimer??(8+rand()*14))-dt;
  if(p.activityTimer<=0&&p.mode!=='avoid'){
   const destination=lxPublicDestinations[Math.floor(rand()*lxPublicDestinations.length)];
   p.lastDestination=destination;p.destinationX=destination.x+(rand()-.5)*5;
   p.destinationZ=destination.z+(rand()-.5)*3;p.mode='visiting';p.activityTimer=20+rand()*18;
  }
  if(p.pauseTimer===0&&Math.hypot(p.destinationX-p.g.position.x,p.destinationZ-p.g.position.z)<1.4){
   if(p.mode==='visiting'&&p.lastDestination){
    p.activity='inside';p.activityTimer=4+rand()*7;p.g.visible=false;
    p.mode='commute';p.activityTimer+=0;
   }else{
    p.pauseTimer=1.2+rand()*3.8;
    p.destinationX=p.originX+(rand()-.5)*28;p.destinationZ=p.originZ+(rand()-.5)*28;
   }
  }
 }
 const gx=p.destinationX-p.g.position.x,gz=p.destinationZ-p.g.position.z,gd=Math.hypot(gx,gz);
 const moving=p.pauseTimer<=0&&gd>.35&&p.activity!=='inside';
 if(moving){
  const pace=p.mode==='avoid'?2.2:p.walkSpeed;
  const nx=p.g.position.x+gx/gd*pace*dt,nz=p.g.position.z+gz/gd*pace*dt;
  if(Math.abs(nx)<103&&Math.abs(nz)<103&&!lxBlockedByBuilding(nx,nz)){
   p.g.position.x=nx;p.g.position.z=nz;p.angle=Math.atan2(gx,gz);
  }else if(p.mode!=='visiting'){
   p.destinationX=p.originX+(rand()-.5)*20;p.destinationZ=p.originZ+(rand()-.5)*20;
  }
 }
 p.g.rotation.y=p.angle;
 const swing=moving?Math.sin(p.step*5)*.42:Math.sin(p.step*1.4)*.025;
 p.legs.forEach((leg,i)=>leg.rotation.x=swing*(i===0?1:-1));
 p.arms.forEach((arm,i)=>arm.rotation.x=-swing*(i===0?1:-1)*.72);
}
for(let i=0;i<markers.length;i++){markers[i].ring.rotation.z=worldClock*.7;markers[i].beam.material.opacity=.18+Math.sin(worldClock*2+i)*.12;markers[i].ring.visible=i===missionStep}
drawMap()}
requestAnimationFrame(worldSystems);


// LX CITY VISUAL PASS 01 — recognizable architecture, illuminated streets and public spaces.
function labelTexture(title,sub='LXPHERE CITY'){const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.fillStyle='#071b30';x.fillRect(0,0,512,128);x.fillStyle='#168bd0';x.fillRect(0,0,12,128);x.fillStyle='#ffffff';x.font='bold 46px Arial';x.fillText(title,30,62);x.fillStyle='#8dd7ff';x.font='bold 17px Arial';x.fillText(sub,32,94);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function signBoard(x,y,z,w,title,rotation=0){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,Math.max(1.3,w*.24)),new THREE.MeshBasicMaterial({map:labelTexture(title),side:THREE.DoubleSide}));m.position.set(x,y,z);m.rotation.y=rotation;scene.add(m);return m}
for(const s of sites){
 const front=s.z<0? s.z+s.d/2+.22:s.z-s.d/2-.22;
 signBoard(s.x,s.h*.72,front,Math.min(s.w*.9,24),s.n,0);
 // Repeating glass frontage and vertical architectural fins.
 const cols=Math.max(3,Math.floor(s.w/4));
 for(let i=0;i<cols;i++){
  const xx=s.x-s.w*.42+i*(s.w*.84/Math.max(1,cols-1));
  const glass=new THREE.Mesh(new THREE.BoxGeometry(.95,Math.max(2,s.h*.25),.12),new THREE.MeshStandardMaterial({color:0x63b6d2,metalness:.45,roughness:.25,emissive:0x123849}));
  glass.position.set(xx,Math.max(2,s.h*.28),front);scene.add(glass);
 }
 // Roof equipment and edge trim.
 box(s.x,s.h+.8,s.z,s.w+.8,.22,s.d+.8,0x263b4c,s.n+' roof edge');
 for(let i=-1;i<=1;i++)box(s.x+i*s.w*.25,s.h+1.05,s.z,1.2,.55,1.2,0x42596a,s.n+' rooftop equipment');
}
function streetLamp(x,z){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,5.5,8),mat(0x293746));pole.position.set(x,2.75,z);scene.add(pole);const arm=new THREE.Mesh(new THREE.BoxGeometry(1.2,.1,.1),mat(0x293746));arm.position.set(x+.5,5.35,z);scene.add(arm);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),new THREE.MeshBasicMaterial({color:0xffe5a3}));bulb.position.set(x+1,5.22,z);scene.add(bulb);const light=new THREE.PointLight(0xffd99a,0,13);light.position.copy(bulb.position);scene.add(light);return light}
const streetLights=[];for(let road=-2;road<=2;road++)for(let p=-100;p<=100;p+=25){streetLights.push(streetLamp(road*70+9,p));streetLights.push(streetLamp(p,road*70-9))}
function bench(x,z,rot=0){const g=new THREE.Group();const seat=new THREE.Mesh(new THREE.BoxGeometry(2,.15,.55),mat(0x805b3c));seat.position.y=.65;g.add(seat);const back=new THREE.Mesh(new THREE.BoxGeometry(2,.65,.12),mat(0x805b3c));back.position.set(0,1,-.22);g.add(back);for(const side of [-.75,.75]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.12,.65,.12),mat(0x273544));leg.position.set(side,.32,0);g.add(leg)}g.position.set(x,0,z);g.rotation.y=rot;scene.add(g)}
for(const p of [[-20,-18],[-22,-18],[-18,-18],[20,18],[22,18],[18,18]])bench(p[0],p[1],0);
function districtPylon(x,z,title){const base=new THREE.Mesh(new THREE.BoxGeometry(1.8,4.5,.5),mat(0x102b43));base.position.set(x,2.25,z);scene.add(base);signBoard(x,3.1,z-.27,4.8,title,0)}
districtPylon(-35,-35,'BUSINESS DISTRICT');districtPylon(35,35,'CULTURE DISTRICT');districtPylon(35,-35,'HEALTH DISTRICT');districtPylon(-35,35,'SPORTS DISTRICT');


// LXPHERE ENTERABLE BUILDINGS — door interaction, interior access and collision barriers.
let lxActiveBlock=null;
function lxUseDoor(block){
 const dist=Math.hypot(player.position.x-block.x,player.position.z-(block.z+block.d/2+1));
 if(dist>5){toast('MOVE CLOSER TO THE DOOR');return}
 if(!block.doorOpen){
  block.doorOpen=true;block.leaf.rotation.y=-1.35;
  toast('DOOR OPEN • TAP ACTION AGAIN TO ENTER');
  return;
 }
 lxActiveBlock=block;
 block.exteriorMeshes.forEach(m=>m.visible=false);
 block.interior.visible=true;
 player.position.set(block.x,0,block.z+block.d/2-2.8);
 yaw=0;walking=true;car=null;
 document.querySelector('#status').textContent='LX CITY • '+(block.id||'BUILDING').toString().toUpperCase();
 toast('ENTERED BUILDING • EXPLORE INSIDE');
}
function lxExitBlock(){
 const block=lxActiveBlock;if(!block)return;
 block.interior.visible=false;
 block.exteriorMeshes.forEach(m=>m.visible=true);
 block.doorOpen=false;block.leaf.rotation.y=0;
 player.position.set(block.x,0,block.z+block.d/2+5);
 lxActiveBlock=null;
 document.querySelector('#status').textContent='LX CITY • FREE ROAM';
 toast('EXITED BUILDING');
}
function lxBlockedByBuilding(x,z){
 if(lxActiveBlock)return false;
 for(const b of lxDoorBlocks){
  if(x>b.x-b.w/2-.65&&x<b.x+b.w/2+.65&&z>b.z-b.d/2-.65&&z<b.z+b.d/2+.65)return true;
 }
 return false;
}
// LX CHARACTER ANIMATION PASS 02 — procedural articulated limbs and movement cycles.
let worldAvatar=null,rig=null,characterPhase=0;
function addCharacterRig(root){
 const skinMat=new THREE.MeshStandardMaterial({color:skinColor,roughness:.82});
 const outfitMat=new THREE.MeshStandardMaterial({color:shirtColor,roughness:.86});
 const trouserMat=new THREE.MeshStandardMaterial({color:0x273342,roughness:.9});
 function limb(parent,geo,material,x,y,z){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}
 rig={arms:[],legs:[]};
 for(const side of [-1,1]){
  const shoulder=new THREE.Group();shoulder.position.set(side*.34,1.85,0);root.add(shoulder);
  limb(shoulder,new THREE.CapsuleGeometry(.105,.36,4,8),outfitMat,side*.025,-.27,0);
  limb(shoulder,new THREE.SphereGeometry(.105,10,8),skinMat,side*.025,-.51,.01);
  rig.arms.push({pivot:shoulder,side});
  const hip=new THREE.Group();hip.position.set(side*.19,.82,0);root.add(hip);
  limb(hip,new THREE.CapsuleGeometry(.12,.48,4,8),trouserMat,0,-.28,0);
  limb(hip,new THREE.BoxGeometry(.23,.12,.36),new THREE.MeshStandardMaterial({color:0x111923}),0,-.56,.07);
  rig.legs.push({pivot:hip,side});
 }
}
function animateCharacter(dt){
 if(!worldAvatar||!rig)return;
 const moving=walking&&(Math.abs(moveX)+Math.abs(moveY)>.12||keys.w||keys.a||keys.s||keys.d||keys.arrowup||keys.arrowdown||keys.arrowleft||keys.arrowright);
 const speed=keys.shift?1.55:1;
 characterPhase+=dt*(moving?10*speed:2);
 const swing=moving?Math.sin(characterPhase)*.58:Math.sin(characterPhase)*.035;
 rig.arms.forEach(a=>{a.pivot.rotation.x=(a.side===1?1:-1)*swing-.08;});
 rig.legs.forEach(l=>{l.pivot.rotation.x=(l.side===1?-1:1)*swing;});
 worldAvatar.position.y=moving?Math.abs(Math.sin(characterPhase*2))*.035:0;
}
let previousCharacterTime=performance.now();
function characterAnimationLoop(now){requestAnimationFrame(characterAnimationLoop);const dt=Math.min((now-previousCharacterTime)/1000,.05);previousCharacterTime=now;if(!paused&&creator.style.display==='none')animateCharacter(dt)}
requestAnimationFrame(characterAnimationLoop);

const vehiclePanel=document.createElement('div');vehiclePanel.id='vehiclePanel';vehiclePanel.innerHTML='<span>VEHICLE SPEED</span><strong id="vehicleSpeed">0</strong><small>KM/H</small><button id="vehicleBrake">BRAKE</button><button id="vehicleReverse">REVERSE</button>';document.body.appendChild(vehiclePanel);
const vehicleCss=document.createElement('style');vehicleCss.textContent='#vehiclePanel{display:none;position:fixed;right:14px;bottom:160px;z-index:8;background:#071a2ddd;border:1px solid #70caff88;border-radius:14px;padding:10px;color:#fff;text-align:center;min-width:92px;font:10px Arial}#vehiclePanel span,#vehiclePanel small{display:block;color:#9cc9e6;font-size:8px;letter-spacing:1px}#vehiclePanel strong{font-size:27px;display:inline-block;margin:3px}#vehiclePanel button{display:block;margin:6px auto 0;padding:9px;border:1px solid #8ad7ff88;border-radius:8px;background:#17486b;color:white;font-weight:bold;font-size:9px}';document.head.appendChild(vehicleCss);
const hold=(id,key)=>{const b=document.querySelector(id);b.addEventListener('pointerdown',e=>{e.preventDefault();keys[key]=true});['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,()=>keys[key]=false))};hold('#vehicleBrake',' ');hold('#vehicleReverse','s');
function vehicleHud(){requestAnimationFrame(vehicleHud);if(!walking&&car){vehiclePanel.style.display='block';document.querySelector('#vehicleSpeed').textContent=Math.round(Math.abs(car.speed)*3.6)}else vehiclePanel.style.display='none'}vehicleHud();


// LX CITY INTERIORS MILESTONE 04 — enterable landmark rooms and interactive facilities.
const interiorData=[
 {site:sites[0],title:'LXPHERE HEADQUARTERS',kind:'corporate',floor:1.2,accent:0x168bd0},
 {site:sites[1],title:'LX MALL',kind:'mall',floor:1.2,accent:0xe2a83b},
 {site:sites[2],title:'LX HOTEL',kind:'hotel',floor:1.2,accent:0xb98b62},
 {site:sites[3],title:'LX HOSPITAL',kind:'hospital',floor:1.2,accent:0x45b9c8},
 {site:sites[4],title:'LX STADIUM',kind:'stadium',floor:1.2,accent:0x43a66b}
];
let activeInterior=null;
function createInterior(data){
 const g=new THREE.Group();g.name=data.title+' INTERIOR';
 const floorY=data.floor+1.2,roomW=17,roomD=15,wallH=6;
 const floorMat=mat(data.kind==='hospital'?0xe7eff1:data.kind==='hotel'?0x665447:data.kind==='mall'?0x9b9da2:0x35485b);
 function slab(w,h,d,x,y,z,material){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m}
 slab(roomW,.35,roomD,0,floorY,0,floorMat);
 const wallMat=mat(data.kind==='hospital'?0xf4f7f8:0x24394c);
 slab(roomW,wallH,.35,0,floorY+wallH/2,-roomD/2,wallMat);
 slab(.35,wallH,roomD,-roomW/2,floorY+wallH/2,0,wallMat);
 slab(.35,wallH,roomD,roomW/2,floorY+wallH/2,0,wallMat);
 slab(6,wallH,.35,-5.5,floorY+wallH/2,roomD/2,wallMat);
 slab(6,wallH,.35,5.5,floorY+wallH/2,roomD/2,wallMat);
 const ceiling=slab(roomW,.2,roomD,0,floorY+wallH,0,mat(0x182a3a));ceiling.visible=false;
 const accent=mat(data.accent);
 // Reception desk, workstations and seating vary by landmark.
 slab(6,1.1,1.5,0,floorY+.7,-3,accent);
 slab(5,.12,.15,0,floorY+1.32,-3,mat(0xeaf5ff));
 for(let i=-1;i<=1;i++){slab(.12,1.5,.12,i*2,floorY+1.8,-6,accent);slab(1.4,.15,.8,i*2,floorY+1.05,-6,mat(0x64788a))}
 // Wall-mounted wayfinding panel.
 const board=document.createElement('canvas');board.width=512;board.height=160;const ctx=board.getContext('2d');ctx.fillStyle='#071b30';ctx.fillRect(0,0,512,160);ctx.fillStyle='#70d2ff';ctx.font='bold 30px Arial';ctx.fillText('LXPHERE • '+data.kind.toUpperCase(),22,52);ctx.fillStyle='#ffffff';ctx.font='bold 46px Arial';ctx.fillText(data.title,22,112);const tex=new THREE.CanvasTexture(board);tex.colorSpace=THREE.SRGBColorSpace;
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(10,3.1),new THREE.MeshBasicMaterial({map:tex}));sign.position.set(0,floorY+4.4,-roomD/2+.2);g.add(sign);
 // Glass entrance doors with bright handles.
 for(const side of [-1,1]){const door=new THREE.Mesh(new THREE.BoxGeometry(2.65,4,.12),new THREE.MeshStandardMaterial({color:0x5da6bf,transparent:true,opacity:.38,metalness:.35,roughness:.15}));door.position.set(side*1.42,floorY+2,roomD/2-.18);g.add(door);slab(.06,1.2,.12,side*2.3,floorY+2,roomD/2-.28,mat(0xe2e8ee))}
 // Interactive service counters.
 const serviceNames={corporate:['RECEPTION','EXECUTIVE OFFICE','MEETING ROOM'],mall:['FASHION STORE','FOOD COURT','ELECTRONICS'],hotel:['RECEPTION','LUXURY SUITE','RESTAURANT'],hospital:['RECEPTION','PHARMACY','EMERGENCY'],stadium:['TICKET OFFICE','TEAM LOCKER','VIP LOUNGE']}[data.kind];
 const services=[];
 serviceNames.forEach((name,i)=>{const x=-5+i*5;slab(3,.9,1.2,x,floorY+.65,3,accent);const marker=new THREE.Mesh(new THREE.TorusGeometry(.65,.07,7,22),new THREE.MeshBasicMaterial({color:0x55d6ff}));marker.rotation.x=Math.PI/2;marker.position.set(x,floorY+.22,3);g.add(marker);services.push({x,z:3,name,marker})});
 g.position.set(data.site.x,0,data.site.z);scene.add(g);g.visible=false;
 return {data,g,floorY,services,spawn:new THREE.Vector3(data.site.x,floorY+.15,data.site.z+5.4)};
}

const interiors=interiorData.map(createInterior);

// LX CITY MILESTONE 20 — staffed, walkable landmark interiors.
function lxCreateStaff(item,index){
 const role=({corporate:['RECEPTIONIST','SECURITY','OFFICE MANAGER'],mall:['SHOP ASSISTANT','FOOD COURT HOST','ELECTRONICS ADVISER'],hotel:['HOTEL RECEPTION','CONCIERGE','RESTAURANT HOST'],hospital:['NURSE','PHARMACIST','EMERGENCY OFFICER'],stadium:['TICKET CLERK','TEAM STAFF','VIP HOST']}[item.data.kind]||['CITY STAFF'])[index];
 const x=item.services[index].x,z=1.35;
 const g=new THREE.Group(),skin=mat([0x9b674b,0x6c4937,0xb47b5b][index%3]),uniform=mat(item.data.accent),trousers=mat(0x263747);
 const part=(geo,ma,px,py,pz)=>{const m=new THREE.Mesh(geo,ma);m.position.set(px,py,pz);g.add(m);return m};
 part(new THREE.CapsuleGeometry(.28,.65,5,9),uniform,0,1.25,0);
 part(new THREE.SphereGeometry(.24,14,12),skin,0,2.02,0);
 part(new THREE.CapsuleGeometry(.11,.52,4,8),trousers,-.14,.48,0);
 part(new THREE.CapsuleGeometry(.11,.52,4,8),trousers,.14,.48,0);
 const arms=[];
 for(const side of [-1,1]){const pivot=new THREE.Group();pivot.position.set(side*.34,1.68,0);g.add(pivot);const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.085,.42,4,8),uniform);arm.position.y=-.27;pivot.add(arm);arms.push(pivot)}
 const board=document.createElement('canvas');board.width=384;board.height=96;const ctx=board.getContext('2d');ctx.fillStyle='#071b30';ctx.fillRect(0,0,384,96);ctx.fillStyle='#8bdcff';ctx.font='bold 34px Arial';ctx.textAlign='center';ctx.fillText(role,192,61);
 const label=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(board),transparent:true,depthWrite:false}));label.position.set(0,2.85,0);g.add(label);
 g.position.set(item.data.site.x+x,item.floorY,item.data.site.z+z);item.g.add(g);
 return {g,arms,phase:index*.8,role,homeX:x,homeZ:z,targetX:x,targetZ:z,walkTimer:1.5+index*.7,step:0};
}
interiors.forEach(item=>{item.staff=item.services.map((_,i)=>lxCreateStaff(item,i))});

// Staff now patrol their work area, turn toward visitors and return to their stations.
function lxUpdateStaff(staff,item,dt){
 staff.walkTimer-=dt;
 const dx=staff.targetX-staff.g.position.x,dz=staff.targetZ-staff.g.position.z;
 const distance=Math.hypot(dx,dz);
 if(distance<.16||staff.walkTimer<=0){
  if(Math.random()<.58){staff.targetX=staff.homeX+(Math.random()-.5)*2.2;staff.targetZ=staff.homeZ+(Math.random()-.5)*2.2}
  else{staff.targetX=staff.homeX;staff.targetZ=staff.homeZ}
  staff.walkTimer=2.5+Math.random()*4;
 }
 const moving=distance>.16;
 if(moving){
  const step=Math.min(distance,dt*.65);
  staff.g.position.x+=dx/distance*step;staff.g.position.z+=dz/distance*step;
  staff.g.rotation.y=Math.atan2(dx,dz);staff.step+=dt*7;
 }else staff.step+=dt*1.5;
 staff.arms.forEach((arm,j)=>{arm.rotation.x=moving?Math.sin(staff.step+j*Math.PI)*.34:Math.sin(staff.step+j)*.045});
}
function lxStaffDialogue(item,staff,index){
 const scripts={
  corporate:['Welcome to LXPHERE Headquarters. How may I direct you?','Security is here to help keep the headquarters safe.','The executive team is working on new LXPHERE projects.'],
  mall:['Welcome to LX Mall! What are you shopping for today?','The food court is open. You can find refreshments nearby.','Tell me what you need and I will help you find it.'],
  hotel:['Welcome to LX Hotel. Do you need a room or assistance?','I can help you with your bags and directions.','Our restaurant is ready to welcome guests.'],
  hospital:['Welcome to LX Hospital. Are you here for an appointment?','The pharmacy counter can help with medicine enquiries.','If this is an emergency, please tell the medical team.'],
  stadium:['Welcome to LX Stadium! Enjoy your visit.','Tickets and match information are available here.','The VIP lounge is upstairs. Let me guide you.']
 };
 const names={corporate:['Receptionist','Security Officer','Office Manager'],mall:['Shop Assistant','Food Court Host','Sales Adviser'],hotel:['Receptionist','Concierge','Restaurant Host'],hospital:['Nurse','Pharmacist','Emergency Officer'],stadium:['Ticket Clerk','Team Staff','VIP Host']};
 const kind=item.data.kind;return {name:(names[kind]||['City Staff'])[index]||staff.role,line:(scripts[kind]||['Welcome to LX City. How can I help?'])[index]||'How can I help you today?'};
}
function lxOpenStaffConversation(item,staff,index){
 const dialogue=lxStaffDialogue(item,staff,index);
 document.querySelector('#lxNpcName').textContent=dialogue.name.toUpperCase();
 document.querySelector('#lxNpcLine').textContent=dialogue.line;
 document.querySelector('#lxNpcTalk small').textContent=item.data.title;
 document.querySelector('#lxNpcTalk').style.display='block';
 document.querySelector('#status').textContent=dialogue.name.toUpperCase()+' • READY TO HELP';
 if('speechSynthesis' in window){window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(dialogue.line);utterance.rate=.92;utterance.pitch=1;window.speechSynthesis.speak(utterance)}
}
function enterInterior(item){if(activeInterior)return;activeInterior=item;item.g.visible=true;player.position.copy(item.spawn);yaw=Math.PI;car=null;walking=true;toast('ENTERED • '+item.data.title);document.querySelector('#status').textContent='LX CITY • '+item.data.title; }
function exitInterior(){if(!activeInterior)return;const item=activeInterior;item.g.visible=false;activeInterior=null;document.querySelector('#lxNpcTalk').style.display='none';if('speechSynthesis' in window)window.speechSynthesis.cancel();player.position.set(item.data.site.x,item.data.site.h+1,item.data.site.z+item.data.site.d/2+5);document.querySelector('#status').textContent='LX CITY • FREE ROAM';toast('Exited • '+item.data.title)}
function interactInterior(){if(!activeInterior)return false;const p=player.position;let best=-1,bestDistance=4.2;activeInterior.staff.forEach((staff,i)=>{const d=Math.hypot(p.x-staff.g.position.x,p.z-staff.g.position.z);if(d<bestDistance){best=i;bestDistance=d}});if(best>=0){lxOpenStaffConversation(activeInterior,activeInterior.staff[best],best);return true}const target=activeInterior.services.find(s=>Math.hypot(p.x-(activeInterior.data.site.x+s.x),p.z-(activeInterior.data.site.z+s.z+3))<3.2);if(target){const i=activeInterior.services.indexOf(target);lxOpenStaffConversation(activeInterior,activeInterior.staff[i],i);return true}toast('Move closer to a staff member or highlighted counter');return true}


// LX CITY MILESTONE 05 — emergency response and police pursuit prototype.
let lxWantedLevel=0,lxCollisionCooldown=0,lxPoliceUnits=[];
const lawHud=document.createElement('div');
lawHud.id='lawHud';
lawHud.innerHTML='<strong>RESPONSE STATUS</strong><div id="wantedStars">☆☆☆☆☆</div><small id="lawMessage">CITY SERVICES • STANDBY</small>';
document.body.appendChild(lawHud);
const lawStyle=document.createElement('style');
lawStyle.textContent='#lawHud{display:none;position:fixed;z-index:7;left:16px;top:190px;padding:10px 12px;min-width:150px;border:1px solid #8bcfff66;border-radius:10px;background:#07182ddd;color:#fff;font:10px Arial;pointer-events:none}#lawHud strong{display:block;font-size:8px;letter-spacing:1.5px;color:#9bcbe8}#wantedStars{font-size:19px;letter-spacing:3px;color:#ffca55;margin:4px 0}#lawMessage{font-size:8px;color:#b8cddd;letter-spacing:.7px}@media(max-width:700px){#lawHud{top:190px;left:10px;padding:8px}}';
document.head.appendChild(lawStyle);
function createResponseVehicle(x,z,type){
 const model=buildVehicle(x,z,type==='POLICE'?0xe6edf2:0xf0f3f4,'LX '+type),g=model.g;
 const stripe=new THREE.Mesh(new THREE.BoxGeometry(2.12,.2,2.2),mat(type==='POLICE'?0x123c69:0x168fbd));stripe.position.set(0,.91,0);g.add(stripe);
 const bar=new THREE.Group();
 for(const side of [-1,1]){const lamp=new THREE.Mesh(new THREE.BoxGeometry(.42,.16,.28),new THREE.MeshBasicMaterial({color:side<0?0x167cff:0xff3030}));lamp.position.set(side*.28,1.88,0);bar.add(lamp)}
 g.add(bar);return {g,bar,type,phase:0,home:new THREE.Vector3(x,0,z)};
}
lxPoliceUnits.push(createResponseVehicle(-76,-8,'POLICE'),createResponseVehicle(76,8,'POLICE'));
const lxAmbulance=createResponseVehicle(77,-4,'AMBULANCE');
lxAmbulance.g.scale.setScalar(1.03);
function setWanted(level,message){
 lxWantedLevel=THREE.MathUtils.clamp(level,0,5);
 document.querySelector('#wantedStars').textContent='★'.repeat(lxWantedLevel)+'☆'.repeat(5-lxWantedLevel);
 document.querySelector('#lawMessage').textContent=message;
 lawHud.style.display='block';
}
function lawResponseLoop(){
 requestAnimationFrame(lawResponseLoop);
 if(paused||creator.style.display!=='none')return;
 const dt=Math.min(clock.getDelta(),.04);
 lxCollisionCooldown=Math.max(0,lxCollisionCooldown-dt);
 // Reckless driving near pedestrians triggers a wanted alert.
 if(!walking&&car&&lxCollisionCooldown===0){
  const hit=people.find(p=>Math.hypot(p.g.position.x-car.g.position.x,p.g.position.z-car.g.position.z)<2.4);
  if(hit){lxCollisionCooldown=7;setWanted(Math.max(1,lxWantedLevel),'POLICE ALERT • VEHICLE INCIDENT');toast('POLICE ALERT • Response units dispatched')}
 }
 const target=walking?player.position:car?car.g.position:player.position;
 lxPoliceUnits.forEach((unit,i)=>{
  unit.phase+=dt*9;
  unit.bar.children.forEach((lamp,j)=>lamp.material.color.setHex((Math.floor(unit.phase)%2===j)?(j===0?0x167cff:0xff3030):0x253344));
  if(lxWantedLevel>0){
   const dx=target.x-unit.g.position.x,dz=target.z-unit.g.position.z,d=Math.hypot(dx,dz);
   if(d>3){const step=Math.min(d,dt*(8+lxWantedLevel*1.8));unit.g.position.x+=dx/d*step;unit.g.position.z+=dz/d*step;unit.g.rotation.y=Math.atan2(dx,dz)}
   if(d<4.5&&lxWantedLevel>0){setWanted(0,'POLICE RESPONSE COMPLETE');toast('Police response complete');}
  }else{
   const dx=unit.home.x-unit.g.position.x,dz=unit.home.z-unit.g.position.z,d=Math.hypot(dx,dz);
   if(d>.5){unit.g.position.x+=dx/d*Math.min(d,dt*2);unit.g.position.z+=dz/d*Math.min(d,dt*2)}
  }
 });
 lxDispatchAmbulance(dt);
 lxAmbulance.phase+=dt*5;
 lxAmbulance.bar.children.forEach((lamp,j)=>lamp.material.color.setHex(Math.floor(lxAmbulance.phase)%2?0xff3030:0xffffff));
}
const clock=new THREE.Clock();
requestAnimationFrame(lawResponseLoop);


// LX CITY MILESTONE 06 — player wallet, starter jobs, shops and purchasable upgrades.
const economy=document.createElement('section');
economy.id='lxEconomy';
economy.innerHTML=`
 <header><div><small>LXPHERE CITY SERVICES</small><strong>PLAYER ECONOMY</strong></div><button id="economyClose" aria-label="Close">×</button></header>
 <div class="wallet"><small>AVAILABLE BALANCE</small><strong id="lxBalance">₦ 0</strong><span>FICTIONAL LX CITY CREDITS • NOT REAL MONEY</span></div>
 <div class="economyTabs"><button class="active" data-tab="jobs">JOBS</button><button data-tab="shop">CITY SHOP</button></div>
 <div id="lxJobs" class="economyContent">
  <article><b>📦 Mall delivery</b><p>Deliver a parcel for LX Mall.</p><small>Reward: 250 LX credits</small><button data-job="delivery">START JOB</button></article>
  <article><b>🚕 City driver</b><p>Take a passenger to the Stadium district.</p><small>Reward: 350 LX credits</small><button data-job="driver">START JOB</button></article>
  <article><b>🧹 City helper</b><p>Help keep the Business District clean.</p><small>Reward: 150 LX credits</small><button data-job="helper">START JOB</button></article>
  <p id="lxJobStatus">Choose a job to begin.</p>
 </div>
 <div id="lxShop" class="economyContent" style="display:none">
  <article><b>👕 LX Streetwear</b><p>Unlock an exclusive city outfit colour.</p><small>Price: 200 LX credits</small><button data-buy="streetwear">BUY</button></article>
  <article><b>🏠 Apartment key</b><p>Register a starter apartment badge.</p><small>Price: 500 LX credits</small><button data-buy="apartment">BUY</button></article>
  <article><b>🚘 Vehicle polish</b><p>Unlock a premium vehicle finish.</p><small>Price: 300 LX credits</small><button data-buy="polish">BUY</button></article>
  <p id="lxShopStatus">Purchases are saved on this device.</p>
 </div>`;
document.body.appendChild(economy);
const economyStyle=document.createElement('style');
economyStyle.textContent=`#lxEconomy{display:none;position:fixed;z-index:30;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,430px);max-height:82vh;overflow:auto;background:#071827f5;border:1px solid #57baff88;border-radius:18px;padding:17px;color:#f5f9ff;font-family:Arial;box-shadow:0 20px 80px #000b}#lxEconomy header{display:flex;justify-content:space-between;align-items:center}#lxEconomy header small,#lxEconomy .wallet small{display:block;color:#83c9f2;font-size:9px;letter-spacing:1.5px}#lxEconomy header strong{font-size:19px}#lxEconomy button{border:1px solid #4da9dc88;background:#123b58;color:white;border-radius:8px;padding:9px 12px;font-weight:bold}#economyClose{font-size:22px}#lxEconomy .wallet{margin:15px 0;padding:14px;border-radius:12px;background:linear-gradient(120deg,#103957,#135f78)}#lxEconomy .wallet strong{display:block;font-size:30px;margin:5px 0}#lxEconomy .wallet span{font-size:8px;color:#a8d8ee}#lxEconomy .economyTabs{display:flex;gap:8px;margin-bottom:12px}#lxEconomy .economyTabs button.active{background:#087fc0}#lxEconomy article{padding:12px;margin:9px 0;background:#102a3e;border:1px solid #31516a;border-radius:11px}#lxEconomy article b{font-size:14px}#lxEconomy article p{font-size:11px;color:#c4d4df;margin:7px 0}#lxEconomy article small{display:block;color:#7ed1ff;margin-bottom:9px}#lxEconomy article button{width:100%}#lxEconomy #lxJobStatus,#lxEconomy #lxShopStatus{font-size:11px;color:#9ed8f6}`;
document.head.appendChild(economyStyle);
let lxOwned=[];
try{const saved=JSON.parse(localStorage.getItem('lxgame.economy')||'null');if(saved){coins=Math.max(coins,Number(saved.coins)||0);lxOwned=Array.isArray(saved.owned)?saved.owned:[]}}catch(e){}
function persistEconomy(){try{localStorage.setItem('lxgame.economy',JSON.stringify({coins,owned:lxOwned}))}catch(e){}document.querySelector('#lxBalance').textContent='₦ '+coins.toLocaleString('en-NG');}
persistEconomy();
const economyOpen=document.createElement('button');economyOpen.id='openEconomy';economyOpen.textContent='JOBS & SHOP';document.body.appendChild(economyOpen);
const openEconomyStyle=document.createElement('style');openEconomyStyle.textContent='#openEconomy{display:none;position:fixed;z-index:9;right:14px;top:145px;padding:10px 13px;border-radius:10px;border:1px solid #72caff99;background:#08243b;color:white;font-weight:bold;font-size:10px}';document.head.appendChild(openEconomyStyle);
economyOpen.addEventListener('click',()=>{economy.style.display='block';paused=true;persistEconomy()});
document.querySelector('#economyClose').addEventListener('click',()=>{economy.style.display='none';paused=false});
document.querySelectorAll('#lxEconomy [data-tab]').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('#lxEconomy [data-tab]').forEach(b=>b.classList.toggle('active',b===btn));document.querySelector('#lxJobs').style.display=btn.dataset.tab==='jobs'?'block':'none';document.querySelector('#lxShop').style.display=btn.dataset.tab==='shop'?'block':'none'}));
let lxActiveJob=null;
const jobTargets={delivery:{name:'Mall delivery',x:-70,z:0,reward:250},driver:{name:'City driver',x:0,z:70,reward:350},helper:{name:'City helper',x:-35,z:-35,reward:150}};
document.querySelectorAll('#lxEconomy [data-job]').forEach(btn=>btn.addEventListener('click',()=>{
 if(lxActiveJob){toast('Finish your current job first');return}
 lxActiveJob=jobTargets[btn.dataset.job];document.querySelector('#lxJobStatus').textContent='ACTIVE: '+lxActiveJob.name+' — travel to the marked destination, then press ACTION.';
 toast('JOB STARTED • '+lxActiveJob.name);economy.style.display='none';paused=false;
}));
document.querySelectorAll('#lxEconomy [data-buy]').forEach(btn=>btn.addEventListener('click',()=>{
 const id=btn.dataset.buy,items={streetwear:200,apartment:500,polish:300},price=items[id];
 if(lxOwned.includes(id)){document.querySelector('#lxShopStatus').textContent='Already unlocked.';return}
 if(coins<price){document.querySelector('#lxShopStatus').textContent='Not enough LX credits yet. Complete jobs first.';return}
 coins-=price;lxOwned.push(id);persistEconomy();document.querySelector('#lxShopStatus').textContent='Unlocked successfully!';toast('PURCHASE COMPLETE • '+id.toUpperCase());
}));
const oldEconomyEnter=document.querySelector('#enterCity');
oldEconomyEnter.addEventListener('click',()=>{economyOpen.style.display='block';persistEconomy()});
const oldMissionAction=document.querySelector('#interact');
oldMissionAction.addEventListener('pointerdown',()=>{
 if(!lxActiveJob)return;
 const p=car?car.g.position:player.position,t=lxActiveJob;
 if(Math.hypot(p.x-t.x,p.z-t.z)<14){coins+=t.reward;toast('JOB COMPLETE • +'+t.reward+' LX credits');document.querySelector('#lxJobStatus').textContent='Completed: '+t.name+'. Choose another job.';lxActiveJob=null;persistEconomy()}
});


// LX CITY MILESTONE 07 — property ownership and business income.
const propertyPanel=document.createElement('section');
propertyPanel.id='lxProperties';
propertyPanel.innerHTML=`
 <header><div><small>LX CITY REAL ESTATE</small><strong>PROPERTIES & BUSINESS</strong></div><button id="propertyClose" aria-label="Close">×</button></header>
 <p class="propertyIntro">Buy a place in LX City and collect fictional business income.</p>
 <div class="propertyWallet">YOUR CREDITS <b id="propertyBalance">0</b></div>
 <div id="propertyList"></div>
 <div class="incomeFooter"><span id="incomeReady">Income is calculated while you are away too.</span><button id="collectIncome">COLLECT INCOME</button></div>
 <small class="propertyNote">GAME CREDITS ONLY • NOT REAL MONEY. Offline income is capped at 24 hours.</small>`;
document.body.appendChild(propertyPanel);
const propertyCss=document.createElement('style');
propertyCss.textContent=`#lxProperties{display:none;position:fixed;z-index:31;left:50%;top:50%;transform:translate(-50%,-50%);width:min(93vw,470px);max-height:84vh;overflow:auto;background:#071827f7;border:1px solid #66c5ff88;border-radius:18px;padding:17px;color:#f5f9ff;font-family:Arial;box-shadow:0 20px 80px #000b}#lxProperties header{display:flex;align-items:center;justify-content:space-between}#lxProperties header small{display:block;color:#83c9f2;font-size:9px;letter-spacing:1.5px}#lxProperties header strong{font-size:17px}#lxProperties button{border:1px solid #4da9dc88;background:#123b58;color:white;border-radius:8px;padding:9px 12px;font-weight:bold}#propertyClose{font-size:22px}.propertyIntro{font-size:11px;color:#b7cad8}.propertyWallet{background:#103957;padding:12px;border-radius:10px;font-size:9px;letter-spacing:1px;color:#9bdcff}.propertyWallet b{display:block;font-size:25px;color:white;margin-top:4px}.propertyCard{margin:10px 0;padding:12px;background:#102a3e;border:1px solid #31516a;border-radius:11px}.propertyCard strong{font-size:13px}.propertyCard p{font-size:10px;color:#b9cbd8;margin:6px 0}.propertyCard small{display:block;color:#7ed1ff;margin-bottom:9px}.propertyCard button{width:100%}.propertyCard button:disabled{opacity:.55}.incomeFooter{display:flex;gap:9px;align-items:center;justify-content:space-between;margin-top:12px}.incomeFooter span{font-size:9px;color:#9ed8f6;flex:1}.propertyNote{display:block;text-align:center;color:#718da3;font-size:8px;margin-top:12px}`;
document.head.appendChild(propertyCss);
const propertyCatalog=[
 {id:'apartment',name:'LX Skyline Apartment',type:'Residential property',price:500,income:8,desc:'A compact home overlooking the central district.'},
 {id:'cafe',name:'LX Corner Café',type:'Small business',price:900,income:18,desc:'A neighbourhood café with steady city customers.'},
 {id:'retail',name:'LX Mall Retail Unit',type:'Retail business',price:1600,income:32,desc:'Own a small retail unit inside the mall.'},
 {id:'office',name:'LXPHERE Office Suite',type:'Commercial property',price:2600,income:55,desc:'A premium office suite in the business district.'}
];
let propertySave={owned:[],lastCollect:Date.now()};
try{const ps=JSON.parse(localStorage.getItem('lxgame.properties')||'null');if(ps&&Array.isArray(ps.owned))propertySave={owned:ps.owned,lastCollect:Number(ps.lastCollect)||Date.now()}}catch(e){}
function propertyIncome(){const elapsed=Math.min(24*60*60*1000,Math.max(0,Date.now()-propertySave.lastCollect));const hourly=propertyCatalog.filter(p=>propertySave.owned.includes(p.id)).reduce((n,p)=>n+p.income,0);return Math.floor(elapsed/3600000*hourly)}
function saveProperties(){try{localStorage.setItem('lxgame.properties',JSON.stringify(propertySave))}catch(e){}}
function renderProperties(){
 document.querySelector('#propertyBalance').textContent='₦ '+coins.toLocaleString('en-NG');
 const list=document.querySelector('#propertyList');list.innerHTML='';
 propertyCatalog.forEach(p=>{
  const owned=propertySave.owned.includes(p.id),card=document.createElement('article');card.className='propertyCard';
  const title=document.createElement('strong');title.textContent=p.name;
  const desc=document.createElement('p');desc.textContent=p.type+' • '+p.desc;
  const meta=document.createElement('small');meta.textContent=owned?'OWNED • '+p.income+' credits / hour':'Price: '+p.price+' credits • Income: '+p.income+' / hour';
  const button=document.createElement('button');button.textContent=owned?'PROPERTY OWNED':'BUY PROPERTY';button.disabled=owned;
  button.addEventListener('click',()=>{if(coins<p.price){toast('NOT ENOUGH LX CREDITS • Complete jobs first');return}coins-=p.price;propertySave.owned.push(p.id);saveProperties();persistEconomy();renderProperties();toast('PROPERTY PURCHASED • '+p.name.toUpperCase())});
  card.append(title,desc,meta,button);list.appendChild(card);
 });
 const ready=propertyIncome();document.querySelector('#incomeReady').textContent=ready+' credits ready to collect • '+propertyCatalog.filter(p=>propertySave.owned.includes(p.id)).reduce((n,p)=>n+p.income,0)+'/hour';
 document.querySelector('#collectIncome').disabled=ready<1;
}
const propertyOpen=document.createElement('button');propertyOpen.id='openProperties';propertyOpen.textContent='PROPERTY';document.body.appendChild(propertyOpen);
const propertyOpenCss=document.createElement('style');propertyOpenCss.textContent='#openProperties{display:none;position:fixed;z-index:9;right:14px;top:190px;padding:10px 13px;border-radius:10px;border:1px solid #72caff99;background:#08243b;color:white;font-weight:bold;font-size:10px}';document.head.appendChild(propertyOpenCss);
propertyOpen.addEventListener('click',()=>{economy.style.display='none';propertyPanel.style.display='block';paused=true;renderProperties()});
document.querySelector('#propertyClose').addEventListener('click',()=>{propertyPanel.style.display='none';paused=false});
document.querySelector('#collectIncome').addEventListener('click',()=>{
 const amount=propertyIncome();if(amount<1){toast('NO INCOME READY YET');return}
 coins+=amount;propertySave.lastCollect=Date.now();saveProperties();persistEconomy();renderProperties();toast('BUSINESS INCOME COLLECTED • +'+amount+' LX CREDITS');
});
document.querySelector('#enterCity').addEventListener('click',()=>{propertyOpen.style.display='block'});


// LX CITY MILESTONE 08 — smarter traffic and pedestrian awareness.
for(const t of traffic)t.currentSpeed=t.speed;
for(const p of people)p.mode='wander';
const cityLifeHud=document.createElement('div');
cityLifeHud.id='cityLifeHud';
cityLifeHud.innerHTML='<b>LX CITY LIVE</b><span>TRAFFIC • PEDESTRIANS • SMART AWARENESS</span>';
document.body.appendChild(cityLifeHud);
const cityLifeCss=document.createElement('style');
cityLifeCss.textContent='#cityLifeHud{position:fixed;z-index:6;left:14px;bottom:14px;padding:8px 11px;border:1px solid #72caff66;border-radius:9px;background:#071827dd;color:#fff;font:9px Arial;pointer-events:none}#cityLifeHud b{display:block;color:#8bd7ff;font-size:10px;letter-spacing:1px}#cityLifeHud span{display:block;margin-top:3px;color:#b6cad8;font-size:7px;letter-spacing:.6px}';
document.head.appendChild(cityLifeCss);


// LX CITY MILESTONE 09 — character needs, food, rest and daily life.
const lifeState={hunger:82,energy:88};
try{const saved=JSON.parse(localStorage.getItem('lxgame.life')||'null');if(saved){lifeState.hunger=THREE.MathUtils.clamp(Number(saved.hunger)||82,0,100);lifeState.energy=THREE.MathUtils.clamp(Number(saved.energy)||88,0,100)}}catch(e){}
const lifeHud=document.createElement('section');
lifeHud.id='lxLife';
lifeHud.innerHTML='<div class="lifeHead"><b>LX LIFE</b><span>PLAYER WELLBEING</span></div><div class="lifeStat"><label>HUNGER</label><div><i id="hungerBar"></i></div><strong id="hungerValue">82%</strong></div><div class="lifeStat"><label>ENERGY</label><div><i id="energyBar"></i></div><strong id="energyValue">88%</strong></div><div class="lifeActions"><button id="lifeEat">🍔 EAT • 35</button><button id="lifeRest">🛏 REST</button></div><small>Fictional LX City gameplay stats</small>';
document.body.appendChild(lifeHud);
const lifeStyle=document.createElement('style');
lifeStyle.textContent='#lxLife{display:none;position:fixed;z-index:8;right:12px;top:235px;width:174px;padding:11px;border:1px solid #70caff77;border-radius:13px;background:#071827eF;color:#fff;font:10px Arial;pointer-events:auto}#lxLife .lifeHead{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}#lxLife .lifeHead b{font-size:12px;color:#8bd7ff;letter-spacing:1px}#lxLife .lifeHead span,#lxLife small{font-size:7px;color:#9cb7c9}#lxLife .lifeStat{display:grid;grid-template-columns:52px 1fr 28px;gap:5px;align-items:center;margin:8px 0}#lxLife .lifeStat label{font-size:8px;color:#c5d7e3}#lxLife .lifeStat div{height:7px;background:#24394a;border-radius:9px;overflow:hidden}#lxLife .lifeStat i{display:block;height:100%;width:80%;background:#48c5a0;border-radius:9px}#lxLife .lifeStat strong{font-size:8px;text-align:right}#lxLife .lifeActions{display:flex;gap:6px;margin:9px 0}#lxLife button{flex:1;padding:8px 4px;border-radius:8px;border:1px solid #6bc8ff66;background:#123c58;color:white;font-size:8px;font-weight:bold}#lxLife small{display:block;text-align:center}@media(max-width:500px){#lxLife{top:auto;bottom:62px;right:9px;width:154px;padding:8px}}';
document.head.appendChild(lifeStyle);
function saveLife(){try{localStorage.setItem('lxgame.life',JSON.stringify(lifeState))}catch(e){}}
function renderLife(){
 for(const [key,label] of [['hunger','hunger'],['energy','energy']]){
  const value=Math.round(lifeState[key]);document.querySelector('#'+label+'Bar').style.width=value+'%';document.querySelector('#'+label+'Value').textContent=value+'%';
  document.querySelector('#'+label+'Bar').style.background=value<25?'#e85d5d':value<55?'#e6b84c':'#48c5a0';
 }
}
document.querySelector('#lifeEat').addEventListener('click',()=>{
 if(coins<35){toast('NOT ENOUGH LX CREDITS • Complete a job');return}
 if(lifeState.hunger>=96){toast('YOU ARE NOT HUNGRY');return}
 coins-=35;lifeState.hunger=Math.min(100,lifeState.hunger+38);persistEconomy();saveLife();renderLife();toast('MEAL ENJOYED • HUNGER RESTORED');
});
document.querySelector('#lifeRest').addEventListener('click',()=>{
 if(lifeState.energy>=96){toast('YOU ARE ALREADY RESTED');return}
 lifeState.energy=Math.min(100,lifeState.energy+48);saveLife();renderLife();toast('REST COMPLETE • ENERGY RESTORED');
});
const previousEnterCity=document.querySelector('#enterCity');
previousEnterCity.addEventListener('click',()=>{lifeHud.style.display='block';renderLife()});
let lifeLastTick=Date.now();
setInterval(()=>{
 if(lifeHud.style.display==='none')return;
 const now=Date.now(),elapsed=Math.min(30000,Math.max(0,now-lifeLastTick));lifeLastTick=now;
 const minutes=elapsed/60000;
 if(!paused&&minutes>0){lifeState.hunger=Math.max(0,lifeState.hunger-minutes*.12);lifeState.energy=Math.max(0,lifeState.energy-minutes*.08);saveLife();renderLife()}
},10000);


// LX CITY MILESTONE 10 — nearby NPC conversations and city discovery.
const npcTalkButton=document.createElement('button');
npcTalkButton.id='lxTalkButton';npcTalkButton.textContent='TALK';
document.body.appendChild(npcTalkButton);
const npcTalkPanel=document.createElement('section');
npcTalkPanel.id='lxNpcTalk';
npcTalkPanel.innerHTML='<small>LX CITY RESIDENT</small><b id="lxNpcName">CITY RESIDENT</b><p id="lxNpcLine">Hello there!</p><button id="lxNpcClose">CLOSE</button>';
document.body.appendChild(npcTalkPanel);
const npcCss=document.createElement('style');
npcCss.textContent='#lxTalkButton{display:none;position:fixed;z-index:10;left:50%;transform:translateX(-50%);bottom:105px;padding:12px 24px;border:1px solid #83d5ff;background:#073553;color:white;border-radius:22px;font-weight:bold;letter-spacing:1px}#lxNpcTalk{display:none;position:fixed;z-index:32;left:50%;bottom:18px;transform:translateX(-50%);width:min(88vw,360px);padding:15px;background:#071827f5;border:1px solid #69caff99;border-radius:15px;color:white;font-family:Arial;box-shadow:0 12px 45px #0009}#lxNpcTalk small{display:block;color:#83cfff;font-size:8px;letter-spacing:1.5px}#lxNpcTalk b{display:block;font-size:16px;margin:5px 0}#lxNpcTalk p{font-size:12px;color:#d1e2ec;line-height:1.5}#lxNpcTalk button{width:100%;padding:9px;border:1px solid #65bce9;background:#123b58;color:white;border-radius:8px}';
document.head.appendChild(npcCss);
const npcNames=['Musa','Amina','Daniel','Zara','Ibrahim','Maryam','David','Fatima','Tunde','Hauwa'];
const npcLines=['Welcome to LX City! Have you visited LX Mall today?','There are new jobs available around the business district.','I heard LXPHERE is opening another office soon.','The city looks beautiful tonight. Stay safe out there!','You can earn credits by taking jobs from the city panel.','The stadium is a great place to visit on match day.','I am saving up to buy my own apartment in LX City.','Try the cafés around the central district. They are lovely!'];
function findNearbyNpc(){const pos=car?car.g.position:player.position;let best=null,bestD=7;for(const p of people){const d=Math.hypot(p.g.position.x-pos.x,p.g.position.z-pos.z);if(d<bestD){best=p;bestD=d}}return best}
npcTalkButton.addEventListener('click',()=>{const npc=findNearbyNpc();if(!npc){toast('NO RESIDENT NEARBY • WALK CLOSER');return}const name=npcNames[Math.floor(Math.random()*npcNames.length)];document.querySelector('#lxNpcName').textContent=name.toUpperCase();document.querySelector('#lxNpcLine').textContent=npcLines[Math.floor(Math.random()*npcLines.length)];npcTalkPanel.style.display='block'});
document.querySelector('#lxNpcClose').addEventListener('click',()=>npcTalkPanel.style.display='none');
document.querySelector('#enterCity').addEventListener('click',()=>{npcTalkButton.style.display='block'});



 // LX WORLD MILESTONE 16 — LX FUEL station and vehicle fuel gameplay.
 const lxFuelStation=new THREE.Group();
 const lxFuelMat=mat(0x1269a6),lxFuelWhite=mat(0xe7edf1),lxFuelDark=mat(0x263746);
 function lxFuelBox(x,y,z,w,h,d,material){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=false;lxFuelStation.add(m);return m}
 lxFuelBox(0,3.9,0,17,.35,10,lxFuelWhite);
 lxFuelBox(0,4.12,0,17,.12,10,lxFuelMat);
 for(const x of [-7.5,7.5])for(const z of [-4,4])lxFuelBox(x,1.9,z,.35,3.8,.35,lxFuelDark);
 for(const x of [-4.8,0,4.8]){
  lxFuelBox(x,1.05,0,1.1,1.8,.9,lxFuelWhite);
  lxFuelBox(x,1.45,.49,.82,.58,.08,lxFuelMat);
  lxFuelBox(x,1.46,.55,.48,.25,.035,lxFuelDark);
  lxFuelBox(x,2.08,.05,.12,.72,.12,lxFuelDark);
  const hose=new THREE.Mesh(new THREE.TorusGeometry(.34,.045,6,12,Math.PI),lxFuelDark);hose.position.set(x+.48,1.5,.2);lxFuelStation.add(hose);
  lxFuelBox(x,2.5,0,.95,.1,.95,lxFuelMat);
 }
 const fuelSign=document.createElement('canvas');fuelSign.width=512;fuelSign.height=128;
 const fctx=fuelSign.getContext('2d');fctx.fillStyle='#08233b';fctx.fillRect(0,0,512,128);fctx.fillStyle='#65caff';fctx.font='900 76px Arial';fctx.textAlign='center';fctx.fillText('LX FUEL',256,88);
 const fuelTex=new THREE.CanvasTexture(fuelSign);fuelTex.colorSpace=THREE.SRGBColorSpace;
 const fuelBoard=new THREE.Mesh(new THREE.PlaneGeometry(9,2.25),new THREE.MeshBasicMaterial({map:fuelTex}));fuelBoard.position.set(0,5.3,5.08);lxFuelStation.add(fuelBoard);
 lxFuelStation.position.set(40,0,14);scene.add(lxFuelStation);
 const lxFuelHud=document.createElement('div');lxFuelHud.id='lxFuelHud';lxFuelHud.innerHTML='<b>FUEL</b><span id="lxFuelValue">100%</span><i><em id="lxFuelBar"></em></i>';
 document.body.appendChild(lxFuelHud);
 const lxFuelStyle=document.createElement('style');
 lxFuelStyle.textContent='#lxFuelHud{display:none;position:fixed;z-index:8;left:14px;top:14px;background:#071827d9;border:1px solid #65caff88;border-radius:10px;padding:9px 12px;color:#fff;font:10px Arial;min-width:82px;pointer-events:none}#lxFuelHud b{display:block;color:#8bd8ff;font-size:9px;letter-spacing:1.5px}#lxFuelHud span{font-size:17px;font-weight:900}#lxFuelHud i{display:block;width:80px;height:5px;background:#34495a;border-radius:5px;margin-top:5px;overflow:hidden}#lxFuelHud em{display:block;height:100%;width:100%;background:#58d49a}';
 document.head.appendChild(lxFuelStyle);
 function lxUpdateFuelHud(){const v=vehicle||vehicles[0],fuel=Math.max(0,Math.round(v.fuel));document.querySelector('#lxFuelValue').textContent=fuel+'%';document.querySelector('#lxFuelBar').style.width=fuel+'%';document.querySelector('#lxFuelBar').style.background=fuel<20?'#ef615b':'#58d49a'}
 document.querySelector('#enterCity').addEventListener('click',()=>{lxFuelHud.style.display='block';lxUpdateFuelHud()});

// LX WORLD VISUAL MILESTONE 14 — living sky, day/night cycle and street lighting.
const lxClockHud=document.createElement('div');
lxClockHud.id='lxClockHud';lxClockHud.innerHTML='<b id="lxClockTime">08:00</b><span id="lxClockPhase">MORNING • LX CITY</span>';
document.body.appendChild(lxClockHud);
const lxClockCss=document.createElement('style');
lxClockCss.textContent='#lxClockHud{display:none;position:fixed;z-index:7;right:14px;top:14px;padding:9px 12px;border:1px solid #b7e4ff66;border-radius:10px;background:#071827c9;color:white;font:10px Arial;pointer-events:none;text-align:right}#lxClockHud b{display:block;font-size:17px;letter-spacing:1px}#lxClockHud span{font-size:8px;color:#b8d9e9;letter-spacing:1px}';
document.head.appendChild(lxClockCss);
let lxGameMinutes=8*60;
const lxSkyDay=new THREE.Color(0x91b6c9),lxSkySunset=new THREE.Color(0xd18b68),lxSkyNight=new THREE.Color(0x101c36);
const lxAmbient=scene.children.find(o=>o.isHemisphereLight);
const lxWindowLights=[];
scene.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&o.material.color.getHex()===0x78aabe)lxWindowLights.push(o)});
function lxUpdateClock(){
 lxGameMinutes=(lxGameMinutes+1)%1440;
 const hh=Math.floor(lxGameMinutes/60),mm=lxGameMinutes%60;
 document.querySelector('#lxClockTime').textContent=String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
 const night=hh<6||hh>=19,evening=hh>=17&&hh<19,morning=hh>=6&&hh<9;
 document.querySelector('#lxClockPhase').textContent=night?'NIGHT • LX CITY':evening?'SUNSET • LX CITY':morning?'MORNING • LX CITY':'DAYTIME • LX CITY';
 const sky=night?lxSkyNight:evening?lxSkySunset:lxSkyDay;
 scene.background.copy(sky);scene.fog.color.copy(sky);
 const daylight = night ? 0.18 : evening ? 0.65 : morning ? 0.9 : 1;
 sun.intensity = night ? 0.12 : evening ? 1.05 : 2.2;
 if(lxAmbient)lxAmbient.intensity = night ? 0.48 : 1.8;
 sun.position.set(-60, night ? 24 : 100, 45);
 lxWindowLights.forEach(m=>{m.material.emissive=new THREE.Color(night?0x8acfff:0x000000);m.material.emissiveIntensity = night ? 0.75 : 0});
}
setInterval(lxUpdateClock,1200);
document.querySelector('#enterCity').addEventListener('click',()=>{lxClockHud.style.display='block';lxUpdateClock()});


// LX WORLD VISUAL MILESTONE 15 — mobile-friendly rain and weather controls.
const lxWeatherButton=document.createElement('button');
lxWeatherButton.id='lxWeatherButton';lxWeatherButton.textContent='RAIN: OFF';
const lxButtons=document.querySelector('#gameButtons');
if(lxButtons)lxButtons.appendChild(lxWeatherButton);
const lxWeatherCss=document.createElement('style');
lxWeatherCss.textContent='#lxWeatherButton{width:60px!important;height:38px!important;font-size:8px!important}';
document.head.appendChild(lxWeatherCss);
const lxRainCount=480,lxRainPositions=new Float32Array(lxRainCount*3);
for(let i=0;i<lxRainCount;i++){lxRainPositions[i*3]=(Math.random()-.5)*190;lxRainPositions[i*3+1]=Math.random()*55;lxRainPositions[i*3+2]=(Math.random()-.5)*190}
const lxRainGeo=new THREE.BufferGeometry();
lxRainGeo.setAttribute('position',new THREE.BufferAttribute(lxRainPositions,3));
const lxRain=new THREE.Points(lxRainGeo,new THREE.PointsMaterial({color:0xb8dcff,size:.13,transparent:true,opacity:.7}));
lxRain.visible=false;scene.add(lxRain);
let lxRainOn=false;
lxWeatherButton.addEventListener('click',()=>{
 lxRainOn=!lxRainOn;lxRain.visible=lxRainOn;
 lxWeatherButton.textContent=lxRainOn?'RAIN: ON':'RAIN: OFF';
 scene.fog.near=lxRainOn?55:100;scene.fog.far=lxRainOn?230:330;
 toast(lxRainOn?'RAIN STARTED • LX CITY':'RAIN STOPPED • CLEAR WEATHER');
});
function lxAnimateWeather(dt){
 if(!lxRainOn)return;
 const a=lxRainGeo.attributes.position;
 for(let i=0;i<lxRainCount;i++){
  let y=a.array[i*3+1]-dt*34;
  if(y<.5){y=38+Math.random()*20;a.array[i*3]=(Math.random()-.5)*190;a.array[i*3+2]=(Math.random()-.5)*190}
  a.array[i*3+1]=y;
 }
 a.needsUpdate=true;
}
const lxWeatherLoop=()=>{requestAnimationFrame(lxWeatherLoop);if(!paused&&document.querySelector('#creator').style.display==='none')lxAnimateWeather(.033)};
requestAnimationFrame(lxWeatherLoop);
document.querySelector('#enterCity').addEventListener('click',()=>{lxWeatherButton.style.display='block'});


// LX CITY MILESTONE 18 — police station, ambulance dispatch and working traffic signals.
const lxCivicStation=new THREE.Group();
function lxCivicBox(x,y,z,w,h,d,color){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;lxCivicStation.add(m);return m;
}
lxCivicBox(0,4.4,0,22,8.8,15,0x9eabb3);
lxCivicBox(0,9,0,23,.55,16,0x263b4d);
lxCivicBox(0,2.1,7.58,7,4.2,.22,0x173c5a);
lxCivicBox(-7,2.1,7.58,5,4.2,.22,0x173c5a);
lxCivicBox(7,2.1,7.58,5,4.2,.22,0x173c5a);
lxCivicBox(0,1.7,7.76,2.4,3.4,.12,0x4b829a);
lxCivicBox(0,7.1,7.72,17,1.8,.3,0x0b2941);
const lxPoliceSign=document.createElement('canvas');lxPoliceSign.width=640;lxPoliceSign.height=160;
const lxPoliceCtx=lxPoliceSign.getContext('2d');lxPoliceCtx.fillStyle='#0b2941';lxPoliceCtx.fillRect(0,0,640,160);lxPoliceCtx.fillStyle='#e8f5ff';lxPoliceCtx.font='900 72px Arial';lxPoliceCtx.textAlign='center';lxPoliceCtx.fillText('LX POLICE',320,104);
const lxPoliceTexture=new THREE.CanvasTexture(lxPoliceSign);lxPoliceTexture.colorSpace=THREE.SRGBColorSpace;
const lxPoliceBoard=new THREE.Mesh(new THREE.PlaneGeometry(13,3.25),new THREE.MeshBasicMaterial({map:lxPoliceTexture}));lxPoliceBoard.position.set(0,7.1,7.9);lxCivicStation.add(lxPoliceBoard);
lxCivicStation.position.set(-70,0,70);scene.add(lxCivicStation);

// Ambulance bay markings and a clear emergency entrance at the existing hospital.
const lxHospitalBay=new THREE.Group();
for(let i=0;i<3;i++){
 const stripe=new THREE.Mesh(new THREE.BoxGeometry(.18,.035,11),mat(0xe7edf2));stripe.position.set(-5+i*5,.03,0);lxHospitalBay.add(stripe);
}
const hSign=document.createElement('canvas');hSign.width=512;hSign.height=128;
const hctx=hSign.getContext('2d');hctx.fillStyle='#f4f8fb';hctx.fillRect(0,0,512,128);hctx.fillStyle='#087dbb';hctx.font='900 68px Arial';hctx.textAlign='center';hctx.fillText('EMERGENCY',256,88);
const hTex=new THREE.CanvasTexture(hSign);hTex.colorSpace=THREE.SRGBColorSpace;
const hBoard=new THREE.Mesh(new THREE.PlaneGeometry(10,2.5),new THREE.MeshBasicMaterial({map:hTex}));hBoard.position.set(0,4.7,0);lxHospitalBay.add(hBoard);
lxHospitalBay.position.set(70,0,17);scene.add(lxHospitalBay);

let lxAmbulanceCalled=false;
function lxDispatchAmbulance(dt){
 if(!lxAmbulanceCalled)return;
 const target=walking?player.position:car?car.g.position:player.position;
 const dx=target.x-lxAmbulance.g.position.x,dz=target.z-lxAmbulance.g.position.z,d=Math.hypot(dx,dz);
 if(d>5){
  const step=Math.min(d,dt*15);
  lxAmbulance.g.position.x+=dx/d*step;lxAmbulance.g.position.z+=dz/d*step;
  lxAmbulance.g.rotation.y=Math.atan2(dx,dz);
 }else{
  lxAmbulanceCalled=false;
  toast('LX AMBULANCE ARRIVED • MEDICAL TEAM ON SITE');
 }
}

// Nine compact traffic-light posts. The same signal cycle controls traffic cars.
const lxTrafficSignals=[];
function lxBuildSignal(x,z){
 const g=new THREE.Group(),poleMat=mat(0x263746),caseMat=mat(0x111b25);
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,5.2,8),poleMat);pole.position.y=2.6;g.add(pole);
 const housing=new THREE.Mesh(new THREE.BoxGeometry(.62,1.65,.48),caseMat);housing.position.set(0,4.65,0);g.add(housing);
 const bulbs=[];
 [0.5,0,-.5].forEach((y,i)=>{
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),new THREE.MeshBasicMaterial({color:0x26313a}));bulb.position.set(0,4.65+y,.26);g.add(bulb);bulbs.push(bulb);
 });
 g.position.set(x,0,z);scene.add(g);lxTrafficSignals.push({g,bulbs});
}
for(const x of [-70,0,70])for(const z of [-70,0,70])lxBuildSignal(x-8,z-8);
let lxSignalClock=0;
function lxTrafficIsRed(t){
 const phase=lxSignalClock%16;
 const xGreen=phase<8;
 const pos=t.axis==='x'?t.g.position.x:t.g.position.z;
 const next=t.dir>0?Math.ceil((pos+.15)/70)*70:Math.floor((pos-.15)/70)*70;
 const distance=(next-pos)*t.dir;
 const nearJunction=distance>=0&&distance<9&&Math.abs(t.base%70)<7;
 return nearJunction&&(t.axis==='x'?!xGreen:xGreen);
}
function lxUpdateSignals(dt){
 lxSignalClock+=dt;
 const xGreen=lxSignalClock%16<8;
 lxTrafficSignals.forEach(({bulbs})=>{
  bulbs[0].material.color.setHex(xGreen?0x26313a:0xff332b);
  bulbs[1].material.color.setHex(0x302b20);
  bulbs[2].material.color.setHex(xGreen?0x35d47a:0x26313a);
 });
}
const lxCivicLoop=()=>{
 requestAnimationFrame(lxCivicLoop);
 if(paused||creator.style.display!=='none')return;
 const dt=.033;lxUpdateSignals(dt);lxDispatchAmbulance(dt);
};
requestAnimationFrame(lxCivicLoop);
document.querySelector('#enterCity').addEventListener('click',()=>{
 lawHud.style.display='block';
 toast('CITY SERVICES ONLINE • POLICE, HOSPITAL & TRAFFIC CONTROL');
});


// LX CITY MILESTONE 19 — enterable civic buildings, shops and player health.
const lxInteriorOverlay=document.createElement('div');
lxInteriorOverlay.id='lxInteriorOverlay';
lxInteriorOverlay.style.cssText='display:none;position:fixed;inset:0;z-index:30;background:#06111bee;color:#fff;font:14px Arial;overflow:auto;padding:22px;box-sizing:border-box';
document.body.appendChild(lxInteriorOverlay);
let lxInside=null,lxHealth=100,lxCash=250,lxLastHeal=0;
function lxInteriorClose(){
 lxInteriorOverlay.style.display='none';
 if(lxInside){lxInside.visible=false;lxInside=null}
 toast('EXITED BUILDING');
}
function lxInteriorOpen(kind,title,items){
 if(lxInside)return;
 const g=new THREE.Group();g.visible=false;
 const floor=new THREE.Mesh(new THREE.BoxGeometry(18,.25,14),mat(0x8c969d));floor.position.y=.1;g.add(floor);
 const wallMat=mat(0xd9e0e4),dark=mat(0x263747),wood=mat(0x805438);
 for(const [x,y,z,w,h,d] of [[0,2,-7,18,4,.3],[0,2,7,18,4,.3],[-9,2,0,.3,4,14],[9,2,0,.3,4,14]]){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),wallMat);m.position.set(x,y,z);g.add(m)
 }
 const lamp=new THREE.PointLight(0xffe5b5,1.1,24);lamp.position.set(0,3.5,0);g.add(lamp);
 for(let i=0;i<3;i++){
  const shelf=new THREE.Mesh(new THREE.BoxGeometry(3,2.2,.55),dark);shelf.position.set(-6+i*6,1.2,-5);g.add(shelf);
  for(let j=0;j<3;j++){const box=new THREE.Mesh(new THREE.BoxGeometry(.62,.5,.48),mat([0x3c8dba,0xd28b43,0x4a9b68][(i+j)%3]));box.position.set(-7.05+i*6+j*.95,1+j*.02,-4.62);g.add(box)}
 }
 for(let i=0;i<4;i++){
  const table=new THREE.Mesh(new THREE.BoxGeometry(1.8,.18,1.2),wood);table.position.set(-5+(i%2)*10,.9,1+Math.floor(i/2)*3);g.add(table);
  for(const [dx,dz] of [[-.7,-.45],[.7,-.45],[-.7,.45],[.7,.45]]){
   const leg=new THREE.Mesh(new THREE.BoxGeometry(.12,.85,.12),dark);leg.position.set(table.position.x+dx,.43,table.position.z+dz);g.add(leg)
  }
 }
 g.position.set(player.position.x+20,0,player.position.z+20);scene.add(g);lxInside=g;
 lxInteriorOverlay.innerHTML='<button id="lxInteriorExit" style="float:right;background:#1683c5;color:white;border:0;border-radius:8px;padding:12px">EXIT BUILDING</button><h1 style="color:#70caff">LX '+title+'</h1><p>Welcome inside. Explore this building and use the services below.</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:12px">'+items.map((it,i)=>'<button data-lx-service="'+i+'" style="background:#15314a;color:white;border:1px solid #4d88aa;border-radius:12px;padding:18px;text-align:left"><b>'+it.name+'</b><p>'+it.desc+'</p></button>').join('')+'</div><p id="lxInteriorMessage" style="color:#8fe0b8"></p>';
 lxInteriorOverlay.style.display='block';
 document.querySelector('#lxInteriorExit').onclick=lxInteriorClose;
 lxInteriorOverlay.querySelectorAll('[data-lx-service]').forEach((b,i)=>b.onclick=()=>items[i].run());
}
function lxMessage(t){const el=document.querySelector('#lxInteriorMessage');if(el)el.textContent=t}
function lxHealthHud(){
 let el=document.querySelector('#lxHealthHud');
 if(!el){el=document.createElement('div');el.id='lxHealthHud';el.style.cssText='position:fixed;right:12px;top:12px;z-index:12;background:#071827dd;color:white;border:1px solid #6bbce5;border-radius:10px;padding:10px;font:12px Arial;pointer-events:none';document.body.appendChild(el)}
 el.innerHTML='❤️ HEALTH '+Math.round(lxHealth)+'%<br>💵 $'+lxCash;
}
function lxHeal(){lxHealth=100;lxHealthHud();lxMessage('Medical treatment complete. Health restored to 100%.')}
function lxOpenShop(){lxInteriorOpen('shop','SUPERMARKET',[
 {name:'Buy water • $5',desc:'Restore a little health.',run:()=>{if(lxCash<5)return lxMessage('Not enough cash.');lxCash-=5;lxHealth=Math.min(100,lxHealth+8);lxHealthHud();lxMessage('Water purchased. Health +8%.')}},
 {name:'Buy food • $15',desc:'Restore more health.',run:()=>{if(lxCash<15)return lxMessage('Not enough cash.');lxCash-=15;lxHealth=Math.min(100,lxHealth+25);lxHealthHud();lxMessage('Food purchased. Health +25%.')}},
 {name:'Checkout',desc:'View your current balance.',run:()=>lxMessage('Available cash: $'+lxCash)}
])}
function lxOpenHospital(){lxInteriorOpen('hospital','HOSPITAL',[
 {name:'Medical treatment • $20',desc:'Restore player health.',run:()=>{if(lxCash<20)return lxMessage('Not enough cash.');lxCash-=20;lxHeal()}},
 {name:'Emergency desk',desc:'Request an ambulance.',run:()=>{lxAmbulanceCalled=true;lxMessage('Ambulance dispatched to your location.')}},
 {name:'Health check',desc:'Check your condition.',run:()=>lxMessage('Current health: '+Math.round(lxHealth)+'%.')}
])}
function lxOpenPolice(){lxInteriorOpen('police','POLICE STATION',[
 {name:'Front desk',desc:'Speak to the duty officer.',run:()=>lxMessage('Welcome to LX Police. How can we help?')},
 {name:'Clear wanted status',desc:'Resolve your current wanted level.',run:()=>{if(lxWantedLevel>0)setWanted(0,'POLICE DESK • CASE CLOSED');lxMessage('Police status checked.')}},
 {name:'Report assistance',desc:'Request public safety help.',run:()=>lxMessage('Your report has been registered.')}
])}
function lxOpenRestaurant(){lxInteriorOpen('restaurant','RESTAURANT',[
 {name:'Meal • $12',desc:'Restore 20% health.',run:()=>{if(lxCash<12)return lxMessage('Not enough cash.');lxCash-=12;lxHealth=Math.min(100,lxHealth+20);lxHealthHud();lxMessage('Meal served. Health +20%.')}},
 {name:'Drink • $5',desc:'Restore 8% health.',run:()=>{if(lxCash<5)return lxMessage('Not enough cash.');lxCash-=5;lxHealth=Math.min(100,lxHealth+8);lxHealthHud();lxMessage('Drink served.')}}
])}
function lxOpenHouse(){lxInteriorOpen('house','LX HOME',[
 {name:'Rest',desc:'Recover your health.',run:()=>{lxHeal();lxMessage('You rested at home. Health restored.')}},
 {name:'Home status',desc:'View your home.',run:()=>lxMessage('Welcome home. This is your LX CITY residence.')}
])}
function lxFindBuilding(){
 const p=player.position;
 const list=[
 {x:70,z:0,r:19,open:lxOpenHospital},
 {x:-70,z:70,r:19,open:lxOpenPolice},
 {x:40,z:14,r:17,open:()=>lxInteriorOpen('fuel','LX FUEL',[
  {name:'Refuel vehicle',desc:'Fill your current vehicle.',run:()=>{const v=vehicle||vehicles[0];v.fuel=100;lxUpdateFuelHud();lxMessage(v.model+' refuelled to 100%.')}},
  {name:'Station desk',desc:'Fuel station services.',run:()=>lxMessage('Welcome to LX FUEL.')}
 ])},
 {x:-42,z:0,r:15,open:lxOpenShop},
 {x:0,z:-42,r:15,open:lxOpenRestaurant},
 {x:0,z:42,r:15,open:lxOpenHouse}
 ];
 let best=null,dist=Infinity;
 for(const b of list){const d=Math.hypot(p.x-b.x,p.z-b.z);if(d<b.r&&d<dist){best=b;dist=d}}
 return best;
}
const lxOldAction=action;
action=function(){
 if(lxInteriorOverlay.style.display==='block'){lxInteriorClose();return}
 if(walking){
  const b=lxFindBuilding();
  if(b){b.open();return}
 }
 lxOldAction();
};
document.querySelector('#enterCity').addEventListener('click',lxHealthHud);

document.querySelector('#enterCity').addEventListener('click',()=>{lxBusHud.style.display='block';toast('LX CITY BUS NETWORK • CITY LOOP ACTIVE')});
let previewLast=0;function preview(now=0){if(creator.style.display==='none'||document.hidden)return;requestAnimationFrame(preview);if(now-previewLast<50)return;previewLast=now;avatar.rotation.y=Math.sin(now*.00045)*.18;const r=document.querySelector('.avatar-stage').getBoundingClientRect();previewRenderer.setSize(Math.max(1,Math.floor(r.width)),Math.max(1,Math.floor(r.height)),false);avatarCamera.aspect=r.width/Math.max(1,r.height);avatarCamera.updateProjectionMatrix();previewRenderer.render(avatarScene,avatarCamera)}preview();

// LX GAME WORLD SYSTEMS — mission loop, traffic, pedestrians, map, day/night and local saves.
const extras=document.querySelector('#gameExtras'),pauseScreen=document.querySelector('#pauseScreen');
const missionTitle=document.querySelector('#missionTitle'),missionText=document.querySelector('#missionText'),missionBar=document.querySelector('#missionBar');
const mini=document.querySelector('#minimap'),mctx=mini.getContext('2d');
let paused=false,night=false,mapVisible=true,missionStep=0,coins=0,worldClock=0;
const missionList=[
 {title:'FIRST STEPS',text:'Visit the LXPHERE Headquarters in the city centre.',x:0,z:0,reward:100},
 {title:'CITY DISCOVERY',text:'Find the LX Mall and explore the business district.',x:-70,z:0,reward:150},
 {title:'THE NEXT CHAPTER',text:'Drive to the LX Stadium and discover the sports district.',x:0,z:70,reward:250},
 {title:'CITY EXPLORER',text:'Reach the LX Hospital and complete your first city tour.',x:70,z:0,reward:400}
];
function setMission(){const m=missionList[missionStep];if(!m){missionTitle.textContent='CITY EXPLORER';missionText.textContent='All introductory missions complete. Keep exploring LX City!';missionBar.style.width='100%';return}missionTitle.textContent=m.title;missionText.textContent=m.text;missionBar.style.width=(missionStep/missionList.length*100)+'%'}
function toast(t){const el=document.querySelector('#toast');el.textContent=t;el.style.opacity='1';clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.style.opacity='0',2300)}
function saveProgress(){try{localStorage.setItem('lxgame.progress',JSON.stringify({missionStep,coins,player:{x:player.position.x,z:player.position.z},night}))}catch(e){}toast('Progress saved on this device')}
function loadProgress(){try{const p=JSON.parse(localStorage.getItem('lxgame.progress')||'null');if(p){missionStep=Math.min(p.missionStep||0,missionList.length);coins=p.coins||0;if(p.player){player.position.x=p.player.x||-19;player.position.z=p.player.z||-19}night=!!p.night}}catch(e){}setMission()}
loadProgress();
const traffic=[];
function makeCar(x,z,color,axis,dir){const model=buildVehicle(x,z,color,'LX CITY TRAFFIC');const g=model.g;g.rotation.y=axis==='x'?(dir>0?Math.PI/2:-Math.PI/2):(dir>0?Math.PI:0);traffic.push({g,axis,dir,speed:5+rand()*4,base:axis==='x'?z:x,phase:rand()*6.28})}
for(let i=0;i<(isSmallDevice?6:10);i++){const lane=i%2?3.7:-3.7;makeCar(-100+rand()*200,Math.floor(i/2)*70+lane,[0x2474b9,0xd9dfe5,0xb63c32,0x252a31,0xc69b38][i%5],'x',i%2?1:-1)}
for(let i=0;i<(isSmallDevice?4:8);i++){const lane=i%2?3.7:-3.7;makeCar(Math.floor(i/2)*70+lane,-100+rand()*200,[0x2474b9,0xd9dfe5,0xb63c32,0x252a31][i%4],'z',i%2?1:-1)}
const people=[];
function makePerson(x,z){
 const g=new THREE.Group(),tone=[0x9b6244,0xe0ad83,0x6d4435,0xf0c6a0][Math.floor(rand()*4)],skin=mat(tone),cloth=mat([0x2463a5,0x9b4938,0x4b7455,0x333b4c][Math.floor(rand()*4)]),pants=mat(0x263342);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.22,.55,4,7),cloth);torso.position.y=1.05;g.add(torso);
 const hd=new THREE.Mesh(new THREE.SphereGeometry(.19,10,8),skin);hd.position.y=1.65;g.add(hd);
 const arms=[],legs=[];
 for(const side of [-1,1]){
  const arm=new THREE.Group();arm.position.set(side*.25,1.3,0);
  const armMesh=new THREE.Mesh(new THREE.CapsuleGeometry(.075,.38,3,6),cloth);armMesh.position.y=-.25;arm.add(armMesh);g.add(arm);arms.push(arm);
  const leg=new THREE.Group();leg.position.set(side*.12,.72,0);
  const legMesh=new THREE.Mesh(new THREE.CapsuleGeometry(.09,.42,3,6),pants);legMesh.position.y=-.25;leg.add(legMesh);g.add(leg);legs.push(leg);
 }
 g.position.set(x,0,z);scene.add(g);const angle=rand()*6.28;people.push({g,angle,step:rand()*4,arms,legs,originX:x,originZ:z,destinationX:x+Math.cos(angle)*8,destinationZ:z+Math.sin(angle)*8,pauseTimer:rand()*2,activityTimer:8+rand()*14,activity:'walking',walkSpeed:.75+rand()*.4,mode:'commute',mood:['CALM','BUSY','RELAXED'][Math.floor(rand()*3)]});
}
for(let i=0;i<(isSmallDevice?9:18);i++){const x=(rand()-.5)*180,z=(rand()-.5)*180;if(Math.abs(x%70)>10&&Math.abs(z%70)>10)makePerson(x,z)}
const markers=[];
for(const m of missionList){const ring=new THREE.Mesh(new THREE.TorusGeometry(4,.22,8,36),new THREE.MeshBasicMaterial({color:0x43c7ff}));ring.rotation.x=Math.PI/2;ring.position.set(m.x,.35,m.z);scene.add(ring);const beam=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,5,8),new THREE.MeshBasicMaterial({color:0x43c7ff,transparent:true,opacity:.3}));beam.position.set(m.x,2.8,m.z);scene.add(beam);markers.push({ring,beam})}
function drawMap(){mctx.clearRect(0,0,180,180);mctx.fillStyle='#142638';mctx.fillRect(0,0,180,180);mctx.strokeStyle='#788b9b';mctx.lineWidth=5;for(const v of [22,90,158]){mctx.beginPath();mctx.moveTo(v,0);mctx.lineTo(v,180);mctx.stroke();mctx.beginPath();mctx.moveTo(0,v);mctx.lineTo(180,v);mctx.stroke()}mctx.fillStyle='#48bfff';for(const s of sites){mctx.fillRect(90+s.x*.68-3,90+s.z*.68-3,6,6)}mctx.fillStyle='#fff';mctx.beginPath();mctx.arc(90+player.position.x*.68,90+player.position.z*.68,4,0,Math.PI*2);mctx.fill();mctx.strokeStyle='#fff';mctx.beginPath();mctx.moveTo(90+player.position.x*.68,90+player.position.z*.68);mctx.lineTo(90+player.position.x*.68+Math.sin(yaw)*10,90+player.position.z*.68-Math.cos(yaw)*10);mctx.stroke()}
document.querySelector('#mapToggle').addEventListener('click',()=>{mapVisible=!mapVisible;mini.style.display=mapVisible?'block':'none'});
document.querySelector('#dayToggle').addEventListener('click',()=>{night=!night;scene.background=new THREE.Color(night?0x101c35:0x91b6c9);scene.fog.color.copy(scene.background);sun.intensity=night?.45:2.2;sun.color.set(night?0x789bdc:0xffedcf);if(typeof streetLights!=='undefined')streetLights.forEach(light=>light.intensity=night?1.35:0);toast(night?'Night mode enabled':'Daylight restored')});
document.querySelector('#pauseGame').addEventListener('click',()=>{paused=true;pauseScreen.style.display='block'});
document.querySelector('#resumeGame').addEventListener('click',()=>{paused=false;pauseScreen.style.display='none'});
document.querySelector('#saveGame').addEventListener('click',saveProgress);
document.querySelector('#restartGame').addEventListener('click',()=>{saveProgress();pauseScreen.style.display='none';extras.style.display='none';creator.style.display='block';document.querySelector('#controls').style.display='none';paused=false;preview()});
document.querySelector('#enterCity').addEventListener('click',()=>{extras.style.display='block';loadProgress();toast('LX City systems online • Follow your first objective')});
document.querySelector('#interact').addEventListener('pointerdown',()=>{if(!paused&&missionStep<missionList.length){const m=missionList[missionStep];if(Math.hypot(player.position.x-m.x,player.position.z-m.z)<13){coins+=m.reward;missionStep++;setMission();toast('MISSION COMPLETE • +'+m.reward+' LX credits');saveProgress()}}});
// LX CITY MILESTONE 24 — public bus network, stops and passenger boarding.
const lxBusStops=[
 {name:'LX MALL',x:-70,z:-10},{name:'LXPHERE HQ',x:0,z:-10},
 {name:'LX HOSPITAL',x:70,z:-10},{name:'LX HOTEL',x:10,z:-70},
 {name:'LX STADIUM',x:10,z:70},{name:'LX POLICE',x:-70,z:70}
];
const lxBusRoute=[lxBusStops[0],lxBusStops[1],lxBusStops[2],{name:'NORTH TURN',x:70,z:-70},lxBusStops[3],lxBusStops[4],{name:'WEST TURN',x:-70,z:70},lxBusStops[5],lxBusStops[0]];
function lxCreateCityBus(){
 const g=new THREE.Group(),paint=new THREE.MeshStandardMaterial({color:0x087db7,roughness:.38,metalness:.3}),glass=new THREE.MeshStandardMaterial({color:0x142d3c,roughness:.2,metalness:.35}),rubber=mat(0x101318),white=mat(0xe8f2f5);
 const part=(geo,ma,x,y,z)=>{const m=new THREE.Mesh(geo,ma);m.position.set(x,y,z);m.castShadow=true;g.add(m);return m};
 part(new THREE.BoxGeometry(2.65,2.55,7.2),paint,0,1.55,0);
 part(new THREE.BoxGeometry(2.68,.22,7.25),white,0,.38,0);
 part(new THREE.BoxGeometry(2.5,.85,6.55),glass,0,2.12,-.02);
 part(new THREE.BoxGeometry(2.72,.22,1.15),paint,0,2.88,0);
 for(const z of [-2.55,-1.25,.1,1.45,2.65]){part(new THREE.BoxGeometry(.045,.76,.06),white,-1.34,2.12,z);part(new THREE.BoxGeometry(.045,.76,.06),white,1.34,2.12,z)}
 for(const x of [-1.05,1.05])for(const z of [-2.35,2.35]){const wheel=part(new THREE.CylinderGeometry(.48,.48,.25,12),rubber,x,.55,z);wheel.rotation.z=Math.PI/2}
 for(const x of [-.78,.78])part(new THREE.BoxGeometry(.38,.22,.12),white,x,1.05,3.64);
 const board=document.createElement('canvas');board.width=512;board.height=128;const ctx=board.getContext('2d');ctx.fillStyle='#06243a';ctx.fillRect(0,0,512,128);ctx.fillStyle='#8ee0ff';ctx.font='900 64px Arial';ctx.textAlign='center';ctx.fillText('LX CITY BUS',256,88);
 const tex=new THREE.CanvasTexture(board);tex.colorSpace=THREE.SRGBColorSpace;
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.55),new THREE.MeshBasicMaterial({map:tex}));sign.position.set(0,2.95,3.66);g.add(sign);
 g.position.set(lxBusRoute[0].x,0,lxBusRoute[0].z);scene.add(g);return {g,segment:0,progress:0,stopTimer:3.5,passengers:[],capacity:12};
}
const lxCityBuses=isSmallDevice?[lxCreateCityBus()]:[lxCreateCityBus(),lxCreateCityBus()];
lxCityBuses.forEach((bus,i)=>{if(i){bus.segment=3;const p=lxBusRoute[3];bus.g.position.set(p.x,0,p.z);}});
const lxBusHud=document.createElement('div');lxBusHud.id='lxBusHud';lxBusHud.innerHTML='<b>LX CITY BUS</b><span id="lxBusStatus">CITY LOOP • WAITING</span><small id="lxBusPassengers">PASSENGERS 0/12</small>';document.body.appendChild(lxBusHud);
const lxBusCss=document.createElement('style');lxBusCss.textContent='#lxBusHud{display:none;position:fixed;z-index:9;left:12px;bottom:76px;max-width:190px;padding:9px 12px;border:1px solid #63c9f088;border-radius:10px;background:#071827df;color:#fff;font:10px Arial;pointer-events:none}#lxBusHud b{display:block;color:#8bdcff;font-size:9px;letter-spacing:1.3px}#lxBusHud span,#lxBusHud small{display:block;margin-top:4px;font-size:9px}';document.head.appendChild(lxBusCss);
function lxBusUpdate(dt){
 for(const bus of lxCityBuses){
  if(bus.stopTimer>0){
   bus.stopTimer-=dt;
   if(bus.stopTimer<=0){
    const stop=lxBusRoute[bus.segment];
    bus.passengers=bus.passengers.filter(passenger=>{
     if(passenger.leaveAt===bus.segment){const person=passenger.person;person.onBus=false;person.g.visible=true;person.g.position.set(stop.x+(rand()-.5)*4,0,stop.z+4+rand()*2);person.mode='commute';person.activity='walking';person.destinationX=person.g.position.x+(rand()-.5)*18;person.destinationZ=person.g.position.z+(rand()-.5)*18;return false}return true;
    });
    if(lxBusStops.some(p=>p.name===stop.name))for(const person of people){
     if(bus.passengers.length>=bus.capacity)break;
     if(person.activity==='inside'||!person.g.visible||person.onBus)continue;
     if(Math.hypot(person.g.position.x-stop.x,person.g.position.z-stop.z)<7&&rand()<.55){person.onBus=true;person.g.visible=false;bus.passengers.push({person,leaveAt:(bus.segment+1+Math.floor(rand()*3))%lxBusRoute.length})}
    }
    bus.stopTimer=0;
   }continue;
  }
  const nextIndex=(bus.segment+1)%lxBusRoute.length,a=lxBusRoute[bus.segment],b=lxBusRoute[nextIndex],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
  bus.progress=Math.min(1,bus.progress+dt*7/Math.max(1,length));bus.g.position.set(a.x+dx*bus.progress,0,a.z+dz*bus.progress);bus.g.rotation.y=Math.atan2(dx,dz);
  if(bus.progress>=1){bus.segment=nextIndex;bus.progress=0;bus.stopTimer=3.2;const stop=lxBusRoute[bus.segment];if(lxBusStops.some(p=>p.name===stop.name)){const status=document.querySelector('#lxBusStatus');if(status)status.textContent='STOP: '+stop.name}}
 }
 const total=lxCityBuses.reduce((n,b)=>n+b.passengers.length,0),el=document.querySelector('#lxBusPassengers');if(el)el.textContent='PASSENGERS '+total+'/'+(lxCityBuses.length*12);
}

let lastWorld=performance.now();
function worldSystems(now){requestAnimationFrame(worldSystems);const dt=Math.min((now-lastWorld)/1000,.05);lastWorld=now;if(paused||creator.style.display!=='none')return;worldClock+=dt;
lxBusUpdate(dt);
for(const t of traffic){
 const tx=t.g.position.x,tz=t.g.position.z;
 const target=walking?player.position:car?car.g.position:player.position;
 const nearPlayer=Math.hypot(tx-target.x,tz-target.z)<10;
 const nearWalker=people.some(p=>Math.hypot(tx-p.g.position.x,tz-p.g.position.z)<4.2);
 const desired=nearPlayer||nearWalker||lxTrafficIsRed(t)?0:t.speed;
 t.currentSpeed=THREE.MathUtils.damp(t.currentSpeed??t.speed,desired,2.8,dt);
 t.g.position[t.axis]+=t.dir*t.currentSpeed*dt;
 if(t.g.position[t.axis]>108)t.g.position[t.axis]=-108;
 if(t.g.position[t.axis]<-108)t.g.position[t.axis]=108;
 t.g.rotation.y=t.axis==='x'?(t.dir>0?Math.PI/2:-Math.PI/2):(t.dir>0?0:Math.PI);
}
// Citizens travel between neighbourhoods and public destinations.
const lxPublicDestinations=[
 {name:'LX MALL',x:-70,z:18,activity:'shopping'},
 {name:'LX HOTEL',x:0,z:-56,activity:'hotel check-in'},
 {name:'LX HOSPITAL',x:70,z:17,activity:'hospital visit'},
 {name:'LX STADIUM',x:0,z:91,activity:'stadium visit'},
 {name:'LX POLICE STATION',x:-70,z:80,activity:'public service'}
];
for(const p of people){
 p.step+=dt;
 if(p.activity==='inside'){
  p.activityTimer-=dt;
  if(p.activityTimer<=0){
   p.activity='walking';p.g.visible=true;
   const d=p.lastDestination||lxPublicDestinations[0];
   p.g.position.set(d.x+(rand()-.5)*3,0,d.z+5+(rand()*2));
   p.destinationX=p.g.position.x+(rand()-.5)*22;
   p.destinationZ=p.g.position.z+(rand()-.5)*22;
   p.pauseTimer=.5+rand()*1.5;
  }
  continue;
 }
 const target=walking?player.position:car?car.g.position:player.position;
 const dx=p.g.position.x-target.x,dz=p.g.position.z-target.z,distance=Math.hypot(dx,dz);
 if(distance<5.5){
  p.mode='avoid';p.angle=Math.atan2(dx,dz);
  p.destinationX=p.g.position.x+Math.sin(p.angle)*9;
  p.destinationZ=p.g.position.z+Math.cos(p.angle)*9;p.pauseTimer=0;
 }else{
  if(p.mode==='avoid'&&distance>9){
   p.mode='commute';p.destinationX=p.originX+(rand()-.5)*26;p.destinationZ=p.originZ+(rand()-.5)*26;
  }
  p.pauseTimer=Math.max(0,p.pauseTimer-dt);
  p.activityTimer=(p.activityTimer??(8+rand()*14))-dt;
  if(p.activityTimer<=0&&p.mode!=='avoid'){
   const destination=lxPublicDestinations[Math.floor(rand()*lxPublicDestinations.length)];
   p.lastDestination=destination;p.destinationX=destination.x+(rand()-.5)*5;
   p.destinationZ=destination.z+(rand()-.5)*3;p.mode='visiting';p.activityTimer=20+rand()*18;
  }
  if(p.pauseTimer===0&&Math.hypot(p.destinationX-p.g.position.x,p.destinationZ-p.g.position.z)<1.4){
   if(p.mode==='visiting'&&p.lastDestination){
    p.activity='inside';p.activityTimer=4+rand()*7;p.g.visible=false;
    p.mode='commute';p.activityTimer+=0;
   }else{
    p.pauseTimer=1.2+rand()*3.8;
    p.destinationX=p.originX+(rand()-.5)*28;p.destinationZ=p.originZ+(rand()-.5)*28;
   }
  }
 }
 const gx=p.destinationX-p.g.position.x,gz=p.destinationZ-p.g.position.z,gd=Math.hypot(gx,gz);
 const moving=p.pauseTimer<=0&&gd>.35&&p.activity!=='inside';
 if(moving){
  const pace=p.mode==='avoid'?2.2:p.walkSpeed;
  const nx=p.g.position.x+gx/gd*pace*dt,nz=p.g.position.z+gz/gd*pace*dt;
  if(Math.abs(nx)<103&&Math.abs(nz)<103&&!lxBlockedByBuilding(nx,nz)){
   p.g.position.x=nx;p.g.position.z=nz;p.angle=Math.atan2(gx,gz);
  }else if(p.mode!=='visiting'){
   p.destinationX=p.originX+(rand()-.5)*20;p.destinationZ=p.originZ+(rand()-.5)*20;
  }
 }
 p.g.rotation.y=p.angle;
 const swing=moving?Math.sin(p.step*5)*.42:Math.sin(p.step*1.4)*.025;
 p.legs.forEach((leg,i)=>leg.rotation.x=swing*(i===0?1:-1));
 p.arms.forEach((arm,i)=>arm.rotation.x=-swing*(i===0?1:-1)*.72);
}
for(let i=0;i<markers.length;i++){markers[i].ring.rotation.z=worldClock*.7;markers[i].beam.material.opacity=.18+Math.sin(worldClock*2+i)*.12;markers[i].ring.visible=i===missionStep}
drawMap()}
requestAnimationFrame(worldSystems);


// LX CITY VISUAL PASS 01 — recognizable architecture, illuminated streets and public spaces.
function labelTexture(title,sub='LXPHERE CITY'){const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.fillStyle='#071b30';x.fillRect(0,0,512,128);x.fillStyle='#168bd0';x.fillRect(0,0,12,128);x.fillStyle='#ffffff';x.font='bold 46px Arial';x.fillText(title,30,62);x.fillStyle='#8dd7ff';x.font='bold 17px Arial';x.fillText(sub,32,94);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function signBoard(x,y,z,w,title,rotation=0){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,Math.max(1.3,w*.24)),new THREE.MeshBasicMaterial({map:labelTexture(title),side:THREE.DoubleSide}));m.position.set(x,y,z);m.rotation.y=rotation;scene.add(m);return m}
for(const s of sites){
 const front=s.z<0? s.z+s.d/2+.22:s.z-s.d/2-.22;
 signBoard(s.x,s.h*.72,front,Math.min(s.w*.9,24),s.n,0);
 // Repeating glass frontage and vertical architectural fins.
 const cols=Math.max(3,Math.floor(s.w/4));
 for(let i=0;i<cols;i++){
  const xx=s.x-s.w*.42+i*(s.w*.84/Math.max(1,cols-1));
  const glass=new THREE.Mesh(new THREE.BoxGeometry(.95,Math.max(2,s.h*.25),.12),new THREE.MeshStandardMaterial({color:0x63b6d2,metalness:.45,roughness:.25,emissive:0x123849}));
  glass.position.set(xx,Math.max(2,s.h*.28),front);scene.add(glass);
 }
 // Roof equipment and edge trim.
 box(s.x,s.h+.8,s.z,s.w+.8,.22,s.d+.8,0x263b4c,s.n+' roof edge');
 for(let i=-1;i<=1;i++)box(s.x+i*s.w*.25,s.h+1.05,s.z,1.2,.55,1.2,0x42596a,s.n+' rooftop equipment');
}
function streetLamp(x,z){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,5.5,8),mat(0x293746));pole.position.set(x,2.75,z);scene.add(pole);const arm=new THREE.Mesh(new THREE.BoxGeometry(1.2,.1,.1),mat(0x293746));arm.position.set(x+.5,5.35,z);scene.add(arm);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),new THREE.MeshBasicMaterial({color:0xffe5a3}));bulb.position.set(x+1,5.22,z);scene.add(bulb);const light=new THREE.PointLight(0xffd99a,0,13);light.position.copy(bulb.position);scene.add(light);return light}
const streetLights=[];for(let road=-2;road<=2;road++)for(let p=-100;p<=100;p+=25){streetLights.push(streetLamp(road*70+9,p));streetLights.push(streetLamp(p,road*70-9))}
function bench(x,z,rot=0){const g=new THREE.Group();const seat=new THREE.Mesh(new THREE.BoxGeometry(2,.15,.55),mat(0x805b3c));seat.position.y=.65;g.add(seat);const back=new THREE.Mesh(new THREE.BoxGeometry(2,.65,.12),mat(0x805b3c));back.position.set(0,1,-.22);g.add(back);for(const side of [-.75,.75]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.12,.65,.12),mat(0x273544));leg.position.set(side,.32,0);g.add(leg)}g.position.set(x,0,z);g.rotation.y=rot;scene.add(g)}
for(const p of [[-20,-18],[-22,-18],[-18,-18],[20,18],[22,18],[18,18]])bench(p[0],p[1],0);
function districtPylon(x,z,title){const base=new THREE.Mesh(new THREE.BoxGeometry(1.8,4.5,.5),mat(0x102b43));base.position.set(x,2.25,z);scene.add(base);signBoard(x,3.1,z-.27,4.8,title,0)}
districtPylon(-35,-35,'BUSINESS DISTRICT');districtPylon(35,35,'CULTURE DISTRICT');districtPylon(35,-35,'HEALTH DISTRICT');districtPylon(-35,35,'SPORTS DISTRICT');


// LXPHERE ENTERABLE BUILDINGS — door interaction, interior access and collision barriers.
let lxActiveBlock=null;
function lxUseDoor(block){
 const dist=Math.hypot(player.position.x-block.x,player.position.z-(block.z+block.d/2+1));
 if(dist>5){toast('MOVE CLOSER TO THE DOOR');return}
 if(!block.doorOpen){
  block.doorOpen=true;block.leaf.rotation.y=-1.35;
  toast('DOOR OPEN • TAP ACTION AGAIN TO ENTER');
  return;
 }
 lxActiveBlock=block;
 block.exteriorMeshes.forEach(m=>m.visible=false);
 block.interior.visible=true;
 player.position.set(block.x,0,block.z+block.d/2-2.8);
 yaw=0;walking=true;car=null;
 document.querySelector('#status').textContent='LX CITY • '+(block.id||'BUILDING').toString().toUpperCase();
 toast('ENTERED BUILDING • EXPLORE INSIDE');
}
function lxExitBlock(){
 const block=lxActiveBlock;if(!block)return;
 block.interior.visible=false;
 block.exteriorMeshes.forEach(m=>m.visible=true);
 block.doorOpen=false;block.leaf.rotation.y=0;
 player.position.set(block.x,0,block.z+block.d/2+5);
 lxActiveBlock=null;
 document.querySelector('#status').textContent='LX CITY • FREE ROAM';
 toast('EXITED BUILDING');
}
function lxBlockedByBuilding(x,z){
 if(lxActiveBlock)return false;
 for(const b of lxDoorBlocks){
  if(x>b.x-b.w/2-.65&&x<b.x+b.w/2+.65&&z>b.z-b.d/2-.65&&z<b.z+b.d/2+.65)return true;
 }
 return false;
}
// LX CHARACTER ANIMATION PASS 02 — procedural articulated limbs and movement cycles.
let worldAvatar=null,rig=null,characterPhase=0;
function addCharacterRig(root){
 const skinMat=new THREE.MeshStandardMaterial({color:skinColor,roughness:.82});
 const outfitMat=new THREE.MeshStandardMaterial({color:shirtColor,roughness:.86});
 const trouserMat=new THREE.MeshStandardMaterial({color:0x273342,roughness:.9});
 function limb(parent,geo,material,x,y,z){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}
 rig={arms:[],legs:[]};
 for(const side of [-1,1]){
  const shoulder=new THREE.Group();shoulder.position.set(side*.34,1.85,0);root.add(shoulder);
  limb(shoulder,new THREE.CapsuleGeometry(.105,.36,4,8),outfitMat,side*.025,-.27,0);
  limb(shoulder,new THREE.SphereGeometry(.105,10,8),skinMat,side*.025,-.51,.01);
  rig.arms.push({pivot:shoulder,side});
  const hip=new THREE.Group();hip.position.set(side*.19,.82,0);root.add(hip);
  limb(hip,new THREE.CapsuleGeometry(.12,.48,4,8),trouserMat,0,-.28,0);
  limb(hip,new THREE.BoxGeometry(.23,.12,.36),new THREE.MeshStandardMaterial({color:0x111923}),0,-.56,.07);
  rig.legs.push({pivot:hip,side});
 }
}
function animateCharacter(dt){
 if(!worldAvatar||!rig)return;
 const moving=walking&&(Math.abs(moveX)+Math.abs(moveY)>.12||keys.w||keys.a||keys.s||keys.d||keys.arrowup||keys.arrowdown||keys.arrowleft||keys.arrowright);
 const speed=keys.shift?1.55:1;
 characterPhase+=dt*(moving?10*speed:2);
 const swing=moving?Math.sin(characterPhase)*.58:Math.sin(characterPhase)*.035;
 rig.arms.forEach(a=>{a.pivot.rotation.x=(a.side===1?1:-1)*swing-.08;});
 rig.legs.forEach(l=>{l.pivot.rotation.x=(l.side===1?-1:1)*swing;});
 worldAvatar.position.y=moving?Math.abs(Math.sin(characterPhase*2))*.035:0;
}
let previousCharacterTime=performance.now();
function characterAnimationLoop(now){requestAnimationFrame(characterAnimationLoop);const dt=Math.min((now-previousCharacterTime)/1000,.05);previousCharacterTime=now;if(!paused&&creator.style.display==='none')animateCharacter(dt)}
requestAnimationFrame(characterAnimationLoop);

const vehiclePanel=document.createElement('div');vehiclePanel.id='vehiclePanel';vehiclePanel.innerHTML='<span>VEHICLE SPEED</span><strong id="vehicleSpeed">0</strong><small>KM/H</small><button id="vehicleBrake">BRAKE</button><button id="vehicleReverse">REVERSE</button>';document.body.appendChild(vehiclePanel);
const vehicleCss=document.createElement('style');vehicleCss.textContent='#vehiclePanel{display:none;position:fixed;right:14px;bottom:160px;z-index:8;background:#071a2ddd;border:1px solid #70caff88;border-radius:14px;padding:10px;color:#fff;text-align:center;min-width:92px;font:10px Arial}#vehiclePanel span,#vehiclePanel small{display:block;color:#9cc9e6;font-size:8px;letter-spacing:1px}#vehiclePanel strong{font-size:27px;display:inline-block;margin:3px}#vehiclePanel button{display:block;margin:6px auto 0;padding:9px;border:1px solid #8ad7ff88;border-radius:8px;background:#17486b;color:white;font-weight:bold;font-size:9px}';document.head.appendChild(vehicleCss);
const hold=(id,key)=>{const b=document.querySelector(id);b.addEventListener('pointerdown',e=>{e.preventDefault();keys[key]=true});['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,()=>keys[key]=false))};hold('#vehicleBrake',' ');hold('#vehicleReverse','s');
function vehicleHud(){requestAnimationFrame(vehicleHud);if(!walking&&car){vehiclePanel.style.display='block';document.querySelector('#vehicleSpeed').textContent=Math.round(Math.abs(car.speed)*3.6)}else vehiclePanel.style.display='none'}vehicleHud();


// LX CITY INTERIORS MILESTONE 04 — enterable landmark rooms and interactive facilities.
const interiorData=[
 {site:sites[0],title:'LXPHERE HEADQUARTERS',kind:'corporate',floor:1.2,accent:0x168bd0},
 {site:sites[1],title:'LX MALL',kind:'mall',floor:1.2,accent:0xe2a83b},
 {site:sites[2],title:'LX HOTEL',kind:'hotel',floor:1.2,accent:0xb98b62},
 {site:sites[3],title:'LX HOSPITAL',kind:'hospital',floor:1.2,accent:0x45b9c8},
 {site:sites[4],title:'LX STADIUM',kind:'stadium',floor:1.2,accent:0x43a66b}
];
let activeInterior=null;
function createInterior(data){
 const g=new THREE.Group();g.name=data.title+' INTERIOR';
 const floorY=data.floor+1.2,roomW=17,roomD=15,wallH=6;
 const floorMat=mat(data.kind==='hospital'?0xe7eff1:data.kind==='hotel'?0x665447:data.kind==='mall'?0x9b9da2:0x35485b);
 function slab(w,h,d,x,y,z,material){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m}
 slab(roomW,.35,roomD,0,floorY,0,floorMat);
 const wallMat=mat(data.kind==='hospital'?0xf4f7f8:0x24394c);
 slab(roomW,wallH,.35,0,floorY+wallH/2,-roomD/2,wallMat);
 slab(.35,wallH,roomD,-roomW/2,floorY+wallH/2,0,wallMat);
 slab(.35,wallH,roomD,roomW/2,floorY+wallH/2,0,wallMat);
 slab(6,wallH,.35,-5.5,floorY+wallH/2,roomD/2,wallMat);
 slab(6,wallH,.35,5.5,floorY+wallH/2,roomD/2,wallMat);
 const ceiling=slab(roomW,.2,roomD,0,floorY+wallH,0,mat(0x182a3a));ceiling.visible=false;
 const accent=mat(data.accent);
 // Reception desk, workstations and seating vary by landmark.
 slab(6,1.1,1.5,0,floorY+.7,-3,accent);
 slab(5,.12,.15,0,floorY+1.32,-3,mat(0xeaf5ff));
 for(let i=-1;i<=1;i++){slab(.12,1.5,.12,i*2,floorY+1.8,-6,accent);slab(1.4,.15,.8,i*2,floorY+1.05,-6,mat(0x64788a))}
 // Wall-mounted wayfinding panel.
 const board=document.createElement('canvas');board.width=512;board.height=160;const ctx=board.getContext('2d');ctx.fillStyle='#071b30';ctx.fillRect(0,0,512,160);ctx.fillStyle='#70d2ff';ctx.font='bold 30px Arial';ctx.fillText('LXPHERE • '+data.kind.toUpperCase(),22,52);ctx.fillStyle='#ffffff';ctx.font='bold 46px Arial';ctx.fillText(data.title,22,112);const tex=new THREE.CanvasTexture(board);tex.colorSpace=THREE.SRGBColorSpace;
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(10,3.1),new THREE.MeshBasicMaterial({map:tex}));sign.position.set(0,floorY+4.4,-roomD/2+.2);g.add(sign);
 // Glass entrance doors with bright handles.
 for(const side of [-1,1]){const door=new THREE.Mesh(new THREE.BoxGeometry(2.65,4,.12),new THREE.MeshStandardMaterial({color:0x5da6bf,transparent:true,opacity:.38,metalness:.35,roughness:.15}));door.position.set(side*1.42,floorY+2,roomD/2-.18);g.add(door);slab(.06,1.2,.12,side*2.3,floorY+2,roomD/2-.28,mat(0xe2e8ee))}
 // Interactive service counters.
 const serviceNames={corporate:['RECEPTION','EXECUTIVE OFFICE','MEETING ROOM'],mall:['FASHION STORE','FOOD COURT','ELECTRONICS'],hotel:['RECEPTION','LUXURY SUITE','RESTAURANT'],hospital:['RECEPTION','PHARMACY','EMERGENCY'],stadium:['TICKET OFFICE','TEAM LOCKER','VIP LOUNGE']}[data.kind];
 const services=[];
 serviceNames.forEach((name,i)=>{const x=-5+i*5;slab(3,.9,1.2,x,floorY+.65,3,accent);const marker=new THREE.Mesh(new THREE.TorusGeometry(.65,.07,7,22),new THREE.MeshBasicMaterial({color:0x55d6ff}));marker.rotation.x=Math.PI/2;marker.position.set(x,floorY+.22,3);g.add(marker);services.push({x,z:3,name,marker})});
 g.position.set(data.site.x,0,data.site.z);scene.add(g);g.visible=false;
 return {data,g,floorY,services,spawn:new THREE.Vector3(data.site.x,floorY+.15,data.site.z+5.4)};
}

const interiors=interiorData.map(createInterior);

// LX CITY MILESTONE 20 — staffed, walkable landmark interiors.
function lxCreateStaff(item,index){
 const role=({corporate:['RECEPTIONIST','SECURITY','OFFICE MANAGER'],mall:['SHOP ASSISTANT','FOOD COURT HOST','ELECTRONICS ADVISER'],hotel:['HOTEL RECEPTION','CONCIERGE','RESTAURANT HOST'],hospital:['NURSE','PHARMACIST','EMERGENCY OFFICER'],stadium:['TICKET CLERK','TEAM STAFF','VIP HOST']}[item.data.kind]||['CITY STAFF'])[index];
 const x=item.services[index].x,z=1.35;
 const g=new THREE.Group(),skin=mat([0x9b674b,0x6c4937,0xb47b5b][index%3]),uniform=mat(item.data.accent),trousers=mat(0x263747);
 const part=(geo,ma,px,py,pz)=>{const m=new THREE.Mesh(geo,ma);m.position.set(px,py,pz);g.add(m);return m};
 part(new THREE.CapsuleGeometry(.28,.65,5,9),uniform,0,1.25,0);
 part(new THREE.SphereGeometry(.24,14,12),skin,0,2.02,0);
 part(new THREE.CapsuleGeometry(.11,.52,4,8),trousers,-.14,.48,0);
 part(new THREE.CapsuleGeometry(.11,.52,4,8),trousers,.14,.48,0);
 const arms=[];
 for(const side of [-1,1]){const pivot=new THREE.Group();pivot.position.set(side*.34,1.68,0);g.add(pivot);const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.085,.42,4,8),uniform);arm.position.y=-.27;pivot.add(arm);arms.push(pivot)}
 const board=document.createElement('canvas');board.width=384;board.height=96;const ctx=board.getContext('2d');ctx.fillStyle='#071b30';ctx.fillRect(0,0,384,96);ctx.fillStyle='#8bdcff';ctx.font='bold 34px Arial';ctx.textAlign='center';ctx.fillText(role,192,61);
 const label=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(board),transparent:true,depthWrite:false}));label.position.set(0,2.85,0);g.add(label);
 g.position.set(item.data.site.x+x,item.floorY,item.data.site.z+z);item.g.add(g);
 return {g,arms,phase:index*.8,role,homeX:x,homeZ:z,targetX:x,targetZ:z,walkTimer:1.5+index*.7,step:0};
}
interiors.forEach(item=>{item.staff=item.services.map((_,i)=>lxCreateStaff(item,i))});

// Staff now patrol their work area, turn toward visitors and return to their stations.
function lxUpdateStaff(staff,item,dt){
 staff.walkTimer-=dt;
 const dx=staff.targetX-staff.g.position.x,dz=staff.targetZ-staff.g.position.z;
 const distance=Math.hypot(dx,dz);
 if(distance<.16||staff.walkTimer<=0){
  if(Math.random()<.58){staff.targetX=staff.homeX+(Math.random()-.5)*2.2;staff.targetZ=staff.homeZ+(Math.random()-.5)*2.2}
  else{staff.targetX=staff.homeX;staff.targetZ=staff.homeZ}
  staff.walkTimer=2.5+Math.random()*4;
 }
 const moving=distance>.16;
 if(moving){
  const step=Math.min(distance,dt*.65);
  staff.g.position.x+=dx/distance*step;staff.g.position.z+=dz/distance*step;
  staff.g.rotation.y=Math.atan2(dx,dz);staff.step+=dt*7;
 }else staff.step+=dt*1.5;
 staff.arms.forEach((arm,j)=>{arm.rotation.x=moving?Math.sin(staff.step+j*Math.PI)*.34:Math.sin(staff.step+j)*.045});
}
function lxStaffDialogue(item,staff,index){
 const scripts={
  corporate:['Welcome to LXPHERE Headquarters. How may I direct you?','Security is here to help keep the headquarters safe.','The executive team is working on new LXPHERE projects.'],
  mall:['Welcome to LX Mall! What are you shopping for today?','The food court is open. You can find refreshments nearby.','Tell me what you need and I will help you find it.'],
  hotel:['Welcome to LX Hotel. Do you need a room or assistance?','I can help you with your bags and directions.','Our restaurant is ready to welcome guests.'],
  hospital:['Welcome to LX Hospital. Are you here for an appointment?','The pharmacy counter can help with medicine enquiries.','If this is an emergency, please tell the medical team.'],
  stadium:['Welcome to LX Stadium! Enjoy your visit.','Tickets and match information are available here.','The VIP lounge is upstairs. Let me guide you.']
 };
 const names={corporate:['Receptionist','Security Officer','Office Manager'],mall:['Shop Assistant','Food Court Host','Sales Adviser'],hotel:['Receptionist','Concierge','Restaurant Host'],hospital:['Nurse','Pharmacist','Emergency Officer'],stadium:['Ticket Clerk','Team Staff','VIP Host']};
 const kind=item.data.kind;return {name:(names[kind]||['City Staff'])[index]||staff.role,line:(scripts[kind]||['Welcome to LX City. How can I help?'])[index]||'How can I help you today?'};
}
function lxOpenStaffConversation(item,staff,index){
 const dialogue=lxStaffDialogue(item,staff,index);
 document.querySelector('#lxNpcName').textContent=dialogue.name.toUpperCase();
 document.querySelector('#lxNpcLine').textContent=dialogue.line;
 document.querySelector('#lxNpcTalk small').textContent=item.data.title;
 document.querySelector('#lxNpcTalk').style.display='block';
 document.querySelector('#status').textContent=dialogue.name.toUpperCase()+' • READY TO HELP';
 if('speechSynthesis' in window){window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(dialogue.line);utterance.rate=.92;utterance.pitch=1;window.speechSynthesis.speak(utterance)}
}
function enterInterior(item){if(activeInterior)return;activeInterior=item;item.g.visible=true;player.position.copy(item.spawn);yaw=Math.PI;car=null;walking=true;toast('ENTERED • '+item.data.title);document.querySelector('#status').textContent='LX CITY • '+item.data.title; }
function exitInterior(){if(!activeInterior)return;const item=activeInterior;item.g.visible=false;activeInterior=null;document.querySelector('#lxNpcTalk').style.display='none';if('speechSynthesis' in window)window.speechSynthesis.cancel();player.position.set(item.data.site.x,item.data.site.h+1,item.data.site.z+item.data.site.d/2+5);document.querySelector('#status').textContent='LX CITY • FREE ROAM';toast('Exited • '+item.data.title)}
function interactInterior(){if(!activeInterior)return false;const p=player.position;let best=-1,bestDistance=4.2;activeInterior.staff.forEach((staff,i)=>{const d=Math.hypot(p.x-staff.g.position.x,p.z-staff.g.position.z);if(d<bestDistance){best=i;bestDistance=d}});if(best>=0){lxOpenStaffConversation(activeInterior,activeInterior.staff[best],best);return true}const target=activeInterior.services.find(s=>Math.hypot(p.x-(activeInterior.data.site.x+s.x),p.z-(activeInterior.data.site.z+s.z+3))<3.2);if(target){const i=activeInterior.services.indexOf(target);lxOpenStaffConversation(activeInterior,activeInterior.staff[i],i);return true}toast('Move closer to a staff member or highlighted counter');return true}


// LX CITY MILESTONE 05 — emergency response and police pursuit prototype.
let lxWantedLevel=0,lxCollisionCooldown=0,lxPoliceUnits=[];
const lawHud=document.createElement('div');
lawHud.id='lawHud';
lawHud.innerHTML='<strong>RESPONSE STATUS</strong><div id="wantedStars">☆☆☆☆☆</div><small id="lawMessage">CITY SERVICES • STANDBY</small>';
document.body.appendChild(lawHud);
const lawStyle=document.createElement('style');
lawStyle.textContent='#lawHud{display:none;position:fixed;z-index:7;left:16px;top:190px;padding:10px 12px;min-width:150px;border:1px solid #8bcfff66;border-radius:10px;background:#07182ddd;color:#fff;font:10px Arial;pointer-events:none}#lawHud strong{display:block;font-size:8px;letter-spacing:1.5px;color:#9bcbe8}#wantedStars{font-size:19px;letter-spacing:3px;color:#ffca55;margin:4px 0}#lawMessage{font-size:8px;color:#b8cddd;letter-spacing:.7px}@media(max-width:700px){#lawHud{top:190px;left:10px;padding:8px}}';
document.head.appendChild(lawStyle);
function createResponseVehicle(x,z,type){
 const model=buildVehicle(x,z,type==='POLICE'?0xe6edf2:0xf0f3f4,'LX '+type),g=model.g;
 const stripe=new THREE.Mesh(new THREE.BoxGeometry(2.12,.2,2.2),mat(type==='POLICE'?0x123c69:0x168fbd));stripe.position.set(0,.91,0);g.add(stripe);
 const bar=new THREE.Group();
 for(const side of [-1,1]){const lamp=new THREE.Mesh(new THREE.BoxGeometry(.42,.16,.28),new THREE.MeshBasicMaterial({color:side<0?0x167cff:0xff3030}));lamp.position.set(side*.28,1.88,0);bar.add(lamp)}
 g.add(bar);return {g,bar,type,phase:0,home:new THREE.Vector3(x,0,z)};
}
lxPoliceUnits.push(createResponseVehicle(-76,-8,'POLICE'),createResponseVehicle(76,8,'POLICE'));
const lxAmbulance=createResponseVehicle(77,-4,'AMBULANCE');
lxAmbulance.g.scale.setScalar(1.03);
function setWanted(level,message){
 lxWantedLevel=THREE.MathUtils.clamp(level,0,5);
 document.querySelector('#wantedStars').textContent='★'.repeat(lxWantedLevel)+'☆'.repeat(5-lxWantedLevel);
 document.querySelector('#lawMessage').textContent=message;
 lawHud.style.display='block';
}
function lawResponseLoop(){
 requestAnimationFrame(lawResponseLoop);
 if(paused||creator.style.display!=='none')return;
 const dt=Math.min(clock.getDelta(),.04);
 lxCollisionCooldown=Math.max(0,lxCollisionCooldown-dt);
 // Reckless driving near pedestrians triggers a wanted alert.
 if(!walking&&car&&lxCollisionCooldown===0){
  const hit=people.find(p=>Math.hypot(p.g.position.x-car.g.position.x,p.g.position.z-car.g.position.z)<2.4);
  if(hit){lxCollisionCooldown=7;setWanted(Math.max(1,lxWantedLevel),'POLICE ALERT • VEHICLE INCIDENT');toast('POLICE ALERT • Response units dispatched')}
 }
 const target=walking?player.position:car?car.g.position:player.position;
 lxPoliceUnits.forEach((unit,i)=>{
  unit.phase+=dt*9;
  unit.bar.children.forEach((lamp,j)=>lamp.material.color.setHex((Math.floor(unit.phase)%2===j)?(j===0?0x167cff:0xff3030):0x253344));
  if(lxWantedLevel>0){
   const dx=target.x-unit.g.position.x,dz=target.z-unit.g.position.z,d=Math.hypot(dx,dz);
   if(d>3){const step=Math.min(d,dt*(8+lxWantedLevel*1.8));unit.g.position.x+=dx/d*step;unit.g.position.z+=dz/d*step;unit.g.rotation.y=Math.atan2(dx,dz)}
   if(d<4.5&&lxWantedLevel>0){setWanted(0,'POLICE RESPONSE COMPLETE');toast('Police response complete');}
  }else{
   const dx=unit.home.x-unit.g.position.x,dz=unit.home.z-unit.g.position.z,d=Math.hypot(dx,dz);
   if(d>.5){unit.g.position.x+=dx/d*Math.min(d,dt*2);unit.g.position.z+=dz/d*Math.min(d,dt*2)}
  }
 });
 lxDispatchAmbulance(dt);
 lxAmbulance.phase+=dt*5;
 lxAmbulance.bar.children.forEach((lamp,j)=>lamp.material.color.setHex(Math.floor(lxAmbulance.phase)%2?0xff3030:0xffffff));
}
const clock=new THREE.Clock();
requestAnimationFrame(lawResponseLoop);


// LX CITY MILESTONE 06 — player wallet, starter jobs, shops and purchasable upgrades.
const economy=document.createElement('section');
economy.id='lxEconomy';
economy.innerHTML=`
 <header><div><small>LXPHERE CITY SERVICES</small><strong>PLAYER ECONOMY</strong></div><button id="economyClose" aria-label="Close">×</button></header>
 <div class="wallet"><small>AVAILABLE BALANCE</small><strong id="lxBalance">₦ 0</strong><span>FICTIONAL LX CITY CREDITS • NOT REAL MONEY</span></div>
 <div class="economyTabs"><button class="active" data-tab="jobs">JOBS</button><button data-tab="shop">CITY SHOP</button></div>
 <div id="lxJobs" class="economyContent">
  <article><b>📦 Mall delivery</b><p>Deliver a parcel for LX Mall.</p><small>Reward: 250 LX credits</small><button data-job="delivery">START JOB</button></article>
  <article><b>🚕 City driver</b><p>Take a passenger to the Stadium district.</p><small>Reward: 350 LX credits</small><button data-job="driver">START JOB</button></article>
  <article><b>🧹 City helper</b><p>Help keep the Business District clean.</p><small>Reward: 150 LX credits</small><button data-job="helper">START JOB</button></article>
  <p id="lxJobStatus">Choose a job to begin.</p>
 </div>
 <div id="lxShop" class="economyContent" style="display:none">
  <article><b>👕 LX Streetwear</b><p>Unlock an exclusive city outfit colour.</p><small>Price: 200 LX credits</small><button data-buy="streetwear">BUY</button></article>
  <article><b>🏠 Apartment key</b><p>Register a starter apartment badge.</p><small>Price: 500 LX credits</small><button data-buy="apartment">BUY</button></article>
  <article><b>🚘 Vehicle polish</b><p>Unlock a premium vehicle finish.</p><small>Price: 300 LX credits</small><button data-buy="polish">BUY</button></article>
  <p id="lxShopStatus">Purchases are saved on this device.</p>
 </div>`;
document.body.appendChild(economy);
const economyStyle=document.createElement('style');
economyStyle.textContent=`#lxEconomy{display:none;position:fixed;z-index:30;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,430px);max-height:82vh;overflow:auto;background:#071827f5;border:1px solid #57baff88;border-radius:18px;padding:17px;color:#f5f9ff;font-family:Arial;box-shadow:0 20px 80px #000b}#lxEconomy header{display:flex;justify-content:space-between;align-items:center}#lxEconomy header small,#lxEconomy .wallet small{display:block;color:#83c9f2;font-size:9px;letter-spacing:1.5px}#lxEconomy header strong{font-size:19px}#lxEconomy button{border:1px solid #4da9dc88;background:#123b58;color:white;border-radius:8px;padding:9px 12px;font-weight:bold}#economyClose{font-size:22px}#lxEconomy .wallet{margin:15px 0;padding:14px;border-radius:12px;background:linear-gradient(120deg,#103957,#135f78)}#lxEconomy .wallet strong{display:block;font-size:30px;margin:5px 0}#lxEconomy .wallet span{font-size:8px;color:#a8d8ee}#lxEconomy .economyTabs{display:flex;gap:8px;margin-bottom:12px}#lxEconomy .economyTabs button.active{background:#087fc0}#lxEconomy article{padding:12px;margin:9px 0;background:#102a3e;border:1px solid #31516a;border-radius:11px}#lxEconomy article b{font-size:14px}#lxEconomy article p{font-size:11px;color:#c4d4df;margin:7px 0}#lxEconomy article small{display:block;color:#7ed1ff;margin-bottom:9px}#lxEconomy article button{width:100%}#lxEconomy #lxJobStatus,#lxEconomy #lxShopStatus{font-size:11px;color:#9ed8f6}`;
document.head.appendChild(economyStyle);
let lxOwned=[];
try{const saved=JSON.parse(localStorage.getItem('lxgame.economy')||'null');if(saved){coins=Math.max(coins,Number(saved.coins)||0);lxOwned=Array.isArray(saved.owned)?saved.owned:[]}}catch(e){}
function persistEconomy(){try{localStorage.setItem('lxgame.economy',JSON.stringify({coins,owned:lxOwned}))}catch(e){}document.querySelector('#lxBalance').textContent='₦ '+coins.toLocaleString('en-NG');}
persistEconomy();
const economyOpen=document.createElement('button');economyOpen.id='openEconomy';economyOpen.textContent='JOBS & SHOP';document.body.appendChild(economyOpen);
const openEconomyStyle=document.createElement('style');openEconomyStyle.textContent='#openEconomy{display:none;position:fixed;z-index:9;right:14px;top:145px;padding:10px 13px;border-radius:10px;border:1px solid #72caff99;background:#08243b;color:white;font-weight:bold;font-size:10px}';document.head.appendChild(openEconomyStyle);
economyOpen.addEventListener('click',()=>{economy.style.display='block';paused=true;persistEconomy()});
document.querySelector('#economyClose').addEventListener('click',()=>{economy.style.display='none';paused=false});
document.querySelectorAll('#lxEconomy [data-tab]').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('#lxEconomy [data-tab]').forEach(b=>b.classList.toggle('active',b===btn));document.querySelector('#lxJobs').style.display=btn.dataset.tab==='jobs'?'block':'none';document.querySelector('#lxShop').style.display=btn.dataset.tab==='shop'?'block':'none'}));
let lxActiveJob=null;
const jobTargets={delivery:{name:'Mall delivery',x:-70,z:0,reward:250},driver:{name:'City driver',x:0,z:70,reward:350},helper:{name:'City helper',x:-35,z:-35,reward:150}};
document.querySelectorAll('#lxEconomy [data-job]').forEach(btn=>btn.addEventListener('click',()=>{
 if(lxActiveJob){toast('Finish your current job first');return}
 lxActiveJob=jobTargets[btn.dataset.job];document.querySelector('#lxJobStatus').textContent='ACTIVE: '+lxActiveJob.name+' — travel to the marked destination, then press ACTION.';
 toast('JOB STARTED • '+lxActiveJob.name);economy.style.display='none';paused=false;
}));
document.querySelectorAll('#lxEconomy [data-buy]').forEach(btn=>btn.addEventListener('click',()=>{
 const id=btn.dataset.buy,items={streetwear:200,apartment:500,polish:300},price=items[id];
 if(lxOwned.includes(id)){document.querySelector('#lxShopStatus').textContent='Already unlocked.';return}
 if(coins<price){document.querySelector('#lxShopStatus').textContent='Not enough LX credits yet. Complete jobs first.';return}
 coins-=price;lxOwned.push(id);persistEconomy();document.querySelector('#lxShopStatus').textContent='Unlocked successfully!';toast('PURCHASE COMPLETE • '+id.toUpperCase());
}));
const oldEconomyEnter=document.querySelector('#enterCity');
oldEconomyEnter.addEventListener('click',()=>{economyOpen.style.display='block';persistEconomy()});
const oldMissionAction=document.querySelector('#interact');
oldMissionAction.addEventListener('pointerdown',()=>{
 if(!lxActiveJob)return;
 const p=car?car.g.position:player.position,t=lxActiveJob;
 if(Math.hypot(p.x-t.x,p.z-t.z)<14){coins+=t.reward;toast('JOB COMPLETE • +'+t.reward+' LX credits');document.querySelector('#lxJobStatus').textContent='Completed: '+t.name+'. Choose another job.';lxActiveJob=null;persistEconomy()}
});


// LX CITY MILESTONE 07 — property ownership and business income.
const propertyPanel=document.createElement('section');
propertyPanel.id='lxProperties';
propertyPanel.innerHTML=`
 <header><div><small>LX CITY REAL ESTATE</small><strong>PROPERTIES & BUSINESS</strong></div><button id="propertyClose" aria-label="Close">×</button></header>
 <p class="propertyIntro">Buy a place in LX City and collect fictional business income.</p>
 <div class="propertyWallet">YOUR CREDITS <b id="propertyBalance">0</b></div>
 <div id="propertyList"></div>
 <div class="incomeFooter"><span id="incomeReady">Income is calculated while you are away too.</span><button id="collectIncome">COLLECT INCOME</button></div>
 <small class="propertyNote">GAME CREDITS ONLY • NOT REAL MONEY. Offline income is capped at 24 hours.</small>`;
document.body.appendChild(propertyPanel);
const propertyCss=document.createElement('style');
propertyCss.textContent=`#lxProperties{display:none;position:fixed;z-index:31;left:50%;top:50%;transform:translate(-50%,-50%);width:min(93vw,470px);max-height:84vh;overflow:auto;background:#071827f7;border:1px solid #66c5ff88;border-radius:18px;padding:17px;color:#f5f9ff;font-family:Arial;box-shadow:0 20px 80px #000b}#lxProperties header{display:flex;align-items:center;justify-content:space-between}#lxProperties header small{display:block;color:#83c9f2;font-size:9px;letter-spacing:1.5px}#lxProperties header strong{font-size:17px}#lxProperties button{border:1px solid #4da9dc88;background:#123b58;color:white;border-radius:8px;padding:9px 12px;font-weight:bold}#propertyClose{font-size:22px}.propertyIntro{font-size:11px;color:#b7cad8}.propertyWallet{background:#103957;padding:12px;border-radius:10px;font-size:9px;letter-spacing:1px;color:#9bdcff}.propertyWallet b{display:block;font-size:25px;color:white;margin-top:4px}.propertyCard{margin:10px 0;padding:12px;background:#102a3e;border:1px solid #31516a;border-radius:11px}.propertyCard strong{font-size:13px}.propertyCard p{font-size:10px;color:#b9cbd8;margin:6px 0}.propertyCard small{display:block;color:#7ed1ff;margin-bottom:9px}.propertyCard button{width:100%}.propertyCard button:disabled{opacity:.55}.incomeFooter{display:flex;gap:9px;align-items:center;justify-content:space-between;margin-top:12px}.incomeFooter span{font-size:9px;color:#9ed8f6;flex:1}.propertyNote{display:block;text-align:center;color:#718da3;font-size:8px;margin-top:12px}`;
document.head.appendChild(propertyCss);
const propertyCatalog=[
 {id:'apartment',name:'LX Skyline Apartment',type:'Residential property',price:500,income:8,desc:'A compact home overlooking the central district.'},
 {id:'cafe',name:'LX Corner Café',type:'Small business',price:900,income:18,desc:'A neighbourhood café with steady city customers.'},
 {id:'retail',name:'LX Mall Retail Unit',type:'Retail business',price:1600,income:32,desc:'Own a small retail unit inside the mall.'},
 {id:'office',name:'LXPHERE Office Suite',type:'Commercial property',price:2600,income:55,desc:'A premium office suite in the business district.'}
];
let propertySave={owned:[],lastCollect:Date.now()};
try{const ps=JSON.parse(localStorage.getItem('lxgame.properties')||'null');if(ps&&Array.isArray(ps.owned))propertySave={owned:ps.owned,lastCollect:Number(ps.lastCollect)||Date.now()}}catch(e){}
function propertyIncome(){const elapsed=Math.min(24*60*60*1000,Math.max(0,Date.now()-propertySave.lastCollect));const hourly=propertyCatalog.filter(p=>propertySave.owned.includes(p.id)).reduce((n,p)=>n+p.income,0);return Math.floor(elapsed/3600000*hourly)}
function saveProperties(){try{localStorage.setItem('lxgame.properties',JSON.stringify(propertySave))}catch(e){}}
function renderProperties(){
 document.querySelector('#propertyBalance').textContent='₦ '+coins.toLocaleString('en-NG');
 const list=document.querySelector('#propertyList');list.innerHTML='';
 propertyCatalog.forEach(p=>{
  const owned=propertySave.owned.includes(p.id),card=document.createElement('article');card.className='propertyCard';
  const title=document.createElement('strong');title.textContent=p.name;
  const desc=document.createElement('p');desc.textContent=p.type+' • '+p.desc;
  const meta=document.createElement('small');meta.textContent=owned?'OWNED • '+p.income+' credits / hour':'Price: '+p.price+' credits • Income: '+p.income+' / hour';
  const button=document.createElement('button');button.textContent=owned?'PROPERTY OWNED':'BUY PROPERTY';button.disabled=owned;
  button.addEventListener('click',()=>{if(coins<p.price){toast('NOT ENOUGH LX CREDITS • Complete jobs first');return}coins-=p.price;propertySave.owned.push(p.id);saveProperties();persistEconomy();renderProperties();toast('PROPERTY PURCHASED • '+p.name.toUpperCase())});
  card.append(title,desc,meta,button);list.appendChild(card);
 });
 const ready=propertyIncome();document.querySelector('#incomeReady').textContent=ready+' credits ready to collect • '+propertyCatalog.filter(p=>propertySave.owned.includes(p.id)).reduce((n,p)=>n+p.income,0)+'/hour';
 document.querySelector('#collectIncome').disabled=ready<1;
}
const propertyOpen=document.createElement('button');propertyOpen.id='openProperties';propertyOpen.textContent='PROPERTY';document.body.appendChild(propertyOpen);
const propertyOpenCss=document.createElement('style');propertyOpenCss.textContent='#openProperties{display:none;position:fixed;z-index:9;right:14px;top:190px;padding:10px 13px;border-radius:10px;border:1px solid #72caff99;background:#08243b;color:white;font-weight:bold;font-size:10px}';document.head.appendChild(propertyOpenCss);
propertyOpen.addEventListener('click',()=>{economy.style.display='none';propertyPanel.style.display='block';paused=true;renderProperties()});
document.querySelector('#propertyClose').addEventListener('click',()=>{propertyPanel.style.display='none';paused=false});
document.querySelector('#collectIncome').addEventListener('click',()=>{
 const amount=propertyIncome();if(amount<1){toast('NO INCOME READY YET');return}
 coins+=amount;propertySave.lastCollect=Date.now();saveProperties();persistEconomy();renderProperties();toast('BUSINESS INCOME COLLECTED • +'+amount+' LX CREDITS');
});
document.querySelector('#enterCity').addEventListener('click',()=>{propertyOpen.style.display='block'});


// LX CITY MILESTONE 08 — smarter traffic and pedestrian awareness.
for(const t of traffic)t.currentSpeed=t.speed;
for(const p of people)p.mode='wander';
const cityLifeHud=document.createElement('div');
cityLifeHud.id='cityLifeHud';
cityLifeHud.innerHTML='<b>LX CITY LIVE</b><span>TRAFFIC • PEDESTRIANS • SMART AWARENESS</span>';
document.body.appendChild(cityLifeHud);
const cityLifeCss=document.createElement('style');
cityLifeCss.textContent='#cityLifeHud{position:fixed;z-index:6;left:14px;bottom:14px;padding:8px 11px;border:1px solid #72caff66;border-radius:9px;background:#071827dd;color:#fff;font:9px Arial;pointer-events:none}#cityLifeHud b{display:block;color:#8bd7ff;font-size:10px;letter-spacing:1px}#cityLifeHud span{display:block;margin-top:3px;color:#b6cad8;font-size:7px;letter-spacing:.6px}';
document.head.appendChild(cityLifeCss);


// LX CITY MILESTONE 09 — character needs, food, rest and daily life.
const lifeState={hunger:82,energy:88};
try{const saved=JSON.parse(localStorage.getItem('lxgame.life')||'null');if(saved){lifeState.hunger=THREE.MathUtils.clamp(Number(saved.hunger)||82,0,100);lifeState.energy=THREE.MathUtils.clamp(Number(saved.energy)||88,0,100)}}catch(e){}
const lifeHud=document.createElement('section');
lifeHud.id='lxLife';
lifeHud.innerHTML='<div class="lifeHead"><b>LX LIFE</b><span>PLAYER WELLBEING</span></div><div class="lifeStat"><label>HUNGER</label><div><i id="hungerBar"></i></div><strong id="hungerValue">82%</strong></div><div class="lifeStat"><label>ENERGY</label><div><i id="energyBar"></i></div><strong id="energyValue">88%</strong></div><div class="lifeActions"><button id="lifeEat">🍔 EAT • 35</button><button id="lifeRest">🛏 REST</button></div><small>Fictional LX City gameplay stats</small>';
document.body.appendChild(lifeHud);
const lifeStyle=document.createElement('style');
lifeStyle.textContent='#lxLife{display:none;position:fixed;z-index:8;right:12px;top:235px;width:174px;padding:11px;border:1px solid #70caff77;border-radius:13px;background:#071827eF;color:#fff;font:10px Arial;pointer-events:auto}#lxLife .lifeHead{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}#lxLife .lifeHead b{font-size:12px;color:#8bd7ff;letter-spacing:1px}#lxLife .lifeHead span,#lxLife small{font-size:7px;color:#9cb7c9}#lxLife .lifeStat{display:grid;grid-template-columns:52px 1fr 28px;gap:5px;align-items:center;margin:8px 0}#lxLife .lifeStat label{font-size:8px;color:#c5d7e3}#lxLife .lifeStat div{height:7px;background:#24394a;border-radius:9px;overflow:hidden}#lxLife .lifeStat i{display:block;height:100%;width:80%;background:#48c5a0;border-radius:9px}#lxLife .lifeStat strong{font-size:8px;text-align:right}#lxLife .lifeActions{display:flex;gap:6px;margin:9px 0}#lxLife button{flex:1;padding:8px 4px;border-radius:8px;border:1px solid #6bc8ff66;background:#123c58;color:white;font-size:8px;font-weight:bold}#lxLife small{display:block;text-align:center}@media(max-width:500px){#lxLife{top:auto;bottom:62px;right:9px;width:154px;padding:8px}}';
document.head.appendChild(lifeStyle);
function saveLife(){try{localStorage.setItem('lxgame.life',JSON.stringify(lifeState))}catch(e){}}
function renderLife(){
 for(const [key,label] of [['hunger','hunger'],['energy','energy']]){
  const value=Math.round(lifeState[key]);document.querySelector('#'+label+'Bar').style.width=value+'%';document.querySelector('#'+label+'Value').textContent=value+'%';
  document.querySelector('#'+label+'Bar').style.background=value<25?'#e85d5d':value<55?'#e6b84c':'#48c5a0';
 }
}
document.querySelector('#lifeEat').addEventListener('click',()=>{
 if(coins<35){toast('NOT ENOUGH LX CREDITS • Complete a job');return}
 if(lifeState.hunger>=96){toast('YOU ARE NOT HUNGRY');return}
 coins-=35;lifeState.hunger=Math.min(100,lifeState.hunger+38);persistEconomy();saveLife();renderLife();toast('MEAL ENJOYED • HUNGER RESTORED');
});
document.querySelector('#lifeRest').addEventListener('click',()=>{
 if(lifeState.energy>=96){toast('YOU ARE ALREADY RESTED');return}
 lifeState.energy=Math.min(100,lifeState.energy+48);saveLife();renderLife();toast('REST COMPLETE • ENERGY RESTORED');
});
const previousEnterCity=document.querySelector('#enterCity');
previousEnterCity.addEventListener('click',()=>{lifeHud.style.display='block';renderLife()});
let lifeLastTick=Date.now();
setInterval(()=>{
 if(lifeHud.style.display==='none')return;
 const now=Date.now(),elapsed=Math.min(30000,Math.max(0,now-lifeLastTick));lifeLastTick=now;
 const minutes=elapsed/60000;
 if(!paused&&minutes>0){lifeState.hunger=Math.max(0,lifeState.hunger-minutes*.12);lifeState.energy=Math.max(0,lifeState.energy-minutes*.08);saveLife();renderLife()}
},10000);


// LX CITY MILESTONE 10 — nearby NPC conversations and city discovery.
const npcTalkButton=document.createElement('button');
npcTalkButton.id='lxTalkButton';npcTalkButton.textContent='TALK';
document.body.appendChild(npcTalkButton);
const npcTalkPanel=document.createElement('section');
npcTalkPanel.id='lxNpcTalk';
npcTalkPanel.innerHTML='<small>LX CITY RESIDENT</small><b id="lxNpcName">CITY RESIDENT</b><p id="lxNpcLine">Hello there!</p><button id="lxNpcClose">CLOSE</button>';
document.body.appendChild(npcTalkPanel);
const npcCss=document.createElement('style');
npcCss.textContent='#lxTalkButton{display:none;position:fixed;z-index:10;left:50%;transform:translateX(-50%);bottom:105px;padding:12px 24px;border:1px solid #83d5ff;background:#073553;color:white;border-radius:22px;font-weight:bold;letter-spacing:1px}#lxNpcTalk{display:none;position:fixed;z-index:32;left:50%;bottom:18px;transform:translateX(-50%);width:min(88vw,360px);padding:15px;background:#071827f5;border:1px solid #69caff99;border-radius:15px;color:white;font-family:Arial;box-shadow:0 12px 45px #0009}#lxNpcTalk small{display:block;color:#83cfff;font-size:8px;letter-spacing:1.5px}#lxNpcTalk b{display:block;font-size:16px;margin:5px 0}#lxNpcTalk p{font-size:12px;color:#d1e2ec;line-height:1.5}#lxNpcTalk button{width:100%;padding:9px;border:1px solid #65bce9;background:#123b58;color:white;border-radius:8px}';
document.head.appendChild(npcCss);
const npcNames=['Musa','Amina','Daniel','Zara','Ibrahim','Maryam','David','Fatima','Tunde','Hauwa'];
const npcLines=['Welcome to LX City! Have you visited LX Mall today?','There are new jobs available around the business district.','I heard LXPHERE is opening another office soon.','The city looks beautiful tonight. Stay safe out there!','You can earn credits by taking jobs from the city panel.','The stadium is a great place to visit on match day.','I am saving up to buy my own apartment in LX City.','Try the cafés around the central district. They are lovely!'];
function findNearbyNpc(){const pos=car?car.g.position:player.position;let best=null,bestD=7;for(const p of people){const d=Math.hypot(p.g.position.x-pos.x,p.g.position.z-pos.z);if(d<bestD){best=p;bestD=d}}return best}
npcTalkButton.addEventListener('click',()=>{const npc=findNearbyNpc();if(!npc){toast('NO RESIDENT NEARBY • WALK CLOSER');return}const name=npcNames[Math.floor(Math.random()*npcNames.length)];document.querySelector('#lxNpcName').textContent=name.toUpperCase();document.querySelector('#lxNpcLine').textContent=npcLines[Math.floor(Math.random()*npcLines.length)];npcTalkPanel.style.display='block'});
document.querySelector('#lxNpcClose').addEventListener('click',()=>npcTalkPanel.style.display='none');
document.querySelector('#enterCity').addEventListener('click',()=>{npcTalkButton.style.display='block'});



 // LX WORLD MILESTONE 16 — LX FUEL station and vehicle fuel gameplay.
 const lxFuelStation=new THREE.Group();
 const lxFuelMat=mat(0x1269a6),lxFuelWhite=mat(0xe7edf1),lxFuelDark=mat(0x263746);
 function lxFuelBox(x,y,z,w,h,d,material){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=false;lxFuelStation.add(m);return m}
 lxFuelBox(0,3.9,0,17,.35,10,lxFuelWhite);
 lxFuelBox(0,4.12,0,17,.12,10,lxFuelMat);
 for(const x of [-7.5,7.5])for(const z of [-4,4])lxFuelBox(x,1.9,z,.35,3.8,.35,lxFuelDark);
 for(const x of [-4.8,0,4.8]){
  lxFuelBox(x,1.05,0,1.1,1.8,.9,lxFuelWhite);
  lxFuelBox(x,1.45,.49,.82,.58,.08,lxFuelMat);
  lxFuelBox(x,1.46,.55,.48,.25,.035,lxFuelDark);
  lxFuelBox(x,2.08,.05,.12,.72,.12,lxFuelDark);
  const hose=new THREE.Mesh(new THREE.TorusGeometry(.34,.045,6,12,Math.PI),lxFuelDark);hose.position.set(x+.48,1.5,.2);lxFuelStation.add(hose);
  lxFuelBox(x,2.5,0,.95,.1,.95,lxFuelMat);
 }
 const fuelSign=document.createElement('canvas');fuelSign.width=512;fuelSign.height=128;
 const fctx=fuelSign.getContext('2d');fctx.fillStyle='#08233b';fctx.fillRect(0,0,512,128);fctx.fillStyle='#65caff';fctx.font='900 76px Arial';fctx.textAlign='center';fctx.fillText('LX FUEL',256,88);
 const fuelTex=new THREE.CanvasTexture(fuelSign);fuelTex.colorSpace=THREE.SRGBColorSpace;
 const fuelBoard=new THREE.Mesh(new THREE.PlaneGeometry(9,2.25),new THREE.MeshBasicMaterial({map:fuelTex}));fuelBoard.position.set(0,5.3,5.08);lxFuelStation.add(fuelBoard);
 lxFuelStation.position.set(40,0,14);scene.add(lxFuelStation);
 const lxFuelHud=document.createElement('div');lxFuelHud.id='lxFuelHud';lxFuelHud.innerHTML='<b>FUEL</b><span id="lxFuelValue">100%</span><i><em id="lxFuelBar"></em></i>';
 document.body.appendChild(lxFuelHud);
 const lxFuelStyle=document.createElement('style');
 lxFuelStyle.textContent='#lxFuelHud{display:none;position:fixed;z-index:8;left:14px;top:14px;background:#071827d9;border:1px solid #65caff88;border-radius:10px;padding:9px 12px;color:#fff;font:10px Arial;min-width:82px;pointer-events:none}#lxFuelHud b{display:block;color:#8bd8ff;font-size:9px;letter-spacing:1.5px}#lxFuelHud span{font-size:17px;font-weight:900}#lxFuelHud i{display:block;width:80px;height:5px;background:#34495a;border-radius:5px;margin-top:5px;overflow:hidden}#lxFuelHud em{display:block;height:100%;width:100%;background:#58d49a}';
 document.head.appendChild(lxFuelStyle);
 function lxUpdateFuelHud(){const v=vehicle||vehicles[0],fuel=Math.max(0,Math.round(v.fuel));document.querySelector('#lxFuelValue').textContent=fuel+'%';document.querySelector('#lxFuelBar').style.width=fuel+'%';document.querySelector('#lxFuelBar').style.background=fuel<20?'#ef615b':'#58d49a'}
 document.querySelector('#enterCity').addEventListener('click',()=>{lxFuelHud.style.display='block';lxUpdateFuelHud()});

// LX WORLD VISUAL MILESTONE 14 — living sky, day/night cycle and street lighting.
const lxClockHud=document.createElement('div');
lxClockHud.id='lxClockHud';lxClockHud.innerHTML='<b id="lxClockTime">08:00</b><span id="lxClockPhase">MORNING • LX CITY</span>';
document.body.appendChild(lxClockHud);
const lxClockCss=document.createElement('style');
lxClockCss.textContent='#lxClockHud{display:none;position:fixed;z-index:7;right:14px;top:14px;padding:9px 12px;border:1px solid #b7e4ff66;border-radius:10px;background:#071827c9;color:white;font:10px Arial;pointer-events:none;text-align:right}#lxClockHud b{display:block;font-size:17px;letter-spacing:1px}#lxClockHud span{font-size:8px;color:#b8d9e9;letter-spacing:1px}';
document.head.appendChild(lxClockCss);
let lxGameMinutes=8*60;
const lxSkyDay=new THREE.Color(0x91b6c9),lxSkySunset=new THREE.Color(0xd18b68),lxSkyNight=new THREE.Color(0x101c36);
const lxAmbient=scene.children.find(o=>o.isHemisphereLight);
const lxWindowLights=[];
scene.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&o.material.color.getHex()===0x78aabe)lxWindowLights.push(o)});
function lxUpdateClock(){
 lxGameMinutes=(lxGameMinutes+1)%1440;
 const hh=Math.floor(lxGameMinutes/60),mm=lxGameMinutes%60;
 document.querySelector('#lxClockTime').textContent=String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
 const night=hh<6||hh>=19,evening=hh>=17&&hh<19,morning=hh>=6&&hh<9;
 document.querySelector('#lxClockPhase').textContent=night?'NIGHT • LX CITY':evening?'SUNSET • LX CITY':morning?'MORNING • LX CITY':'DAYTIME • LX CITY';
 const sky=night?lxSkyNight:evening?lxSkySunset:lxSkyDay;
 scene.background.copy(sky);scene.fog.color.copy(sky);
 const daylight = night ? 0.18 : evening ? 0.65 : morning ? 0.9 : 1;
 sun.intensity = night ? 0.12 : evening ? 1.05 : 2.2;
 if(lxAmbient)lxAmbient.intensity = night ? 0.48 : 1.8;
 sun.position.set(-60, night ? 24 : 100, 45);
 lxWindowLights.forEach(m=>{m.material.emissive=new THREE.Color(night?0x8acfff:0x000000);m.material.emissiveIntensity = night ? 0.75 : 0});
}
setInterval(lxUpdateClock,1200);
document.querySelector('#enterCity').addEventListener('click',()=>{lxClockHud.style.display='block';lxUpdateClock()});


// LX WORLD VISUAL MILESTONE 15 — mobile-friendly rain and weather controls.
const lxWeatherButton=document.createElement('button');
lxWeatherButton.id='lxWeatherButton';lxWeatherButton.textContent='RAIN: OFF';
const lxButtons=document.querySelector('#gameButtons');
if(lxButtons)lxButtons.appendChild(lxWeatherButton);
const lxWeatherCss=document.createElement('style');
lxWeatherCss.textContent='#lxWeatherButton{width:60px!important;height:38px!important;font-size:8px!important}';
document.head.appendChild(lxWeatherCss);
const lxRainCount=480,lxRainPositions=new Float32Array(lxRainCount*3);
for(let i=0;i<lxRainCount;i++){lxRainPositions[i*3]=(Math.random()-.5)*190;lxRainPositions[i*3+1]=Math.random()*55;lxRainPositions[i*3+2]=(Math.random()-.5)*190}
const lxRainGeo=new THREE.BufferGeometry();
lxRainGeo.setAttribute('position',new THREE.BufferAttribute(lxRainPositions,3));
const lxRain=new THREE.Points(lxRainGeo,new THREE.PointsMaterial({color:0xb8dcff,size:.13,transparent:true,opacity:.7}));
lxRain.visible=false;scene.add(lxRain);
let lxRainOn=false;
lxWeatherButton.addEventListener('click',()=>{
 lxRainOn=!lxRainOn;lxRain.visible=lxRainOn;
 lxWeatherButton.textContent=lxRainOn?'RAIN: ON':'RAIN: OFF';
 scene.fog.near=lxRainOn?55:100;scene.fog.far=lxRainOn?230:330;
 toast(lxRainOn?'RAIN STARTED • LX CITY':'RAIN STOPPED • CLEAR WEATHER');
});
function lxAnimateWeather(dt){
 if(!lxRainOn)return;
 const a=lxRainGeo.attributes.position;
 for(let i=0;i<lxRainCount;i++){
  let y=a.array[i*3+1]-dt*34;
  if(y<.5){y=38+Math.random()*20;a.array[i*3]=(Math.random()-.5)*190;a.array[i*3+2]=(Math.random()-.5)*190}
  a.array[i*3+1]=y;
 }
 a.needsUpdate=true;
}
const lxWeatherLoop=()=>{requestAnimationFrame(lxWeatherLoop);if(!paused&&document.querySelector('#creator').style.display==='none')lxAnimateWeather(.033)};
requestAnimationFrame(lxWeatherLoop);
document.querySelector('#enterCity').addEventListener('click',()=>{lxWeatherButton.style.display='block'});


// LX CITY MILESTONE 18 — police station, ambulance dispatch and working traffic signals.
const lxCivicStation=new THREE.Group();
function lxCivicBox(x,y,z,w,h,d,color){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;lxCivicStation.add(m);return m;
}
lxCivicBox(0,4.4,0,22,8.8,15,0x9eabb3);
lxCivicBox(0,9,0,23,.55,16,0x263b4d);
lxCivicBox(0,2.1,7.58,7,4.2,.22,0x173c5a);
lxCivicBox(-7,2.1,7.58,5,4.2,.22,0x173c5a);
lxCivicBox(7,2.1,7.58,5,4.2,.22,0x173c5a);
lxCivicBox(0,1.7,7.76,2.4,3.4,.12,0x4b829a);
lxCivicBox(0,7.1,7.72,17,1.8,.3,0x0b2941);
const lxPoliceSign=document.createElement('canvas');lxPoliceSign.width=640;lxPoliceSign.height=160;
const lxPoliceCtx=lxPoliceSign.getContext('2d');lxPoliceCtx.fillStyle='#0b2941';lxPoliceCtx.fillRect(0,0,640,160);lxPoliceCtx.fillStyle='#e8f5ff';lxPoliceCtx.font='900 72px Arial';lxPoliceCtx.textAlign='center';lxPoliceCtx.fillText('LX POLICE',320,104);
const lxPoliceTexture=new THREE.CanvasTexture(lxPoliceSign);lxPoliceTexture.colorSpace=THREE.SRGBColorSpace;
const lxPoliceBoard=new THREE.Mesh(new THREE.PlaneGeometry(13,3.25),new THREE.MeshBasicMaterial({map:lxPoliceTexture}));lxPoliceBoard.position.set(0,7.1,7.9);lxCivicStation.add(lxPoliceBoard);
lxCivicStation.position.set(-70,0,70);scene.add(lxCivicStation);

// Ambulance bay markings and a clear emergency entrance at the existing hospital.
const lxHospitalBay=new THREE.Group();
for(let i=0;i<3;i++){
 const stripe=new THREE.Mesh(new THREE.BoxGeometry(.18,.035,11),mat(0xe7edf2));stripe.position.set(-5+i*5,.03,0);lxHospitalBay.add(stripe);
}
const hSign=document.createElement('canvas');hSign.width=512;hSign.height=128;
const hctx=hSign.getContext('2d');hctx.fillStyle='#f4f8fb';hctx.fillRect(0,0,512,128);hctx.fillStyle='#087dbb';hctx.font='900 68px Arial';hctx.textAlign='center';hctx.fillText('EMERGENCY',256,88);
const hTex=new THREE.CanvasTexture(hSign);hTex.colorSpace=THREE.SRGBColorSpace;
const hBoard=new THREE.Mesh(new THREE.PlaneGeometry(10,2.5),new THREE.MeshBasicMaterial({map:hTex}));hBoard.position.set(0,4.7,0);lxHospitalBay.add(hBoard);
lxHospitalBay.position.set(70,0,17);scene.add(lxHospitalBay);

let lxAmbulanceCalled=false;
function lxDispatchAmbulance(dt){
 if(!lxAmbulanceCalled)return;
 const target=walking?player.position:car?car.g.position:player.position;
 const dx=target.x-lxAmbulance.g.position.x,dz=target.z-lxAmbulance.g.position.z,d=Math.hypot(dx,dz);
 if(d>5){
  const step=Math.min(d,dt*15);
  lxAmbulance.g.position.x+=dx/d*step;lxAmbulance.g.position.z+=dz/d*step;
  lxAmbulance.g.rotation.y=Math.atan2(dx,dz);
 }else{
  lxAmbulanceCalled=false;
  toast('LX AMBULANCE ARRIVED • MEDICAL TEAM ON SITE');
 }
}

// Nine compact traffic-light posts. The same signal cycle controls traffic cars.
const lxTrafficSignals=[];
function lxBuildSignal(x,z){
 const g=new THREE.Group(),poleMat=mat(0x263746),caseMat=mat(0x111b25);
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,5.2,8),poleMat);pole.position.y=2.6;g.add(pole);
 const housing=new THREE.Mesh(new THREE.BoxGeometry(.62,1.65,.48),caseMat);housing.position.set(0,4.65,0);g.add(housing);
 const bulbs=[];
 [0.5,0,-.5].forEach((y,i)=>{
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),new THREE.MeshBasicMaterial({color:0x26313a}));bulb.position.set(0,4.65+y,.26);g.add(bulb);bulbs.push(bulb);
 });
 g.position.set(x,0,z);scene.add(g);lxTrafficSignals.push({g,bulbs});
}
for(const x of [-70,0,70])for(const z of [-70,0,70])lxBuildSignal(x-8,z-8);
let lxSignalClock=0;
function lxTrafficIsRed(t){
 const phase=lxSignalClock%16;
 const xGreen=phase<8;
 const pos=t.axis==='x'?t.g.position.x:t.g.position.z;
 const next=t.dir>0?Math.ceil((pos+.15)/70)*70:Math.floor((pos-.15)/70)*70;
 const distance=(next-pos)*t.dir;
 const nearJunction=distance>=0&&distance<9&&Math.abs(t.base%70)<7;
 return nearJunction&&(t.axis==='x'?!xGreen:xGreen);
}
function lxUpdateSignals(dt){
 lxSignalClock+=dt;
 const xGreen=lxSignalClock%16<8;
 lxTrafficSignals.forEach(({bulbs})=>{
  bulbs[0].material.color.setHex(xGreen?0x26313a:0xff332b);
  bulbs[1].material.color.setHex(0x302b20);
  bulbs[2].material.color.setHex(xGreen?0x35d47a:0x26313a);
 });
}
const lxCivicLoop=()=>{
 requestAnimationFrame(lxCivicLoop);
 if(paused||creator.style.display!=='none')return;
 const dt=.033;lxUpdateSignals(dt);lxDispatchAmbulance(dt);
};
requestAnimationFrame(lxCivicLoop);
document.querySelector('#enterCity').addEventListener('click',()=>{
 lawHud.style.display='block';
 toast('CITY SERVICES ONLINE • POLICE, HOSPITAL & TRAFFIC CONTROL');
});


// LX CITY MILESTONE 19 — enterable civic buildings, shops and player health.
const lxInteriorOverlay=document.createElement('div');
lxInteriorOverlay.id='lxInteriorOverlay';
lxInteriorOverlay.style.cssText='display:none;position:fixed;inset:0;z-index:30;background:#06111bee;color:#fff;font:14px Arial;overflow:auto;padding:22px;box-sizing:border-box';
document.body.appendChild(lxInteriorOverlay);
let lxInside=null,lxHealth=100,lxCash=250,lxLastHeal=0;
function lxInteriorClose(){
 lxInteriorOverlay.style.display='none';
 if(lxInside){lxInside.visible=false;lxInside=null}
 toast('EXITED BUILDING');
}
function lxInteriorOpen(kind,title,items){
 if(lxInside)return;
 const g=new THREE.Group();g.visible=false;
 const floor=new THREE.Mesh(new THREE.BoxGeometry(18,.25,14),mat(0x8c969d));floor.position.y=.1;g.add(floor);
 const wallMat=mat(0xd9e0e4),dark=mat(0x263747),wood=mat(0x805438);
 for(const [x,y,z,w,h,d] of [[0,2,-7,18,4,.3],[0,2,7,18,4,.3],[-9,2,0,.3,4,14],[9,2,0,.3,4,14]]){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),wallMat);m.position.set(x,y,z);g.add(m)
 }
 const lamp=new THREE.PointLight(0xffe5b5,1.1,24);lamp.position.set(0,3.5,0);g.add(lamp);
 for(let i=0;i<3;i++){
  const shelf=new THREE.Mesh(new THREE.BoxGeometry(3,2.2,.55),dark);shelf.position.set(-6+i*6,1.2,-5);g.add(shelf);
  for(let j=0;j<3;j++){const box=new THREE.Mesh(new THREE.BoxGeometry(.62,.5,.48),mat([0x3c8dba,0xd28b43,0x4a9b68][(i+j)%3]));box.position.set(-7.05+i*6+j*.95,1+j*.02,-4.62);g.add(box)}
 }
 for(let i=0;i<4;i++){
  const table=new THREE.Mesh(new THREE.BoxGeometry(1.8,.18,1.2),wood);table.position.set(-5+(i%2)*10,.9,1+Math.floor(i/2)*3);g.add(table);
  for(const [dx,dz] of [[-.7,-.45],[.7,-.45],[-.7,.45],[.7,.45]]){
   const leg=new THREE.Mesh(new THREE.BoxGeometry(.12,.85,.12),dark);leg.position.set(table.position.x+dx,.43,table.position.z+dz);g.add(leg)
  }
 }
 g.position.set(player.position.x+20,0,player.position.z+20);scene.add(g);lxInside=g;
 lxInteriorOverlay.innerHTML='<button id="lxInteriorExit" style="float:right;background:#1683c5;color:white;border:0;border-radius:8px;padding:12px">EXIT BUILDING</button><h1 style="color:#70caff">LX '+title+'</h1><p>Welcome inside. Explore this building and use the services below.</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:12px">'+items.map((it,i)=>'<button data-lx-service="'+i+'" style="background:#15314a;color:white;border:1px solid #4d88aa;border-radius:12px;padding:18px;text-align:left"><b>'+it.name+'</b><p>'+it.desc+'</p></button>').join('')+'</div><p id="lxInteriorMessage" style="color:#8fe0b8"></p>';
 lxInteriorOverlay.style.display='block';
 document.querySelector('#lxInteriorExit').onclick=lxInteriorClose;
 lxInteriorOverlay.querySelectorAll('[data-lx-service]').forEach((b,i)=>b.onclick=()=>items[i].run());
}
function lxMessage(t){const el=document.querySelector('#lxInteriorMessage');if(el)el.textContent=t}
function lxHealthHud(){
 let el=document.querySelector('#lxHealthHud');
 if(!el){el=document.createElement('div');el.id='lxHealthHud';el.style.cssText='position:fixed;right:12px;top:12px;z-index:12;background:#071827dd;color:white;border:1px solid #6bbce5;border-radius:10px;padding:10px;font:12px Arial;pointer-events:none';document.body.appendChild(el)}
 el.innerHTML='❤️ HEALTH '+Math.round(lxHealth)+'%<br>💵 $'+lxCash;
}
function lxHeal(){lxHealth=100;lxHealthHud();lxMessage('Medical treatment complete. Health restored to 100%.')}
function lxOpenShop(){lxInteriorOpen('shop','SUPERMARKET',[
 {name:'Buy water • $5',desc:'Restore a little health.',run:()=>{if(lxCash<5)return lxMessage('Not enough cash.');lxCash-=5;lxHealth=Math.min(100,lxHealth+8);lxHealthHud();lxMessage('Water purchased. Health +8%.')}},
 {name:'Buy food • $15',desc:'Restore more health.',run:()=>{if(lxCash<15)return lxMessage('Not enough cash.');lxCash-=15;lxHealth=Math.min(100,lxHealth+25);lxHealthHud();lxMessage('Food purchased. Health +25%.')}},
 {name:'Checkout',desc:'View your current balance.',run:()=>lxMessage('Available cash: $'+lxCash)}
])}
function lxOpenHospital(){lxInteriorOpen('hospital','HOSPITAL',[
 {name:'Medical treatment • $20',desc:'Restore player health.',run:()=>{if(lxCash<20)return lxMessage('Not enough cash.');lxCash-=20;lxHeal()}},
 {name:'Emergency desk',desc:'Request an ambulance.',run:()=>{lxAmbulanceCalled=true;lxMessage('Ambulance dispatched to your location.')}},
 {name:'Health check',desc:'Check your condition.',run:()=>lxMessage('Current health: '+Math.round(lxHealth)+'%.')}
])}
function lxOpenPolice(){lxInteriorOpen('police','POLICE STATION',[
 {name:'Front desk',desc:'Speak to the duty officer.',run:()=>lxMessage('Welcome to LX Police. How can we help?')},
 {name:'Clear wanted status',desc:'Resolve your current wanted level.',run:()=>{if(lxWantedLevel>0)setWanted(0,'POLICE DESK • CASE CLOSED');lxMessage('Police status checked.')}},
 {name:'Report assistance',desc:'Request public safety help.',run:()=>lxMessage('Your report has been registered.')}
])}
function lxOpenRestaurant(){lxInteriorOpen('restaurant','RESTAURANT',[
 {name:'Meal • $12',desc:'Restore 20% health.',run:()=>{if(lxCash<12)return lxMessage('Not enough cash.');lxCash-=12;lxHealth=Math.min(100,lxHealth+20);lxHealthHud();lxMessage('Meal served. Health +20%.')}},
 {name:'Drink • $5',desc:'Restore 8% health.',run:()=>{if(lxCash<5)return lxMessage('Not enough cash.');lxCash-=5;lxHealth=Math.min(100,lxHealth+8);lxHealthHud();lxMessage('Drink served.')}}
])}
function lxOpenHouse(){lxInteriorOpen('house','LX HOME',[
 {name:'Rest',desc:'Recover your health.',run:()=>{lxHeal();lxMessage('You rested at home. Health restored.')}},
 {name:'Home status',desc:'View your home.',run:()=>lxMessage('Welcome home. This is your LX CITY residence.')}
])}
function lxFindBuilding(){
 const p=player.position;
 const list=[
 {x:70,z:0,r:19,open:lxOpenHospital},
 {x:-70,z:70,r:19,open:lxOpenPolice},
 {x:40,z:14,r:17,open:()=>lxInteriorOpen('fuel','LX FUEL',[
  {name:'Refuel vehicle',desc:'Fill your current vehicle.',run:()=>{const v=vehicle||vehicles[0];v.fuel=100;lxUpdateFuelHud();lxMessage(v.model+' refuelled to 100%.')}},
  {name:'Station desk',desc:'Fuel station services.',run:()=>lxMessage('Welcome to LX FUEL.')}
 ])},
 {x:-42,z:0,r:15,open:lxOpenShop},
 {x:0,z:-42,r:15,open:lxOpenRestaurant},
 {x:0,z:42,r:15,open:lxOpenHouse}
 ];
 let best=null,dist=Infinity;
 for(const b of list){const d=Math.hypot(p.x-b.x,p.z-b.z);if(d<b.r&&d<dist){best=b;dist=d}}
 return best;
}
const lxOldAction=action;
action=function(){
 if(lxInteriorOverlay.style.display==='block'){lxInteriorClose();return}
 if(walking){
  const b=lxFindBuilding();
  if(b){b.open();return}
 }
 lxOldAction();
};
document.querySelector('#enterCity').addEventListener('click',lxHealthHud);
