export function initLXPlacesSystem({THREE,scene,isSmallDevice,toast}){
 const root=new THREE.Group();root.name='LX CITY • CIVIC AND COMMUNITY DISTRICTS';scene.add(root);
 const M=(c,r=.78,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const concrete=M(0x899397),glass=M(0x5796b2,.28,.2),dark=M(0x263746,.48,.35),white=M(0xe8e5d9),green=M(0x397b49),gold=M(0xe5b84f);
 const add=(p,g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!isSmallDevice;o.receiveShadow=!isSmallDevice;p.add(o);return o};
 function sign(p,t,x,y,z,w=18){const cv=document.createElement('canvas');cv.width=1024;cv.height=160;const c=cv.getContext('2d');c.fillStyle='#06243a';c.fillRect(0,0,1024,160);c.fillStyle='#8ee0ff';c.font='900 58px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(t,512,80);const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;const o=new THREE.Mesh(new THREE.PlaneGeometry(w,2.2),new THREE.MeshBasicMaterial({map:tex}));o.position.set(x,y,z);p.add(o)}
 function building(name,x,z,w,d,h,color,floors=2){
  const g=new THREE.Group();g.name=name;add(g,new THREE.BoxGeometry(w,h,d),M(color),0,h/2,0);add(g,new THREE.BoxGeometry(w+1,.55,d+1),dark,0,h+.25,0);
  add(g,new THREE.BoxGeometry(w*.32,h*.48,.16),glass,0,h*.48,d/2+.09);add(g,new THREE.BoxGeometry(w*.38,2,.28),dark,0,1.05,d/2+.12);
  for(let f=0;f<floors;f++)for(let col=-2;col<=2;col++)add(g,new THREE.BoxGeometry(1.5,1.25,.12),glass,col*w*.16,2.4+f*Math.max(2.5,(h-3)/floors),d/2+.11);
  add(g,new THREE.BoxGeometry(w*.48,.16,4),concrete,0,.08,d/2+2.2);for(const sx of [-w*.18,w*.18])add(g,new THREE.CylinderGeometry(.22,.25,3,8),white,sx,1.5,d/2+.45);
  sign(g,name,0,h*.78,d/2+.22,Math.min(w+3,24));g.position.set(x,0,z);root.add(g);return g;
 }
 const landmarks=[
  building('LX UNIVERSITY',-140,-140,30,22,15,0xc5c4b4,3),
  building('LX SECONDARY SCHOOL',140,-140,27,20,10,0xd4c6a9,2),
  building('LX FIRE & RESCUE',140,70,23,19,9,0xd8dadd,2),
  building('LX CENTRAL MARKET',-140,-70,28,22,8,0xd0b28a,1),
  building('LX INDUSTRIAL ESTATE',-140,0,30,24,12,0x9da9ae,2),
  building('LX BANK',70,-140,20,17,12,0xc5d0d5,3),
  building('LX CINEMA & ENTERTAINMENT',70,140,24,20,11,0x4e5e78,2),
  building('LX FUEL STATION',140,0,18,16,6,0xe3e0d4,1),
  building('LX CITY BUS TERMINAL',-70,140,27,20,8,0x8eb4c1,1),
  building('LX PUBLIC LIBRARY',-70,-140,22,18,10,0xd2c7ae,2)
 ];
 const fuel=landmarks.find(x=>x.name==='LX FUEL STATION');add(fuel,new THREE.BoxGeometry(15,.4,10),M(0x087db7),0,6.4,0);
 for(const x of [-4,0,4]){add(fuel,new THREE.BoxGeometry(1.25,2,.9),white,x,1.3,0);add(fuel,new THREE.BoxGeometry(.8,.42,.08),dark,x,1.65,.48)}
 const park=new THREE.Group();park.name='LX CENTRAL PARK';add(park,new THREE.BoxGeometry(48,.18,34),M(0x4f8151),0,.02,0);
 for(let x=-18;x<=18;x+=9){add(park,new THREE.BoxGeometry(.55,.08,29),concrete,x,.15,0);for(const z of [-11,11]){add(park,new THREE.CylinderGeometry(.18,.25,3,7),M(0x684b32),x,1.65,z);add(park,new THREE.SphereGeometry(2.2,9,7),green,x,3.6,z)}}
 for(const x of [-10,10])for(const z of [-5,5]){add(park,new THREE.BoxGeometry(3,.25,.65),M(0x76553b),x,.65,z);for(const sx of [-1,1])add(park,new THREE.BoxGeometry(.12,.7,.12),dark,x+sx*1.25,.35,z)}
 add(park,new THREE.CylinderGeometry(.45,.55,2.2,12),M(0x3b8da4),0,1.1,0);add(park,new THREE.CylinderGeometry(.55,.45,.25,12),gold,0,2.25,0);park.position.set(0,0,140);root.add(park);sign(park,'LX CENTRAL PARK',0,4,17,16);
 const hud=document.createElement('div');hud.id='lxCivicHud';hud.innerHTML='<b>LX CITY DISTRICTS</b><span>UNIVERSITY • MARKET • FIRE & RESCUE</span><small>PUBLIC SERVICES AND COMMUNITY PLACES</small>';document.body.appendChild(hud);
 const style=document.createElement('style');style.textContent='#lxCivicHud{display:none;position:fixed;z-index:9;left:12px;bottom:76px;max-width:240px;padding:10px 12px;border:1px solid #63c9f088;border-radius:10px;background:#071827df;color:#fff;font:10px Arial;pointer-events:none}#lxCivicHud b,#lxCivicHud span,#lxCivicHud small{display:block;margin-top:4px}#lxCivicHud b{color:#8bdcff;letter-spacing:1px;font-size:9px}';document.head.appendChild(style);
 function show(){hud.style.display='block';toast('LX CITY • CIVIC DISTRICTS READY')}
 return {show,landmarks};
}
