export function initLXBusSystem({THREE,scene,mat,people,rand,isSmallDevice,toast}){
 const stops=[{name:'LX MALL',x:-70,z:-10},{name:'LXPHERE HQ',x:0,z:-10},{name:'LX HOSPITAL',x:70,z:-10},{name:'LX HOTEL',x:10,z:-70},{name:'LX STADIUM',x:10,z:70},{name:'LX POLICE',x:-70,z:70}];
 const route=[stops[0],stops[1],stops[2],{name:'NORTH TURN',x:70,z:-70},stops[3],stops[4],{name:'WEST TURN',x:-70,z:70},stops[5],stops[0]];
 function makeBus(start){
  const g=new THREE.Group(),paint=new THREE.MeshStandardMaterial({color:0x087db7,roughness:.38,metalness:.3}),glass=new THREE.MeshStandardMaterial({color:0x142d3c,roughness:.2,metalness:.35}),rubber=mat(0x101318),white=mat(0xe8f2f5);
  const part=(geo,ma,x,y,z)=>{const m=new THREE.Mesh(geo,ma);m.position.set(x,y,z);m.castShadow=true;g.add(m);return m};
  part(new THREE.BoxGeometry(2.65,2.55,7.2),paint,0,1.55,0);part(new THREE.BoxGeometry(2.68,.22,7.25),white,0,.38,0);part(new THREE.BoxGeometry(2.5,.85,6.55),glass,0,2.12,-.02);part(new THREE.BoxGeometry(2.72,.22,1.15),paint,0,2.88,0);
  for(const z of [-2.55,-1.25,.1,1.45,2.65]){part(new THREE.BoxGeometry(.045,.76,.06),white,-1.34,2.12,z);part(new THREE.BoxGeometry(.045,.76,.06),white,1.34,2.12,z)}
  for(const x of [-1.05,1.05])for(const z of [-2.35,2.35]){const wheel=part(new THREE.CylinderGeometry(.48,.48,.25,12),rubber,x,.55,z);wheel.rotation.z=Math.PI/2}
  for(const x of [-.78,.78])part(new THREE.BoxGeometry(.38,.22,.12),white,x,1.05,3.64);
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const c=canvas.getContext('2d');c.fillStyle='#06243a';c.fillRect(0,0,512,128);c.fillStyle='#8ee0ff';c.font='900 64px Arial';c.textAlign='center';c.fillText('LX CITY BUS',256,88);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;const sign=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.55),new THREE.MeshBasicMaterial({map:texture}));sign.position.set(0,2.95,3.66);g.add(sign);
  g.position.set(route[start].x,0,route[start].z);scene.add(g);return {g,segment:start,progress:0,stopTimer:3.5,passengers:[],capacity:12};
 }
 const buses=isSmallDevice?[makeBus(0)]:[makeBus(0),makeBus(3)];
 const hud=document.createElement('div');hud.id='lxBusHud';hud.innerHTML='<b>LX CITY BUS</b><span id="lxBusStatus">CITY LOOP • WAITING</span><small id="lxBusPassengers">PASSENGERS 0/12</small>';document.body.appendChild(hud);
 const css=document.createElement('style');css.textContent='#lxBusHud{display:none;position:fixed;z-index:9;left:12px;bottom:76px;max-width:190px;padding:9px 12px;border:1px solid #63c9f088;border-radius:10px;background:#071827df;color:#fff;font:10px Arial;pointer-events:none}#lxBusHud b{display:block;color:#8bdcff;font-size:9px;letter-spacing:1.3px}#lxBusHud span,#lxBusHud small{display:block;margin-top:4px;font-size:9px}';document.head.appendChild(css);
 function update(dt){
  for(const bus of buses){
   if(bus.stopTimer>0){
    bus.stopTimer-=dt;
    if(bus.stopTimer<=0){
     const stop=route[bus.segment];
     bus.passengers=bus.passengers.filter(p=>{
      if(p.leaveAt===bus.segment){const person=p.person;person.onBus=false;person.g.visible=true;person.g.position.set(stop.x+(rand()-.5)*4,0,stop.z+4+rand()*2);person.mode='commute';person.activity='walking';person.destinationX=person.g.position.x+(rand()-.5)*18;person.destinationZ=person.g.position.z+(rand()-.5)*18;return false}return true;
     });
     if(stops.some(x=>x.name===stop.name))for(const person of people){
      if(bus.passengers.length>=bus.capacity)break;
      if(person.activity==='inside'||!person.g.visible||person.onBus)continue;
      if(Math.hypot(person.g.position.x-stop.x,person.g.position.z-stop.z)<7&&rand()<.55){person.onBus=true;person.g.visible=false;bus.passengers.push({person,leaveAt:(bus.segment+1+Math.floor(rand()*3))%route.length})}
     }
     bus.stopTimer=0;
    }continue;
   }
   const next=(bus.segment+1)%route.length,a=route[bus.segment],b=route[next],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
   bus.progress=Math.min(1,bus.progress+dt*7/Math.max(1,length));bus.g.position.set(a.x+dx*bus.progress,0,a.z+dz*bus.progress);bus.g.rotation.y=Math.atan2(dx,dz);
   if(bus.progress>=1){bus.segment=next;bus.progress=0;bus.stopTimer=3.2;if(stops.some(x=>x.name===route[next].name)){const status=document.querySelector('#lxBusStatus');if(status)status.textContent='STOP: '+route[next].name}}
  }
  const total=buses.reduce((n,b)=>n+b.passengers.length,0),el=document.querySelector('#lxBusPassengers');if(el)el.textContent='PASSENGERS '+total+'/'+(buses.length*12);
 }
 function show(){hud.style.display='block';toast('LX CITY BUS NETWORK • CITY LOOP ACTIVE')}
 return {update,show,hud};
}
