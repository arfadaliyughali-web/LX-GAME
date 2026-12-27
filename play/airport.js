export function initLXAirportSystem({THREE,scene,mat,isSmallDevice,toast}){
 // GHALI INTERNATIONAL AIRPORT — complete lightweight city airport.
 const airport=new THREE.Group();airport.position.set(145,0,145);scene.add(airport);
 const add=(geo,material,x,y,z,parent=airport)=>{const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m};
 const concrete=mat(0x747d83),apron=mat(0x8c969b),dark=mat(0x263746),white=mat(0xe8edf0),blue=mat(0x087db7),yellow=mat(0xf4c84c);
 const glass=new THREE.MeshStandardMaterial({color:0x4c91ae,metalness:.35,roughness:.25});
 const line=(x,z,w,d,color=white,y=.18)=>add(new THREE.BoxGeometry(w,.045,d),mat(color),x,y,z);
 function label(text,x,y,z,w=12,h=1.8,size=48){
  const cv=document.createElement('canvas');cv.width=1024;cv.height=192;const c=cv.getContext('2d');
  c.fillStyle='#06243a';c.fillRect(0,0,1024,192);c.fillStyle='#8ee0ff';c.font='900 '+size+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(text,512,96);
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);airport.add(m);return m;
 }
 // Runway, centreline, thresholds and runway-end identifiers.
 add(new THREE.BoxGeometry(132,.24,30),concrete,0,.02,0);
 line(0,0,118,.3,0xffffff,.17);
 for(let x=-55;x<=55;x+=12)line(x,0,5,.32,0xffffff,.18);
 for(const end of [-1,1]){
  for(let z=-1;z<=1;z++)line(end*61,z*1.5,3,.32,0xffffff,.18);
  for(let z=-1;z<=1;z++)line(end*57,z*5,2,.35,0xffffff,.18);
  label(end<0?'01':'19',end*51,0.24,7,5,1.5,64);
 }
 // Taxiway and broad aircraft apron.
 add(new THREE.BoxGeometry(10,.16,56),concrete,0,.04,-42);
 add(new THREE.BoxGeometry(76,.18,30),apron,-2,.04,-77);
 line(0,-42,2,.08,0xf2c64d,.16);
 for(let x=-31;x<=31;x+=15){line(x,-77,9,.25,0xf2c64d,.17);line(x,-91,9,.25,0xf2c64d,.17)}
 // Terminal main building, glass concourse, canopy and passenger entrance.
 add(new THREE.BoxGeometry(48,9,17),white,-7,4.5,-112);
 add(new THREE.BoxGeometry(45,4.2,1),glass,-7,6,-103.2);
 add(new THREE.BoxGeometry(51,.6,19),dark,-7,9.2,-112);
 add(new THREE.BoxGeometry(48,.5,5),blue,-7,8.4,-101);
 for(let x=-26;x<=12;x+=9){
  add(new THREE.BoxGeometry(1.2,3.2,.22),dark,x,3.2,-102.5);
  add(new THREE.BoxGeometry(.5,2.8,.12),glass,x,3.2,-102.3);
 }
 label('GHALI INTERNATIONAL AIRPORT',-7,7.1,-101.9,38,3.4,48);
 label('WELCOME • DEPARTURES • ARRIVALS',-7,2.3,-102.2,30,1.5,34);
 // Check-in hall interior visible through glazed frontage.
 for(let x=-22;x<=8;x+=7){
  add(new THREE.BoxGeometry(3.2,1.4,1.2),blue,x,1.3,-108);
  add(new THREE.BoxGeometry(2.7,.12,1),white,x,2.05,-108);
 }
 // Air traffic control tower with panoramic cabin.
 add(new THREE.BoxGeometry(8,19,8),white,28,9.5,-109);
 add(new THREE.BoxGeometry(10,3.5,10),glass,28,20.2,-109);
 add(new THREE.BoxGeometry(11,.5,11),dark,28,22.2,-109);
 label('GHALI ATC',28,20.3,-103.7,7,1.5,48);
 // Two passenger boarding gates and jet bridges.
 for(let i=0;i<2;i++){
  const x=-20+i*26;
  add(new THREE.BoxGeometry(12,4,7),glass,x,2,-91);
  add(new THREE.BoxGeometry(9,2.5,5),white,x,1.3,-85);
  label('GATE '+(i+1),x,4.2,-87,7,1.4,54);
 }
 // Hangar and airport service buildings.
 add(new THREE.BoxGeometry(23,10,17),white,-43,5,-65);
 add(new THREE.BoxGeometry(24,.7,18),dark,-43,10.2,-65);
 add(new THREE.BoxGeometry(18,7,.3),glass,-43,4,-56.3);
 label('AIRCRAFT HANGAR',-43,8,-56.05,18,2.1,48);
 add(new THREE.BoxGeometry(12,5,9),white,44,2.5,-85);
 label('FIRE & RESCUE',44,4.4,-80.2,10,1.5,42);
 // Apron stand markings, parking bays and runway edge lights.
 for(let x=-31;x<=31;x+=15){
  line(x,-75,9,.22,0xf4c84c,.17);
  for(const side of [-1,1]){
   const lamp=new THREE.Mesh(new THREE.SphereGeometry(.24,8,6),new THREE.MeshBasicMaterial({color:0x75d9ff}));
   lamp.position.set(x,.42,side*13-77);airport.add(lamp);
  }
 }
 for(let x=-63;x<=63;x+=8)for(const z of [-14,14]){
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),new THREE.MeshBasicMaterial({color:0x9edcff}));
  lamp.position.set(x,.28,z);airport.add(lamp);
 }
 // Parking lot and access road.
 add(new THREE.BoxGeometry(48,.16,19),concrete,45,.02,-119);
 for(let x=25;x<=65;x+=5)line(x,-119,3,.18,0xffffff,.14);
 add(new THREE.BoxGeometry(118,.12,7),dark,0,.01,-132);
 for(let x=-55;x<58;x+=10)line(x,-132,5,.15,0xe9e4d8,.12);

 // LX AIRPORT EXPANSION — cargo, parking, fuel, perimeter and passenger access.
 add(new THREE.BoxGeometry(30,6,18),white,65,3,-65);
 add(new THREE.BoxGeometry(31,.55,19),dark,65,6.2,-65);
 add(new THREE.BoxGeometry(26,2.8,.25),glass,65,3.5,-55.8);
 label('LX CARGO',65,4.6,-55.5,19,1.6,54);
 add(new THREE.BoxGeometry(38,.14,23),concrete,64,.02,-39);
 for(let x=48;x<=80;x+=8)line(x,-39,5,.22,0xf4c84c,.13);
 add(new THREE.BoxGeometry(52,.14,24),concrete,-7,.02,-145);
 for(let x=-28;x<=14;x+=6)for(let z=-154;z<=-137;z+=8)line(x,z,4,.2,0xffffff,.13);
 add(new THREE.BoxGeometry(12,7,12),white,-54,3.5,-112);
 add(new THREE.CylinderGeometry(3.2,3.2,5,16),yellow,-54,2.5,-112);
 label('FUEL',-54,6.5,-105,8,1.5,52);
 // Road loop connects passenger terminal, parking and cargo zone.
 add(new THREE.BoxGeometry(128,.12,8),dark,4,.02,-160);
 add(new THREE.BoxGeometry(8,.12,58),dark,66,.02,-110);
 for(let x=-55;x<65;x+=12)line(x,-160,5,.12,0xf1e8cf,.12);
 // Security perimeter markers and runway edge lighting.
 for(let x=-72;x<=72;x+=12)for(const z of [-18,18]){
  const post=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,1.4,6),dark);post.position.set(x,.7,z);airport.add(post);
 }
 for(let x=-64;x<=64;x+=8)for(const z of [-16,16]){
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.17,8,6),new THREE.MeshBasicMaterial({color:0x8edfff}));lamp.position.set(x,.35,z);airport.add(lamp);
 }
\n // MAIN PASSENGER TERMINAL — enlarged and positioned beside the runway so it is
 // immediately visible when the player arrives at the airport marker.
 add(new THREE.BoxGeometry(76,13,24),white,-9,6.5,-43);
 add(new THREE.BoxGeometry(72,5,1.2),glass,-9,8,-30.8);
 add(new THREE.BoxGeometry(80,.9,27),dark,-9,13.2,-43);
 add(new THREE.BoxGeometry(84,.7,9),blue,-9,11.5,-28);
 for(let x=-43;x<=25;x+=9){
  add(new THREE.BoxGeometry(1.4,4.5,.28),dark,x,4.5,-30.1);
  add(new THREE.BoxGeometry(.8,4,.18),glass,x,4.5,-29.9);
 }
 label('GHALI INTERNATIONAL AIRPORT',-9,10.2,-29.4,56,4.4,62);
 label('PASSENGER TERMINAL • ARRIVALS & DEPARTURES',-9,3.1,-29.1,48,2,36);
 // Forecourt, terminal access lanes and marked passenger drop-off.
 add(new THREE.BoxGeometry(92,.18,24),concrete,-9,.06,-12);
 add(new THREE.BoxGeometry(92,.16,8),dark,-9,.08,5);
 for(let x=-49;x<=31;x+=8)line(x,-12,4,.25,0xf4c84c,.19);
 for(let x=-45;x<=27;x+=12){
  add(new THREE.BoxGeometry(5,3.4,2.4),blue,x,1.8,-4);
  add(new THREE.BoxGeometry(5,.25,2.6),white,x,3.6,-4);
 }
 // Additional passenger gates and a clearly visible airside apron.
 add(new THREE.BoxGeometry(88,.18,34),apron,-9,.08,-77);
 for(let x=-44;x<=26;x+=14){
  line(x,-77,10,.3,0xf4c84c,.2);
  add(new THREE.BoxGeometry(3,.22,3),yellow,x,.24,-62);
 }
 // Airport entry monument and roadside wayfinding sign.
 add(new THREE.BoxGeometry(2,8,2),dark,-62,4,-5);
 add(new THREE.BoxGeometry(2,8,2),dark,44,4,-5);
 add(new THREE.BoxGeometry(110,.5,3),blue,-9,8,-5);
 label('GHALI AIRPORT • MAIN ENTRANCE',-9,8.4,-3.2,48,2.6,52);

 // Aircraft model with wings, engines, tail, windows and LX livery.
 function plane(){
  const g=new THREE.Group(),body=new THREE.MeshStandardMaterial({color:0xf0f3f5,roughness:.42}),wing=mat(0xc5d1d8),engine=mat(0x596b77);
  const part=(geo,ma,x,y,z)=>{const m=new THREE.Mesh(geo,ma);m.position.set(x,y,z);g.add(m);return m};
  part(new THREE.CylinderGeometry(.75,.75,15,14),body,0,0,0).rotation.x=Math.PI/2;
  part(new THREE.ConeGeometry(.75,2.5,14),body,0,0,8.7).rotation.x=Math.PI/2;
  part(new THREE.BoxGeometry(21,.2,3.3),wing,0,-.12,-.2);
  part(new THREE.BoxGeometry(7,.16,2.3),wing,0,.1,-6.5);
  part(new THREE.BoxGeometry(.2,3,2.5),wing,0,1.35,-6.5);
  for(const x of [-3.8,3.8]){
   const e=part(new THREE.CylinderGeometry(.62,.62,2.3,12),engine,x,-.48,-.15);e.rotation.x=Math.PI/2;
  }
  for(let z=-4.8;z<=5.8;z+=1.35){
   const win=part(new THREE.BoxGeometry(.09,.28,.55),blue,-.755,.45,z);
   const win2=part(new THREE.BoxGeometry(.09,.28,.55),blue,.755,.45,z);
  }
  part(new THREE.BoxGeometry(.18,.16,9),blue,0,.42,-.4);
  for(const x of [-1.8,1.8]){
   const wheel=part(new THREE.CylinderGeometry(.32,.32,.18,10),dark,x,-.85,1.8);wheel.rotation.z=Math.PI/2;
  }
  return g;
 }
 const aircraft=[plane()];if(!isSmallDevice)aircraft.push(plane());
 aircraft.forEach((p,i)=>{p.scale.setScalar(i?.78:1);scene.add(p)});
 let phase=0;
 const hud=document.createElement('div');hud.id='lxAirportHud';
 hud.innerHTML='<b>GHALI INTERNATIONAL AIRPORT</b><span>RUNWAY 01/19 • FLIGHT OPERATIONS</span><small id="lxFlightStatus">AIRCRAFT PREPARING</small>';
 document.body.appendChild(hud);
 const css=document.createElement('style');css.textContent='#lxAirportHud{display:none;position:fixed;z-index:9;right:12px;bottom:76px;max-width:225px;padding:10px 12px;border:1px solid #63c9f088;border-radius:10px;background:#071827df;color:#fff;font:10px Arial;pointer-events:none}#lxAirportHud b,#lxAirportHud span,#lxAirportHud small{display:block;margin-top:4px}#lxAirportHud b{color:#8bdcff;letter-spacing:1px;font-size:9px}';document.head.appendChild(css);
 function update(dt){
  phase=(phase+dt*.055)%(Math.PI*2);
  aircraft.forEach((p,i)=>{
   const a=phase+i*Math.PI;
   const flying=a>1.4&&a<4.9;
   const x=145+Math.cos(a)*58,z=145+Math.sin(a)*58;
   p.position.set(x,flying?18+Math.sin(a*2)*2:1.3,z);
   p.rotation.y=-a+Math.PI/2;
   p.rotation.z=flying?Math.sin(a*2)*.035:0;
   const status=document.querySelector('#lxFlightStatus');
   if(status)status.textContent=flying?'AIRCRAFT IN FLIGHT • FLIGHT '+(i+1):'GROUND OPERATIONS • FLIGHT '+(i+1);
  });
 }
 function show(){hud.style.display='block';toast('GHALI INTERNATIONAL AIRPORT • FLIGHT OPERATIONS ACTIVE')}
 return {update,show};
}
