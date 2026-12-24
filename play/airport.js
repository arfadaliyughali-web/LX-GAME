export function initLXAirportSystem({THREE,scene,mat,isSmallDevice,toast}){
 const airport=new THREE.Group();airport.position.set(145,0,145);scene.add(airport);
 const add=(geo,material,x,y,z,parent=airport)=>{const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=false;m.receiveShadow=false;parent.add(m);return m};
 const concrete=mat(0x777f83),dark=mat(0x263746),glass=new THREE.MeshStandardMaterial({color:0x4c91ae,metalness:.35,roughness:.25}),white=mat(0xe8edf0),blue=mat(0x087db7);
 add(new THREE.BoxGeometry(112,.22,24),concrete,0,.02,0);
 for(let z of [-9,9])add(new THREE.BoxGeometry(112,.08,.25),white,0,.18,z);
 for(let x=-48;x<52;x+=12)add(new THREE.BoxGeometry(5,.06,.22),white,x,.19,0);
 // Terminal and control tower
 add(new THREE.BoxGeometry(34,7,13),white,-5,3.5,-29);
 add(new THREE.BoxGeometry(34,3,13),glass,-5,5.1,-21.9);
 add(new THREE.BoxGeometry(36,.55,15),dark,-5,7.15,-29);
 add(new THREE.BoxGeometry(7,18,7),white,20,9,-32);
 add(new THREE.BoxGeometry(8,3,8),glass,20,18.5,-32);
 add(new THREE.BoxGeometry(9,.5,9),dark,20,20.2,-32);
 // Terminal sign
 const cv=document.createElement('canvas');cv.width=512;cv.height=128;const c=cv.getContext('2d');c.fillStyle='#06243a';c.fillRect(0,0,512,128);c.fillStyle='#8ee0ff';c.font='900 64px Arial';c.textAlign='center';c.fillText('LX INTERNATIONAL AIRPORT',256,86);
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(27,4),new THREE.MeshBasicMaterial({map:tex}));sign.position.set(-5,6.5,-22);airport.add(sign);
 function plane(){
  const g=new THREE.Group(),body=new THREE.MeshStandardMaterial({color:0xe9edf1,roughness:.48}),wing=mat(0xc5d1d8),engine=mat(0x596b77);
  const part=(geo,ma,x,y,z)=>{const m=new THREE.Mesh(geo,ma);m.position.set(x,y,z);g.add(m);return m};
  part(new THREE.CylinderGeometry(.75,.75,12,12),body,0,0,0).rotation.x=Math.PI/2;
  part(new THREE.ConeGeometry(.75,2.5,12),body,0,0,7.1).rotation.x=Math.PI/2;
  part(new THREE.BoxGeometry(19,.22,3.1),wing,0,-.1,-.2);
  part(new THREE.BoxGeometry(6,.16,2),wing,0,0,-5.3);
  part(new THREE.BoxGeometry(.2,2.8,2.3),wing,0,1.25,-5.3);
  for(const x of [-3.5,3.5]){const e=part(new THREE.CylinderGeometry(.62,.62,2.1,12),engine,x,-.45,-.1);e.rotation.x=Math.PI/2}
  const stripe=part(new THREE.BoxGeometry(.16,.18,8),blue,0,.42,-.3);
  return g;
 }
 const aircraft=[plane()];if(!isSmallDevice)aircraft.push(plane());
 aircraft.forEach((p,i)=>{p.scale.setScalar(i?0.82:1);scene.add(p);});
 let phase=0;
 const hud=document.createElement('div');hud.id='lxAirportHud';hud.innerHTML='<b>LX INTERNATIONAL AIRPORT</b><span>RUNWAY 01 • FLIGHT OPERATIONS</span><small id="lxFlightStatus">AIRCRAFT PREPARING</small>';document.body.appendChild(hud);
 const css=document.createElement('style');css.textContent='#lxAirportHud{display:none;position:fixed;z-index:9;right:12px;bottom:76px;max-width:205px;padding:10px 12px;border:1px solid #63c9f088;border-radius:10px;background:#071827df;color:#fff;font:10px Arial;pointer-events:none}#lxAirportHud b,#lxAirportHud span,#lxAirportHud small{display:block;margin-top:4px}#lxAirportHud b{color:#8bdcff;letter-spacing:1px;font-size:9px}';document.head.appendChild(css);
 function update(dt){
  phase=(phase+dt*.075)%(Math.PI*2);
  aircraft.forEach((p,i)=>{
   const a=phase+i*Math.PI;
   const flying=(a>1.4&&a<4.9);
   const x=145+Math.cos(a)*58,z=145+Math.sin(a)*58;
   p.position.set(x,flying?18+Math.sin(a*2)*2:1.2,z);
   p.rotation.y=-a+Math.PI/2;
   p.rotation.z=flying?Math.sin(a*2)*.035:0;
   const status=document.querySelector('#lxFlightStatus');
   if(status)status.textContent=flying?'AIRCRAFT IN FLIGHT • '+(i+1):'GROUND OPERATIONS • '+(i+1);
  });
 }
 function show(){hud.style.display='block';toast('LX INTERNATIONAL AIRPORT • FLIGHT OPERATIONS ACTIVE')}
 return {update,show};
}
