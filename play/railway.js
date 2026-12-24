export function initLXRailwaySystem({THREE,scene,mat,isSmallDevice,toast}){
 // LX CITY RAIL — compact scripted passenger shuttle and station.
 const station=new THREE.Group();station.position.set(-145,0,145);scene.add(station);
 const add=(geo,material,x,y,z,parent=station)=>{const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=false;m.receiveShadow=false;parent.add(m);return m};
 const concrete=mat(0x747d83),dark=mat(0x263746),white=mat(0xe9eef2),blue=mat(0x087db7),glass=new THREE.MeshStandardMaterial({color:0x559bb5,metalness:.2,roughness:.25});
 // Double track and sleepers.
 for(const z of [-5,5]){
  add(new THREE.BoxGeometry(112,.18,.34),dark,0,.12,z);
  for(let x=-55;x<=55;x+=3)add(new THREE.BoxGeometry(1.2,.18,13),mat(0x594b3d),x,.02,0);
 }
 // Platforms, tactile edges and canopy.
 add(new THREE.BoxGeometry(94,.55,8),concrete,0,.25,-13);
 add(new THREE.BoxGeometry(94,.55,8),concrete,0,.25,13);
 for(const z of [-16.8,16.8])add(new THREE.BoxGeometry(94,.12,.25),mat(0xf2c64d),0,.58,z);
 for(const x of [-38,-18,2,22,42]){
  add(new THREE.CylinderGeometry(.18,.18,6,8),dark,x,3.4,-13);
  add(new THREE.CylinderGeometry(.18,.18,6,8),dark,x,3.4,13);
 }
 add(new THREE.BoxGeometry(98,.45,27),blue,0,6.5,0);
 // Station concourse and glazed entrance.
 add(new THREE.BoxGeometry(29,7,12),white,0,3.5,29);
 add(new THREE.BoxGeometry(27,3.4,.25),glass,0,4.4,22.8);
 add(new THREE.BoxGeometry(31,.5,14),dark,0,7.2,29);
 const cv=document.createElement('canvas');cv.width=1024;cv.height=192;const c=cv.getContext('2d');c.fillStyle='#06243a';c.fillRect(0,0,1024,192);c.fillStyle='#8ee0ff';c.font='900 68px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('LX CENTRAL RAILWAY STATION',512,96);
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;const sign=new THREE.Mesh(new THREE.PlaneGeometry(26,4),new THREE.MeshBasicMaterial({map:tex}));sign.position.set(0,5.5,22.55);station.add(sign);
 // Ticket hall counters and information board.
 for(let x=-9;x<=9;x+=9){add(new THREE.BoxGeometry(5,1.2,1.5),blue,x,1.1,31);add(new THREE.BoxGeometry(4.6,.12,1.3),white,x,1.75,31)}
 const board=new THREE.Mesh(new THREE.BoxGeometry(9,3,.25),dark);board.position.set(0,4.5,22.4);station.add(board);
 // Train: three connected passenger carriages with window bands.
 const train=new THREE.Group();scene.add(train);
 const carriage=(z)=>{
  const car=new THREE.Group();
  const shell=new THREE.Mesh(new THREE.BoxGeometry(5.2,3.6,15),white);shell.position.y=2.25;car.add(shell);
  const band=new THREE.Mesh(new THREE.BoxGeometry(5.28,1.35,13.8),glass);band.position.set(0,2.65,0);car.add(band);
  const stripe=new THREE.Mesh(new THREE.BoxGeometry(5.3,.34,14.2),blue);stripe.position.set(0,1.9,0);car.add(stripe);
  for(const side of [-1,1])for(let p=-5;p<=5;p+=2.5){
   const win=new THREE.Mesh(new THREE.BoxGeometry(.08,.75,1.55),dark);win.position.set(side*2.67,2.85,p);car.add(win);
  }
  for(const side of [-1,1]){
   const wheel1=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.25,10),dark);wheel1.rotation.z=Math.PI/2;wheel1.position.set(side*2.55,.55,-4.5);car.add(wheel1);
   const wheel2=wheel1.clone();wheel2.position.z=4.5;car.add(wheel2);
  }
  car.position.z=z;train.add(car);
 };
 carriage(-16);carriage(0);carriage(16);
 const nose=new THREE.Mesh(new THREE.BoxGeometry(5.25,1.3,1),blue);nose.position.set(0,2.2,-23.6);train.add(nose);
 const headlight=new THREE.Mesh(new THREE.SphereGeometry(.28,8,6),new THREE.MeshBasicMaterial({color:0xfff1b2}));headlight.position.set(0,2.5,-24.15);train.add(headlight);
 let progress=-48,dir=1,elapsed=0,stopTime=0;
 const hud=document.createElement('div');hud.id='lxRailHud';hud.innerHTML='<b>LX CITY RAIL</b><span>LINE 01 • CENTRAL STATION</span><small id="lxRailStatus">TRAIN APPROACHING</small>';document.body.appendChild(hud);
 const css=document.createElement('style');css.textContent='#lxRailHud{display:none;position:fixed;z-index:9;right:12px;bottom:122px;max-width:210px;padding:10px 12px;border:1px solid #63c9f088;border-radius:10px;background:#071827df;color:#fff;font:10px Arial;pointer-events:none}#lxRailHud b,#lxRailHud span,#lxRailHud small{display:block;margin-top:4px}#lxRailHud b{color:#8bdcff;letter-spacing:1px;font-size:9px}';document.head.appendChild(css);
 function update(dt){
  elapsed+=dt;
  if(stopTime>0)stopTime-=dt;
  else{
   progress+=dir*(isSmallDevice?7:9)*dt;
   if(progress>48){progress=48;dir=-1;stopTime=3}
   if(progress< -48){progress=-48;dir=1;stopTime=3}
  }
  train.position.set(-145+progress,.0,145);
  train.rotation.y=dir>0?Math.PI:0;
  const s=document.querySelector('#lxRailStatus');
  if(s)s.textContent=stopTime>0?'TRAIN STOPPED • PASSENGERS BOARDING':dir>0?'TRAIN TO EAST TERMINUS':'TRAIN TO WEST TERMINUS';
 }
 function show(){hud.style.display='block';toast('LX CENTRAL RAILWAY STATION • LINE 01 ACTIVE')}
 return {update,show};
}
