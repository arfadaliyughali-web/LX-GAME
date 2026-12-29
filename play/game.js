import * as THREE from './three.module.js';
import {initLXBusSystem} from './buses.js';
import {initLXAirportSystem} from './airport.js';
import {initLXRailwaySystem} from './railway.js';
import {initLXPlacesSystem} from './places.js';

const scene=new THREE.Scene();scene.background=new THREE.Color(0x91b6c9);scene.fog=new THREE.Fog(0x91b6c9,900,5200);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,6000);
const isSmallDevice=matchMedia('(max-width: 700px)').matches||navigator.hardwareConcurrency<=4;const renderer=new THREE.WebGLRenderer({antialias:!isSmallDevice,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,isSmallDevice?0.9:1.5));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.28;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;document.body.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd8efff,0x506044,2));const sun=new THREE.DirectionalLight(0xffedcf,2.6);sun.position.set(-60,100,45);sun.castShadow=true;sun.shadow.mapSize.set(isSmallDevice?1024:2048,isSmallDevice?1024:2048);sun.shadow.camera.left=-700;sun.shadow.camera.right=700;sun.shadow.camera.top=700;sun.shadow.camera.bottom=-700;sun.shadow.camera.near=1;sun.shadow.camera.far=2200;sun.shadow.bias=-0.00025;scene.add(sun);
const mat=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:.82});
function lxSurfaceTexture(base,seedValue,grit=0.12){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,256,256);let q=seedValue>>>0;for(let i=0;i<5200;i++){q=(q*1664525+1013904223)>>>0;const px=q%256;q=(q*1664525+1013904223)>>>0;const py=q%256;const a=((q>>>8)%1000)/1000*grit;x.fillStyle='rgba(255,255,255,'+a.toFixed(3)+')';x.fillRect(px,py,1+(q%2),1+(q%2));}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;}
const grassTexture=lxSurfaceTexture('#526d45',771,.13);grassTexture.repeat.set(150,150);const asphaltTexture=lxSurfaceTexture('#252c32',441,.09);asphaltTexture.repeat.set(8,2);
const groundMaterial=new THREE.MeshStandardMaterial({color:0x8b9b78,map:grassTexture,roughness:1});const ground=new THREE.Mesh(new THREE.PlaneGeometry(2400,2400),groundMaterial);ground.rotation.x=-Math.PI/2;ground.position.y=-.3;ground.receiveShadow=!isSmallDevice;scene.add(ground);
function box(x,y,z,w,h,d,color,name){const material=name==='Road'?new THREE.MeshStandardMaterial({color:0x85898b,map:asphaltTexture,roughness:.96}):mat(color);const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y+h/2,z);m.castShadow=!isSmallDevice;m.receiveShadow=!isSmallDevice;m.name=name||'City building';scene.add(m);return m}
const roads=[-70,0,70];for(const v of roads){box(0,-.16,v,220,.18,13,0x252d35,'Road');box(v,-.15,0,13,.18,220,0x252d35,'Road');for(let p=-105;p<110;p+=12){box(p,-.055,v,5,.04,.18,0xe8dfb8,'Road marking');box(v,-.05,p,.18,.04,5,0xe8dfb8,'Road marking')}}
for(let x=-70;x<=70;x+=70)for(let z=-70;z<=70;z+=70){for(let i=-2;i<=2;i++){box(x+i*1.25,.01,z-6, .7,.06,1,0xffffff,'Crosswalk');box(x-6,.01,z+i*1.25,1,.06,.7,0xffffff,'Crosswalk')}}
const sites=[{x:0,z:0,w:28,h:52,d:26,c:0x183b61,n:'LXPHERE HEADQUARTERS'},{x:-70,z:0,w:35,h:17,d:28,c:0x9baebc,n:'LX MALL'},{x:0,z:-70,w:23,h:24,d:22,c:0x9b8064,n:'LX HOTEL'},{x:70,z:0,w:30,h:15,d:25,c:0xe0e6e8,n:'LX HOSPITAL'},{x:0,z:70,w:36,h:12,d:34,c:0x344b5b,n:'LX STADIUM'}];
for(const s of sites){const base=box(s.x,0,s.z,s.w,s.h,s.d,s.c,s.n);base.visible=false;const roof=box(s.x,s.h,s.z,s.w+.5,.7,s.d+.5,0x162638,s.n+' roof');roof.visible=false;box(s.x,s.h*.7,s.z-s.d/2-.2,s.w*.8,1.5,.35,0x087cc1,s.n+' sign');}
let seed=9182;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
for(let gx=-2;gx<=2;gx++)for(let gz=-2;gz<=2;gz++){const cx=gx*70,cz=gz*70;if(Math.abs(cx)<1&&Math.abs(cz)<1||cx===-70&&cz===0||cx===0&&cz===-70||cx===70&&cz===0||cx===0&&cz===70)continue;for(let i=0;i<5;i++){const x=cx+(rand()-.5)*38,z=cz+(rand()-.5)*38,w=7+rand()*8,d=7+rand()*8,h=8+rand()*24;box(x,0,z,w,h,d,[0x9cabb3,0xc2ad91,0x718b9c,0xb2b7b1][Math.floor(rand()*4)],'LX City building');for(let f=1;f<Math.floor(h/4);f++)for(let q=-1;q<=1;q++)box(x+q*w*.25,f*4,z-d/2-.06,1.1,1.3,.12,0x5aa3bd,'Window')}}
for(let i=0;i<45;i++){const x=(rand()-.5)*190,z=(rand()-.5)*190;if(Math.abs(x%70)<10||Math.abs(z%70)<10)continue;const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.32,3.6,8),mat(0x60432c));trunk.position.set(x,1.8,z);scene.add(trunk);for(let tier=0;tier<3;tier++){const crown=new THREE.Mesh(new THREE.ConeGeometry(2.15-tier*.28,2.5,9),mat([0x28633a,0x347744,0x245d35][tier]));crown.position.set(x,3.4+tier*1.05,z);crown.castShadow=true;scene.add(crown)}}

 // LX WORLD VISUAL MILESTONE 11 — enterable architecture, doors and interior rooms.
 const facadeMaterials={glass:0x5b91a8,frame:0x263746,trim:0xe0d5bd,door:0x273747,light:0xffd58a};
 const lxDoorBlocks=[];
 function lxChair(group,x,z,rotation=0,wood=0x77543b){
  const chair=new THREE.Group(),woodMat=mat(wood),metal=mat(0x303d46);
  const add=(geo,ma,px,py,pz)=>{const m=new THREE.Mesh(geo,ma);m.position.set(px,py,pz);chair.add(m);return m};
  add(new THREE.BoxGeometry(.9,.14,.82),woodMat,0,.53,0);
  add(new THREE.BoxGeometry(.9,.95,.13),woodMat,0,1.02,-.34);
  for(const sx of [-.34,.34])for(const sz of [-.27,.27])add(new THREE.BoxGeometry(.09,.52,.09),metal,sx,.26,sz);
  chair.position.set(x,0,z);chair.rotation.y=rotation;group.add(chair);return chair;
 }
 function lxInteriorRoom(block){
  const g=new THREE.Group(),w=Math.max(6,block.w-1.1),d=Math.max(6,block.d-1.1),h=4.5;
  const wall=mat(block.kind==='home'?0xe1d8ca:0x344a5d),floor=mat(block.kind==='home'?0x9a8068:0x77828a);
  const add=(geo,ma,x,y,z)=>{const m=new THREE.Mesh(geo,ma);m.position.set(x,y,z);g.add(m);return m};
  add(new THREE.BoxGeometry(w,.22,d),floor,0,.12,0);
  add(new THREE.BoxGeometry(w,h,.22),wall,0,h/2,-d/2);
  add(new THREE.BoxGeometry(.22,h,d),wall,-w/2,h/2,0);
  add(new THREE.BoxGeometry(.22,h,d),wall,w/2,h/2,0);
  add(new THREE.BoxGeometry(Math.max(1,(w-2.6)/2),h,.22),wall,-(w+2.6)/4,h/2,d/2);
  add(new THREE.BoxGeometry(Math.max(1,(w-2.6)/2),h,.22),wall,(w+2.6)/4,h/2,d/2);
  add(new THREE.BoxGeometry(w,.18,d),mat(0x1a2c3a),0,h,0);
  const tableW=Math.min(3.4,w*.42);
  add(new THREE.BoxGeometry(tableW,.16,1.5),mat(block.kind==='home'?0x805b3e:0x1d6d91),0,1.05,-.5);
  for(const sx of [-1,1]){add(new THREE.BoxGeometry(.12,.9,.12),mat(0x303d46),sx*tableW*.38,.5,-.95);lxChair(g,sx*2.35,1.0,Math.PI)}
  lxChair(g,0,-3,0);
  const light=new THREE.Mesh(new THREE.SphereGeometry(.18,10,8),new THREE.MeshBasicMaterial({color:0xffe4aa}));light.position.set(0,h-.3,0);g.add(light);
  g.position.set(block.x,0,block.z);g.visible=false;scene.add(g);return g;
 }
 function lxMakeDoor(block,group=null){
  const doorGroup=new THREE.Group(),leaf=new THREE.Group();
  const panel=new THREE.Mesh(new THREE.BoxGeometry(2.35,2.55,.16),new THREE.MeshStandardMaterial({color:block.kind==='home'?0x65452f:0x173d59,roughness:.5,metalness:.25}));
  panel.position.set(1.175,1.28,0);leaf.add(panel);
  const inset=new THREE.Mesh(new THREE.BoxGeometry(1.75,1.75,.035),new THREE.MeshStandardMaterial({color:0x4b8193,metalness:.35,roughness:.22}));
  inset.position.set(1.175,1.43,.1);leaf.add(inset);
  const handle=new THREE.Mesh(new THREE.SphereGeometry(.075,10,8),new THREE.MeshStandardMaterial({color:0xe5c77a,metalness:.8,roughness:.2}));
  handle.position.set(2.08,1.25,.15);leaf.add(handle);
  leaf.position.x=0;doorGroup.add(leaf);
  const frameMat=mat(0x273846);
  for(const sx of [-1,1]){const post=new THREE.Mesh(new THREE.BoxGeometry(.16,2.8,.2),frameMat);post.position.set(sx*1.28,1.4,0);doorGroup.add(post)}
  const lintel=new THREE.Mesh(new THREE.BoxGeometry(2.72,.18,.2),frameMat);lintel.position.set(0,2.75,0);doorGroup.add(lintel);
  doorGroup.position.set(block.x-1.175,0,block.z+block.d/2+.1);
  if(group)group.add(doorGroup);else scene.add(doorGroup);
  block.door=doorGroup;block.leaf=leaf;block.doorOpen=false;return doorGroup;
 }
 function lxBuildBlockInterior(block){
  block.interior=lxInteriorRoom(block);
  lxMakeDoor(block,block.exteriorGroup||null);
  if(!block.exteriorGroup)block.exteriorMeshes.push(block.door);
  lxDoorBlocks.push(block);
 }
 function detailedBuilding(x,z,w,d,h,style,id){
  const first=scene.children.length;
  const palette=style===0?[0xc9b69b,0x9c765c]:style===1?[0x9aabb6,0x526b7b]:style===2?[0xd6d1c5,0x857b70]:[0xb5a18c,0x6c5144];
  const wall=palette[0],trim=palette[1],front=z+d/2;
  box(x,0,z-d/2,w,h,.55,wall,'LX rear wall');
  box(x-w/2+.28,0,z,.55,h,d,wall,'LX side wall');
  box(x+w/2-.28,0,z,.55,h,d,wall,'LX side wall');
  box(x-w*.34,0,front,w*.32,h,.55,wall,'LX front wall');
  box(x+w*.34,0,front,w*.32,h,.55,wall,'LX front wall');
  box(x,h,z,w+.35,.38,d+.35,trim,'Roof parapet '+id);
  box(x,0,z,w-.5,.18,d-.5,0x777b7a,'Building ground floor');
  box(x,Math.min(h-1,3.0),front-.34,w*.22,.18,.16,trim,'Entrance canopy');
  const floors=Math.max(1,Math.floor(h/3.4)),cols=Math.max(2,Math.floor(w/2.8));
  for(let floor=0;floor<floors;floor++)for(let col=0;col<cols;col++){
   const wx=x-w*.38+col*(w*.76/Math.max(1,cols-1)),wy=1.35+floor*3.25;
   if(wy+1.1>h-.55)continue;
   box(wx,wy,front+.31,1.12,1.35,.12,facadeMaterials.frame,'Window frame');
   const pane=new THREE.Mesh(new THREE.PlaneGeometry(.88,1.08),new THREE.MeshStandardMaterial({color:facadeMaterials.glass,metalness:.48,roughness:.2,transparent:true,opacity:.88}));pane.position.set(wx,wy+.63,front+.39);scene.add(pane);
   box(wx,wy+.58,front+.42,.9,.07,.05,0xd5e2e8,'Window divider');
   if(floor>0&&style===1){box(wx,wy-.77,front+.56,1.3,.09,.58,trim,'Balcony floor');box(wx,wy-.3,front+.83,1.3,.07,.07,0x263746,'Balcony rail')}
  }
  box(x+w*.25,h+.42,z+d*.18,1.3,.8,1.1,0x65747b,'Rooftop HVAC');
  if(style===2){const roof=new THREE.Mesh(new THREE.ConeGeometry(Math.max(w,d)*.58,2.7,4),mat(0x55483e));roof.position.set(x,h+1.25,z);roof.rotation.y=Math.PI/4;scene.add(roof)}
  const block={x,z,w,d,h,kind:'district',id,exteriorGroup:null};
  block.exteriorMeshes=scene.children.slice(first);
  lxBuildBlockInterior(block);
 }
 const districtPlots=[
  [-38,-38,12,13,11,0],[-22,-43,10,12,8,2],[38,-38,13,12,17,1],[23,-43,10,12,9,3],
  [-38,38,13,12,15,1],[-22,43,10,11,8,0],[38,38,12,13,12,2],[22,43,10,12,9,3],
  [-108,-35,11,15,18,1],[108,34,12,14,20,0],[-35,108,14,11,10,2],[35,-108,13,12,15,3],
  [-105,35,11,14,9,2],[105,-35,12,14,13,3]
 ];
 districtPlots.forEach((p,i)=>detailedBuilding(p[0],p[1],p[2],p[3],p[4],p[5],i+1));
 sites.forEach((s,i)=>detailedBuilding(s.x,s.z,s.w,s.d,s.h,[1,0,2,1,3][i],s.n));
 // LX CITY SKYLINE PASS — glass towers, lit crown signs and palm-lined boulevards.
 function lxSkyTower(x,z,w,d,h,label){
  const glassMat=new THREE.MeshStandardMaterial({color:0x315a73,metalness:.58,roughness:.24});
  const darkMat=new THREE.MeshStandardMaterial({color:0x182c3d,metalness:.55,roughness:.3});
  const trimMat=new THREE.MeshStandardMaterial({color:0x9ab8c8,metalness:.72,roughness:.25});
  const g=new THREE.Group();
  const add=(geo,ma,px,py,pz)=>{const m=new THREE.Mesh(geo,ma);m.position.set(px,py,pz);m.castShadow=true;g.add(m);return m};
  add(new THREE.BoxGeometry(w,h,d),glassMat,0,h/2,0);
  for(let floor=1;floor<h/3;floor++){
   add(new THREE.BoxGeometry(w+.12,.12,d+.12),darkMat,0,floor*3,0);
   if(floor%2===0)add(new THREE.BoxGeometry(w+.18,.045,d+.18),trimMat,0,floor*3+.18,0);
  }
  for(const side of [-1,1]){
   for(let col=-1;col<=1;col++){
    add(new THREE.BoxGeometry(.12,h+.1,.16),trimMat,side*(w/2+.04),h/2,col*d*.29);
    add(new THREE.BoxGeometry(.16,h+.1,.12),trimMat,col*w*.29,h/2,side*(d/2+.04));
   }
  }
  add(new THREE.BoxGeometry(w*.82,.18,d*.82),darkMat,0,h+.08,0);
  add(new THREE.CylinderGeometry(.18,.32,4,8),trimMat,0,h+2,0);
  const cv=document.createElement('canvas');cv.width=512;cv.height=160;const ctx=cv.getContext('2d');
  ctx.fillStyle='#071c31';ctx.fillRect(0,0,512,160);ctx.fillStyle='#56bfff';ctx.font='900 78px Arial';ctx.textAlign='center';ctx.fillText('LX',256,94);
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  const logo=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w*.72,8),2.5),new THREE.MeshBasicMaterial({map:tex,transparent:true}));
  logo.position.set(0,h*.76,d/2+.08);g.add(logo);
  g.position.set(x,0,z);scene.add(g);
 }
 lxSkyTower(-91,20,14,15,47,'LX TOWER');
 lxSkyTower(91,-20,16,15,55,'LX BUSINESS');
 lxSkyTower(20,91,15,15,43,'LX CENTRAL');
 function lxPalm(x,z,scale=1){
  const g=new THREE.Group(),trunkMat=mat(0x806044),leafMat=mat(0x286b3d),leafLight=mat(0x3d874b);
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.2*scale,.38*scale,6.5*scale,9),trunkMat);trunk.position.y=3.25*scale;trunk.rotation.z=-.08;g.add(trunk);
  const crownY=6.35*scale;
  for(let i=0;i<9;i++){
   const a=i*Math.PI*2/9;
   const leaf=new THREE.Mesh(new THREE.ConeGeometry(.38*scale,4.1*scale,6),i%3===0?leafLight:leafMat);
   leaf.position.set(Math.sin(a)*1.35*scale,crownY-.55*scale,Math.cos(a)*1.35*scale);
   leaf.rotation.z=Math.PI/2+.62;leaf.rotation.y=-a;leaf.castShadow=true;g.add(leaf);
  }
  const planter=new THREE.Mesh(new THREE.CylinderGeometry(1.05*scale,1.2*scale,.28*scale,12),mat(0x9a9b91));planter.position.y=.05*scale;g.add(planter);
  g.position.set(x,0,z);scene.add(g);
 }
 [[-12,-70],[12,-70],[-12,70],[12,70],[-70,-12],[-70,12],[70,-12],[70,12],[-12,-12],[12,12],[-90,0],[90,0]].forEach((p,i)=>lxPalm(p[0],p[1],i<8?.9:1.05));

 // Street furniture: pavement strips, lamp posts, benches and bus stops.
 for(const roadLine of roads){
  box(0,-.035,roadLine-8.1,220,.12,2.4,0x9b9b91,'Concrete pavement');
  box(0,-.035,roadLine+8.1,220,.12,2.4,0x9b9b91,'Concrete pavement');
  box(roadLine-8.1,-.035,0,2.4,.12,220,0x9b9b91,'Concrete pavement');
  box(roadLine+8.1,-.035,0,2.4,.12,220,0x9b9b91,'Concrete pavement');
 }
 function streetLampBasic(x,z){
  box(x,0,z,.16,5.4,.16,0x303c43,'Street lamp pole');
  box(x,5.25,z,.85,.12,.18,0x303c43,'Street lamp arm');
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.2,8,8),new THREE.MeshBasicMaterial({color:0xffe2a3}));bulb.position.set(x+.35,5.18,z);scene.add(bulb);
 }
 for(let k=-2;k<=2;k++)for(const v of roads){streetLampBasic(k*42,v-10);streetLampBasic(v+10,k*42)}
 function streetBench(x,z,rot=0){
  const b=new THREE.Group();
  const seat=new THREE.Mesh(new THREE.BoxGeometry(2,.14,.55),mat(0x79583c));seat.position.y=.65;b.add(seat);
  const back=new THREE.Mesh(new THREE.BoxGeometry(2,.7,.13),mat(0x79583c));back.position.set(0,1,-.22);b.add(back);
  for(const sx of [-.78,.78]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.12,.65,.12),mat(0x303940));leg.position.set(sx,.32,0);b.add(leg)}
  b.position.set(x,0,z);b.rotation.y=rot;scene.add(b);
 }
 streetBench(-48,-12);streetBench(48,12,Math.PI);streetBench(-12,48,Math.PI/2);


 // LX WORLD VISUAL MILESTONE 12 — detailed residential districts and skyline.
 function makeLXHouse(x,z,w,d,h,wallColor,roofColor,variant=0){
  const g=new THREE.Group(),wall=mat(wallColor),roofMat=mat(roofColor),dark=mat(0x28343b);
  const part=(geo,ma,px,py,pz)=>{const m=new THREE.Mesh(geo,ma);m.position.set(px,py,pz);m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
  part(new THREE.BoxGeometry(w,h,d*.22),wall,0,h/2,-d*.39);
  part(new THREE.BoxGeometry(w*.2,h,d),wall,-w*.4,h/2,0);
  part(new THREE.BoxGeometry(w*.2,h,d),wall,w*.4,h/2,0);
  part(new THREE.BoxGeometry(w*.34,h,d*.22),wall,-w*.33,h/2,d*.39);
  part(new THREE.BoxGeometry(w*.34,h,d*.22),wall,w*.33,h/2,d*.39);
  const roof=part(new THREE.ConeGeometry(Math.max(w,d)*.76,h*.62,4),roofMat,0,h+.45,0);roof.rotation.y=Math.PI/4;
  part(new THREE.BoxGeometry(w*.38,.14,1.5),roofMat,0,2.05,-d*.5-.7);
  for(const side of [-1,1]){const wx=side*w*.29;part(new THREE.BoxGeometry(1.1,1.1,.1),dark,wx,h*.58,-d*.5-.08);part(new THREE.BoxGeometry(.86,.86,.04),mat(0x72a9ba),wx,h*.58,-d*.5-.14);part(new THREE.BoxGeometry(.08,1,.06),mat(0xe5e0d5),wx,h*.58,-d*.18);part(new THREE.BoxGeometry(1.15,.1,.16),mat(0xe5e0d5),wx,h*.58-.55,-d*.5-.17)}
  if(variant%3!==0){part(new THREE.BoxGeometry(w*.55,h*.68,d*.62),wall,w*.58,h*.34,d*.12);part(new THREE.BoxGeometry(w*.51,h*.48,.12),dark,w*.58,h*.26,-d*.205);part(new THREE.BoxGeometry(w*.66,.08,d*.9),mat(0x85877e),w*.58,.02,d*.72)}
  part(new THREE.BoxGeometry(w+3,.06,d+5),mat(0x527448),0,-.05,1.8);
  for(const side of [-1,1]){part(new THREE.BoxGeometry(.12,.72,d+4),mat(0xe0d7c3),side*(w/2+1.35),.35,1.8);for(let q=-1;q<=1;q++)part(new THREE.BoxGeometry(.12,.8,.12),mat(0xddd2bc),side*(w/2+1.35),.4,1.8+q*(d+4)/3);const shrub=part(new THREE.SphereGeometry(.65,8,6),mat(0x35613b),side*(w/2+2.1),.55,-d*.18);shrub.scale.set(1,.75,1)}
  g.position.set(x,0,z);scene.add(g);
  const block={x,z,w,d,h,kind:'home',exteriorGroup:g,exteriorMeshes:[g],id:'HOME'};
  const inside=lxInteriorRoom(block);block.interior=inside;
  const door=new THREE.Group(),leaf=new THREE.Group(),doorMat=mat(0x65452f);
  const panel=new THREE.Mesh(new THREE.BoxGeometry(2.1,2.25,.14),doorMat);panel.position.set(1.05,1.13,0);leaf.add(panel);
  const knob=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),mat(0xd8bd77));knob.position.set(1.85,1.12,.12);leaf.add(knob);door.add(leaf);
  door.position.set(x-1.05,0,z+d/2+.12);g.add(door);block.door=door;block.leaf=leaf;block.doorOpen=false;lxDoorBlocks.push(block);
  return g;
 }
 const homeColors=[[0xd9cbb2,0x754c3b],[0xc4d0d0,0x3f5264],[0xe2d7c5,0x8a493c],[0xc5b49a,0x4b555e],[0xd1d6d0,0x566b58]];
 const homePlots=[[-92,-92],[-76,-92],[-60,-92],[60,-92],[76,-92],[92,-92],[-92,92],[-76,92],[-60,92],[60,92],[76,92],[92,92],[-92,-58],[-92,-42],[92,-58],[92,-42],[-92,58],[-92,42],[92,58],[92,42]];
 homePlots.forEach((p,i)=>{const col=homeColors[i%homeColors.length];makeLXHouse(p[0],p[1],10+(i%3)*1.5,11+(i%2)*2,5.8+(i%3)*.6,col[0],col[1],i)});
 // Distant towers create a recognisable skyline when looking across the city.
 for(let i=0;i<14;i++){const side=i%4,along=-175+Math.floor(i/4)*48,x=side===0?-188:side===1?188:along,z=side===2?-188:side===3?188:along,w=12+(i%3)*3,d=12+(i%2)*4,h=28+(i%5)*12;box(x,0,z,w,h,d,[0x718b9a,0x8b9ca5,0x647d8b][i%3],'LX distant skyline tower');for(let fl=2;fl<h;fl+=3)for(let col=-1;col<=1;col++)box(x+col*w*.27,fl,z-d/2-.08,1.25,1.5,.08,0x78aabe,'Skyline illuminated window');box(x,h,z,w+.5,.45,d+.5,0x344b5b,'Skyline rooftop trim')}
 function makeLXPark(x,z){box(x,-.08,z,26,.12,24,0x648353,'LX neighbourhood park lawn');for(const [dx,dz] of [[-8,-7],[8,-7],[-8,7],[8,7]]){box(x+dx,0,z+dz,.35,2.8,.35,0x65452f,'Park tree trunk');const crown=new THREE.Mesh(new THREE.SphereGeometry(1.8,10,8),mat(0x347044));crown.position.set(x+dx,4,z+dz);scene.add(crown)}box(x,0,z,2,.04,22,0xc6bda8,'Park footpath');streetBench(x-3,z,Math.PI/2);streetBench(x+3,z,-Math.PI/2)}
 makeLXPark(-145,0);makeLXPark(145,0);
 function makeLXSign(x,z,label,color){box(x,3,z,.22,5,.22,0x303c43,'District sign support');box(x,5.2,z,8,1.8,.28,color,'District sign');const cv=document.createElement('canvas');cv.width=512;cv.height=128;const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.font='bold 42px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,256,64);const tex=new THREE.CanvasTexture(cv);const face=new THREE.Mesh(new THREE.PlaneGeometry(7.7,1.5),new THREE.MeshBasicMaterial({map:tex,transparent:true}));face.position.set(x,5.2,z-.17);scene.add(face)}
 makeLXSign(-70,-15,'LX MALL DISTRICT',0x126da1);makeLXSign(70,-15,'LX HEALTH DISTRICT',0x287b72);makeLXSign(0,85,'LX STADIUM',0x24547a);


 // LX WORLD VISUAL MILESTONE 13 — streets, junctions, signals and luxury estates.
 // Refined asphalt junctions and lane markings.
 for(const v of roads){
  for(let p=-104;p<=104;p+=18){
   box(p,-.045,v-3.5,7,.035,.13,0xe5e1d2,'LX lane divider');
   box(v-3.5,-.045,p,.13,.035,7,0xe5e1d2,'LX lane divider');
  }
  for(const side of [-1,1]){
   box(0,-.035,v+side*9.6,220,.12,.35,0xc7c2b6,'Kerb edge');
   box(v+side*9.6,-.035,0,.35,.12,220,0xc7c2b6,'Kerb edge');
  }
 }
 function lxTrafficSignal(x,z,rot=0){
  const g=new THREE.Group();
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.12,.16,5.4,8),mat(0x303b43));pole.position.y=2.7;g.add(pole);
  const arm=new THREE.Mesh(new THREE.BoxGeometry(1.4,.13,.13),mat(0x303b43));arm.position.set(.65,5.1,0);g.add(arm);
  const caseMesh=new THREE.Mesh(new THREE.BoxGeometry(.72,1.85,.48),mat(0x17232c));caseMesh.position.set(1.25,4.05,0);g.add(caseMesh);
  const lamps=[];
  [4.62,4.06,3.5].forEach((y,i)=>{const lamp=new THREE.Mesh(new THREE.SphereGeometry(.19,12,10),new THREE.MeshBasicMaterial({color:[0xff3030,0xffbd32,0x25d66f][i]}));lamp.position.set(1.25,y,.27);g.add(lamp);lamps.push(lamp)});
  g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);return lamps;
 }
 const lxSignals=[];
 for(const v of [-70,0,70])for(const s of [-1,1]){
  lxSignals.push(lxTrafficSignal(v+s*9.2,v-9.2,0));
  lxSignals.push(lxTrafficSignal(v-9.2,v+s*9.2,Math.PI/2));
 }
 let lxSignalTick=0;
 setInterval(()=>{lxSignalTick=(lxSignalTick+1)%12;lxSignals.forEach((ls,i)=>{const phase=(lxSignalTick+Math.floor(i/2)*3)%12;const active=phase<5?0:phase<7?1:2;ls.forEach((lamp,j)=>{lamp.material.color.setHex(j===active?[0xff3030,0xffbd32,0x25d66f][j]:0x26313a)})})},900);
 // Street trees, bins and bus shelters enrich the sidewalks.
 function lxStreetTree(x,z){
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.12,.23,2.7,8),mat(0x62442e));trunk.position.set(x,1.35,z);scene.add(trunk);for(let tier=0;tier<3;tier++){const crown=new THREE.Mesh(new THREE.ConeGeometry(1.35-tier*.16,1.65,8),mat([0x397448,0x2e6d3c,0x245b34][tier]));crown.position.set(x,2.8+tier*.72,z);crown.castShadow=true;scene.add(crown)}
 }
 function lxStreetBin(x,z){const b=box(x,0,z,.65,.95,.65,0x3e5960,'Public litter bin');box(x,.95,z,.72,.12,.72,0x26383e,'Bin lid')}
 for(let p=-90;p<=90;p+=30){lxStreetTree(p, -12);lxStreetTree(p,12);lxStreetBin(p+4,-10);lxStreetBin(p-4,10)}
 function lxBusStop(x,z,rot=0){
  const g=new THREE.Group();
  const roof=new THREE.Mesh(new THREE.BoxGeometry(4,.18,1.8),mat(0x263b49));roof.position.y=3;g.add(roof);
  for(const sx of [-1.8,1.8]){const post=new THREE.Mesh(new THREE.BoxGeometry(.12,3,.12),mat(0x8a969c));post.position.set(sx,1.5,0);g.add(post)}
  const bench=new THREE.Mesh(new THREE.BoxGeometry(2.5,.18,.55),mat(0x79583c));bench.position.set(0,.65,.35);g.add(bench);
  const panel=new THREE.Mesh(new THREE.BoxGeometry(1.2,1.5,.08),mat(0x1476a3));panel.position.set(0,1.8,-.78);g.add(panel);
  g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);
 }
 lxBusStop(-28,-80,0);lxBusStop(28,80,Math.PI);
 // Luxury LX estates with gated drives, lawns, balconies and pools.
 function lxLuxuryEstate(x,z,variant=0){
  const g=new THREE.Group(),stone=mat(variant%2?0xd4d1c8:0xe2d8c8),glass=mat(0x477d91),roof=mat(variant%2?0x303e4a:0x594c43);
  const part=(geo,m,px,py,pz)=>{const o=new THREE.Mesh(geo,m);o.position.set(px,py,pz);o.castShadow=true;o.receiveShadow=true;g.add(o);return o};
  part(new THREE.BoxGeometry(19,7,14),stone,0,3.5,0);part(new THREE.BoxGeometry(20,.45,15),roof,0,7.1,0);
  part(new THREE.BoxGeometry(9,5,7),stone,5,9.5,-1);part(new THREE.BoxGeometry(10,.35,8),roof,5,12.1,-1);
  for(let floor=0;floor<2;floor++)for(let col=0;col<4;col++)part(new THREE.BoxGeometry(2.2,2.1,.12),glass,-6+col*3.7,2.2+floor*3.1,-7.12);
  part(new THREE.BoxGeometry(2.2,3.2,.16),roof,0,1.6,-7.15);
  part(new THREE.BoxGeometry(7,.18,3),roof,0,7.1,-9);
  // Pool, landscaped garden, perimeter wall and vehicle gate.
  part(new THREE.BoxGeometry(8,.2,4),mat(0x2796b5),-8,.12,11);
  part(new THREE.BoxGeometry(30,.08,28),mat(0x527448),0,-.12,2);
  for(const side of [-1,1])part(new THREE.BoxGeometry(.25,1.5,29),stone,side*15,.75,2);
  part(new THREE.BoxGeometry(30,1.5,.25),stone,0,.75,16);
  part(new THREE.BoxGeometry(7,1.4,.25),roof,0,.7,16.15);
  for(const side of [-1,1]){const tree=new THREE.Mesh(new THREE.SphereGeometry(1.5,10,8),mat(0x356c40));tree.position.set(side*11,2.2,10);g.add(tree)}
  g.position.set(x,0,z);scene.add(g);
 }
 lxLuxuryEstate(-150,-145,0);lxLuxuryEstate(150,145,1);lxLuxuryEstate(-150,145,1);lxLuxuryEstate(150,-145,0);
 // Branded retail frontage creates a walkable commercial strip.
 function lxShopfront(x,z,label,accent){
  box(x,0,z,12,6,8,0xbfc8c8,'LX high street shop');
  box(x,3.1,z-4.12,10,1.05,.2,accent,'Shop fascia');
  box(x,1.5,z-4.18,7,2.8,.12,0x4e8192,'Shopfront glass');
  box(x,1.5,z-4.28,.12,2.9,.12,0xe4e7e4,'Shopfront mullion');
  const cv=document.createElement('canvas');cv.width=512;cv.height=128;const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.font='bold 48px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,256,64);
  const tx=new THREE.CanvasTexture(cv),sign=new THREE.Mesh(new THREE.PlaneGeometry(9.4,.82),new THREE.MeshBasicMaterial({map:tx}));sign.position.set(x,3.1,z-4.25);scene.add(sign);
 }
 lxShopfront(-105,-8,'LX FASHION',0x1d6b9a);lxShopfront(-105,8,'LX MARKET',0x327b64);
 lxShopfront(105,-8,'LX ELECTRONICS',0x345d91);lxShopfront(105,8,'LX CAFE',0x93633c);

// LX CHARACTER MILESTONE 14 — detailed low-poly human player with articulated limbs.
const player=new THREE.Group();
const lxAvatarRig=new THREE.Group();player.add(lxAvatarRig);
const lxSkin=new THREE.MeshStandardMaterial({color:0x98613f,roughness:.88});
const lxShirt=new THREE.MeshStandardMaterial({color:0x1769ff,roughness:.78});
const lxTrousers=new THREE.MeshStandardMaterial({color:0x202b3c,roughness:.9});
const lxShoes=new THREE.MeshStandardMaterial({color:0x171b20,roughness:.82});
const lxHair=new THREE.MeshStandardMaterial({color:0x171513,roughness:1});
function lxAvatarPart(geometry,material,x,y,z,parent=lxAvatarRig){const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
const lxTorso=lxAvatarPart(new THREE.CapsuleGeometry(.34,.64,5,10),lxShirt,0,1.34,0);
lxAvatarPart(new THREE.SphereGeometry(.255,16,12),lxSkin,0,2.04,0);
lxAvatarPart(new THREE.SphereGeometry(.265,16,10,0,Math.PI*2,0,Math.PI*.58),lxHair,0,2.13,-.015);
lxAvatarPart(new THREE.BoxGeometry(.09,.12,.08),lxSkin,0,1.91,.245);
lxAvatarPart(new THREE.BoxGeometry(.12,.18,.12),lxSkin,-.29,1.35,0);
lxAvatarPart(new THREE.BoxGeometry(.12,.18,.12),lxSkin,.29,1.35,0);
const lxArms=[],lxLegs=[];
for(const side of [-1,1]){
 const arm=new THREE.Group();arm.position.set(side*.39,1.67,0);lxAvatarRig.add(arm);
 lxAvatarPart(new THREE.CapsuleGeometry(.105,.48,4,8),lxShirt,0,-.25,0,arm);
 lxAvatarPart(new THREE.SphereGeometry(.105,10,8),lxSkin,0,-.57,.015,arm);
 lxArms.push(arm);
 const leg=new THREE.Group();leg.position.set(side*.18,.91,0);lxAvatarRig.add(leg);
 lxAvatarPart(new THREE.CapsuleGeometry(.145,.55,4,8),lxTrousers,0,-.28,0,leg);
 lxAvatarPart(new THREE.BoxGeometry(.2,.13,.36),lxShoes,0,-.62,.085,leg);
 lxLegs.push(leg);
}
lxAvatarPart(new THREE.BoxGeometry(.07,.09,.1),lxSkin,-.265,2.04,0);
lxAvatarPart(new THREE.BoxGeometry(.07,.09,.1),lxSkin,.265,2.04,0);
player.position.set(-19,0,-19);scene.add(player);
let lxWalkClock=0;
let yaw=0,pitch=.22,moveX=0,moveY=0,walking=true,car=null,velocity=0;
const lxCameraTarget=new THREE.Vector3(),lxCameraDesired=new THREE.Vector3(),lxCameraRay=new THREE.Raycaster(),lxCameraOffset=new THREE.Vector3();let lxCameraReady=false;function updateCamera(dt=1/60){lxCameraTarget.copy(player.position).add(new THREE.Vector3(0,car?2.4:2.05,0));const distance=car?13.5:8.8;const dir=new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));lxCameraDesired.copy(lxCameraTarget).addScaledVector(dir,-distance);lxCameraDesired.y+=(car?3.0:1.7);lxCameraRay.set(lxCameraTarget, new THREE.Vector3().subVectors(lxCameraDesired,lxCameraTarget).normalize());lxCameraRay.far=distance;const hits=lxCameraRay.intersectObjects(scene.children,true).filter(h=>h.object!==player&&!player.children.includes(h.object)&&h.object.visible);if(hits.length)lxCameraDesired.copy(lxCameraTarget).addScaledVector(lxCameraRay.ray.direction,Math.max(3,hits[0].distance-0.8));if(!lxCameraReady){camera.position.copy(lxCameraDesired);lxCameraReady=true}else camera.position.lerp(lxCameraDesired,1-Math.exp(-8.5*Math.min(dt,.08)));camera.lookAt(lxCameraTarget)}
function buildVehicle(x,z,color,model){
 const g=new THREE.Group(),paint=new THREE.MeshStandardMaterial({color,roughness:.34,metalness:.48}),glass=new THREE.MeshPhysicalMaterial({color:0x183044,roughness:.16,metalness:.25,transparent:true,opacity:.9}),rubber=mat(0x101318),rim=new THREE.MeshStandardMaterial({color:0xb9c6cf,metalness:.86,roughness:.2}),chrome=new THREE.MeshStandardMaterial({color:0x8797a1,metalness:.88,roughness:.2}),black=mat(0x101820);
 const wheels=[];
 function part(geo,ma,px,py,pz,sx=1,sy=1,sz=1){const m=new THREE.Mesh(geo,ma);m.position.set(px,py,pz);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;g.add(m);return m}
 part(new THREE.BoxGeometry(2.04,.68,4.35),paint,0,.72,0);
 part(new THREE.BoxGeometry(1.94,.22,1.18),paint,0,1.13,1.48);
 part(new THREE.BoxGeometry(1.9,.2,.82),paint,0,1.1,-1.72);
 part(new THREE.BoxGeometry(1.67,.72,2.02),paint,0,1.34,-.16);
 part(new THREE.BoxGeometry(1.54,.1,1.78),paint,0,1.72,-.16);
 part(new THREE.PlaneGeometry(1.48,.66),glass,0,1.39,.88).rotation.x=-.52;
 part(new THREE.PlaneGeometry(1.42,.62),glass,0,1.39,-1.18).rotation.x=.5;
 for(const side of [-1,1]){
  part(new THREE.PlaneGeometry(1.55,.57),glass,side*.842,1.39,-.16).rotation.y=side*Math.PI/2;
  part(new THREE.BoxGeometry(.045,.64,.055),chrome,side*.85,1.38,-.16);
  part(new THREE.BoxGeometry(.09,.14,.35),paint,side*1.02,1.28,.75);
  part(new THREE.BoxGeometry(.12,.1,.28),chrome,side*1.07,1.2,.75);
  part(new THREE.BoxGeometry(.08,.045,1.2),chrome,side*1.03,.96,-.18);
  part(new THREE.BoxGeometry(.1,.12,.36),black,side*1.02,.48,0);
  for(const end of [-1,1]){
   const pivot=new THREE.Group();pivot.position.set(side*1.04,.47,end*1.43);g.add(pivot);
   const tire=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.28,24),rubber);tire.rotation.z=Math.PI/2;pivot.add(tire);
   const hub=new THREE.Mesh(new THREE.CylinderGeometry(.255,.255,.295,20),rim);hub.rotation.z=Math.PI/2;pivot.add(hub);
   const cap=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.31,16),chrome);cap.rotation.z=Math.PI/2;pivot.add(cap);
   if(end===1)pivot.userData.frontWheel=true;
   wheels.push({pivot,side,end});
  }
 }
 part(new THREE.BoxGeometry(1.75,.16,.16),chrome,0,.52,2.2);
 part(new THREE.BoxGeometry(1.75,.16,.16),chrome,0,.52,-2.2);
 part(new THREE.BoxGeometry(.72,.24,.055),black,0,.83,2.2);
 for(const side of [-1,1]){
  part(new THREE.BoxGeometry(.48,.2,.07),new THREE.MeshStandardMaterial({color:0xfff0c6,emissive:0x554b2a}),side*.69,.91,2.19);
  part(new THREE.BoxGeometry(.42,.18,.07),new THREE.MeshStandardMaterial({color:0xd62c27,emissive:0x320606}),side*.69,.91,-2.19);
  part(new THREE.BoxGeometry(.1,.14,.1),chrome,side*1.04,1.08,.46);
 }
 // Premium exterior detailing: grille, glass lamps, plate, handles and roof trim.
 const grilleMat=new THREE.MeshStandardMaterial({color:0x18232b,metalness:.72,roughness:.28});
 const lampWhite=new THREE.MeshStandardMaterial({color:0xfff3d2,emissive:0xffd98a,emissiveIntensity:.55,roughness:.22});
 const tailRed=new THREE.MeshStandardMaterial({color:0xff3029,emissive:0x8d0804,emissiveIntensity:.65,roughness:.25});
 const plateMat=new THREE.MeshStandardMaterial({color:0xf2eee1,roughness:.65});
 part(new THREE.BoxGeometry(.92,.2,.045),grilleMat,0,.82,2.205);
 for(let k=-2;k<=2;k++)part(new THREE.BoxGeometry(.045,.16,.055),chrome,k*.17,.82,2.235);
 part(new THREE.BoxGeometry(.66,.075,.055),chrome,0,.68,2.22);
 for(const side of [-1,1]){
  part(new THREE.BoxGeometry(.48,.2,.075),lampWhite,side*.69,.96,2.205);
  part(new THREE.BoxGeometry(.48,.19,.075),tailRed,side*.69,.96,-2.205);
  part(new THREE.BoxGeometry(.36,.12,.035),plateMat,side*.69,.69,-2.24);
  part(new THREE.BoxGeometry(.36,.12,.035),plateMat,side*.69,.69,2.24);
  part(new THREE.BoxGeometry(.16,.09,.12),chrome,side*1.06,1.55,.25);
  part(new THREE.BoxGeometry(.11,.06,.1),black,side*1.06,1.5,.25);
  // Door handles and lower sill accent.
  part(new THREE.BoxGeometry(.22,.055,.035),chrome,side*1.02,1.13,-.52);
  part(new THREE.BoxGeometry(.055,.07,2.1),chrome,side*1.025,.62,-.12);
 }
 // Front and rear registration plates.
 part(new THREE.BoxGeometry(.72,.22,.045),plateMat,0,.63,2.24);
 part(new THREE.BoxGeometry(.72,.22,.045),plateMat,0,.63,-2.24);
 // Subtle roof rails make the SUV and executive models read more distinctly.
 if(/SUV|EXECUTIVE/.test(model)){
  for(const side of [-1,1]){
   part(new THREE.BoxGeometry(.07,.09,1.55),chrome,side*.62,1.82,-.18);
   part(new THREE.BoxGeometry(.07,.07,1.55),black,side*.62,1.88,-.18);
  }
 }
 g.position.set(x,0,z);g.name=model;scene.add(g);return{g,wheels,speed:0,steer:0,model}
}function buildMotorcycle(x,z,color,model){
 const g=new THREE.Group(),paint=new THREE.MeshStandardMaterial({color,metalness:.48,roughness:.32}),rubber=mat(0x101318),metal=new THREE.MeshStandardMaterial({color:0xaab8c1,metalness:.86,roughness:.22}),glass=mat(0x172d3d);
 const wheels=[];
 for(const end of [-1,1]){
  const pivot=new THREE.Group();pivot.position.set(0,.48,end*.92);g.add(pivot);
  const tire=new THREE.Mesh(new THREE.TorusGeometry(.43,.13,10,20),rubber);pivot.add(tire);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.12,16),metal);hub.rotation.x=Math.PI/2;pivot.add(hub);
  wheels.push({pivot,end});
 }
 const frame=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,1.35,8),metal);frame.rotation.x=Math.PI/2;frame.position.set(0,.75,0);g.add(frame);
 const tank=new THREE.Mesh(new THREE.SphereGeometry(.36,12,10),paint);tank.scale.set(.8,.7,1.15);tank.position.set(0,1.03,-.12);g.add(tank);
 const seat=new THREE.Mesh(new THREE.BoxGeometry(.48,.16,.68),mat(0x171d24));seat.position.set(0,1.16,-.62);g.add(seat);
 const engine=new THREE.Mesh(new THREE.BoxGeometry(.52,.5,.48),metal);engine.position.set(0,.69,-.15);g.add(engine);
 const fork=new THREE.Mesh(new THREE.CylinderGeometry(.055,.07,.86,8),metal);fork.position.set(0,.86,.78);fork.rotation.x=-.22;g.add(fork);
 const bar=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.9,8),metal);bar.rotation.z=Math.PI/2;bar.position.set(0,1.32,.55);g.add(bar);
 const lamp=new THREE.Mesh(new THREE.SphereGeometry(.19,12,10),new THREE.MeshStandardMaterial({color:0xffedbd,emissive:0x66502a}));lamp.scale.set(1,.8,.45);lamp.position.set(0,1.12,1.02);g.add(lamp);
 const tail=new THREE.Mesh(new THREE.BoxGeometry(.2,.12,.1),mat(0xe43b35));tail.position.set(0,1.12,-1.02);g.add(tail);
 g.position.set(x,0,z);g.name=model;scene.add(g);return{g,wheels,speed:0,steer:0,model,fuel:100,isMotorcycle:true};
}
const vehicles=[buildVehicle(-14,-19,0xd83b35,'LX SEDAN'),buildVehicle(-20,-24,0x1d76b8,'LX SPORT'),buildVehicle(-25,-19,0xe2e6eb,'LX SUV'),buildVehicle(-30,-24,0x202833,'LX EXECUTIVE'),buildMotorcycle(-35,-18,0x1679d0,'LX STREET BIKE')];let vehicle=vehicles[0];
vehicles.forEach(v=>{if(v.fuel===undefined)v.fuel=100});
const stick=document.querySelector('#stick'),nub=document.querySelector('#nub');let stickId=null;stick.addEventListener('pointerdown',e=>{stickId=e.pointerId;stick.setPointerCapture(stickId);setStick(e)});stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)setStick(e)});function setStick(e){const r=stick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.min(38,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);nub.style.transform='translate('+Math.cos(a)*len+'px,'+Math.sin(a)*len+'px)';moveX=Math.cos(a)*len/38;moveY=-Math.sin(a)*len/38}function resetStick(){stickId=null;moveX=moveY=0;nub.style.transform=''}stick.addEventListener('pointerup',resetStick);stick.addEventListener('pointercancel',resetStick);
let lookId=null,lastX=0,lastY=0;renderer.domElement.addEventListener('pointerdown',e=>{if(e.clientY<innerHeight-155){lookId=e.pointerId;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(lookId)}});renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerId!==lookId)return;yaw-=(e.clientX-lastX)*.006;pitch=THREE.MathUtils.clamp(pitch+(e.clientY-lastY)*.004,-.25,.8);lastX=e.clientX;lastY=e.clientY});renderer.domElement.addEventListener('pointerup',()=>lookId=null);
const keys={};addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
const notice=document.querySelector('#notice');function say(t){notice.textContent=t}
function action(){
 if(activeInterior){if(interactInterior())return;exitInterior();return}
 if(lxActiveBlock){lxExitBlock();return}
 if(walking&&Math.hypot(player.position.x-70,player.position.z-0)<18){
  toast('LX HOSPITAL • Emergency care desk • ACTION service available');
  if(lxAmbulanceCalled){toast('AMBULANCE ALREADY ON THE WAY');return}
  lxAmbulanceCalled=true;toast('LX AMBULANCE DISPATCHED • STAY IN A SAFE PLACE');return;
 }
 if(walking&&Math.hypot(player.position.x+70,player.position.z-70)<17){
  if(lxWantedLevel>0){setWanted(0,'POLICE DESK • CASE CLOSED');toast('LX POLICE • RESPONSE STATUS CLEARED')}
  else toast('LX POLICE STATION • COMMUNITY DESK OPEN');
  return;
 }
 if(walking&&Math.hypot(player.position.x-40,player.position.z-14)<11){
  const target=vehicle||vehicles[0];target.fuel=100;toast('LX FUEL • '+target.model+' REFUELLED TO 100%');lxUpdateFuelHud();return;
 }
 if(walking){
  let nearestBlock=null,doorDistance=5;
  for(const b of lxDoorBlocks){const d=Math.hypot(player.position.x-b.x,player.position.z-(b.z+b.d/2+1));if(d<doorDistance){doorDistance=d;nearestBlock=b}}
  if(nearestBlock){lxUseDoor(nearestBlock);return}
  let nearestVehicle=null,vehicleDist=7;
  for(const v of vehicles){const d=Math.hypot(player.position.x-v.g.position.x,player.position.z-v.g.position.z);if(d<vehicleDist){vehicleDist=d;nearestVehicle=v}}
  if(nearestVehicle){walking=false;car=nearestVehicle;vehicle=car;lxUpdateFuelHud();say('Driving '+car.model+' • ACTION to exit');return}
  say('Approach a marked building entrance or vehicle');
 }else{
  const exited=car;if(exited){player.position.x=exited.g.position.x+Math.cos(exited.g.rotation.y)*3;player.position.z=exited.g.position.z-Math.sin(exited.g.rotation.y)*3}
  walking=true;car=null;say('On foot • Explore LX City')
 }
}
document.querySelector('#interact').addEventListener('pointerdown',e=>{e.preventDefault();action()});document.querySelector('#jump').addEventListener('pointerdown',e=>{e.preventDefault();if(walking){player.position.y+=.65;setTimeout(()=>player.position.y=0,240)}});

 // LX CITY LIFE UPDATE — moving traffic and walking residents, kept lightweight for phones.
 let lxTrafficClock=0;
 function lxUpdateCityLife(dt){
  // Traffic and pedestrian simulation is owned by worldSystems() below.
  // Keep this hook intentionally empty to prevent vehicles moving twice per frame.
}
let last=performance.now(),lastDraw=0;function animate(now){requestAnimationFrame(animate);if(document.hidden||document.querySelector('#creator').style.display!=='none')return;const frameGap=isSmallDevice?33:20;if(now-lastDraw<frameGap)return;lastDraw=now;const dt=Math.min((now-last)/1000,.05);last=now;lxUpdateCityLife(dt);interiors.forEach(item=>{if(!item.staff||!item.g.visible)return;item.staff.forEach(staff=>lxUpdateStaff(staff,item,dt))});const forward=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)+moveY,right=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+moveX;if(walking){const speed=keys.shift?13:8;const f=new THREE.Vector3(Math.sin(yaw),0,-Math.cos(yaw)),r=new THREE.Vector3(Math.cos(yaw),0,Math.sin(yaw));const delta=f.multiplyScalar(forward).add(r.multiplyScalar(right));if(delta.length()>1)delta.normalize();const next=player.position.clone().addScaledVector(delta,speed*dt);if(lxActiveBlock){next.x=THREE.MathUtils.clamp(next.x,lxActiveBlock.x-lxActiveBlock.w/2+1,lxActiveBlock.x+lxActiveBlock.w/2-1);next.z=THREE.MathUtils.clamp(next.z,lxActiveBlock.z-lxActiveBlock.d/2+1,lxActiveBlock.z+lxActiveBlock.d/2-1);player.position.copy(next)}else if(activeInterior){const site=activeInterior.data.site;next.x=THREE.MathUtils.clamp(next.x,site.x-7.7,site.x+7.7);next.z=THREE.MathUtils.clamp(next.z,site.z-6.7,site.z+6.7);player.position.copy(next)}else if(!lxBlockedByBuilding(next.x,next.z))player.position.copy(next);if(delta.lengthSq()>.01)player.rotation.y=Math.atan2(delta.x,delta.z)}else{const throttle=forward,braking=keys[' ']||keys.b;if(car.fuel<=0)car.speed*=Math.max(0,1-5*dt);else if(Math.abs(car.speed)>1)car.fuel=Math.max(0,car.fuel-dt*.22);car.speed+=(car.fuel<=0?0:throttle*23-car.speed)*(throttle===0?1.25:2.1)*dt;if(braking)car.speed*=Math.max(0,1-4.5*dt);car.speed=THREE.MathUtils.clamp(car.speed,-8,27);car.steer=THREE.MathUtils.damp(car.steer,right,.1,dt);car.g.rotation.y-=car.steer*1.25*dt*Math.min(1,Math.abs(car.speed)/5)*(car.speed<0?-1:1);car.g.position.x+=Math.sin(car.g.rotation.y)*car.speed*dt;car.g.position.z+=Math.cos(car.g.rotation.y)*car.speed*dt;car.g.position.x=THREE.MathUtils.clamp(car.g.position.x,-108,108);car.g.position.z=THREE.MathUtils.clamp(car.g.position.z,-108,108);for(const w of car.wheels){w.pivot.rotation.x-=car.speed*dt*2.4;if(w.end===1)w.pivot.rotation.y=car.steer*.35}player.position.copy(car.g.position);player.rotation.y=car.g.rotation.y;vehicle=car;lxUpdateFuelHud()}if(walking){const moving=Math.abs(forward)+Math.abs(right)>.08;if(moving){lxWalkClock+=dt*(keys.shift?13:9);const swing=Math.sin(lxWalkClock)*.62;lxArms.forEach((a,i)=>a.rotation.x=(i===0?1:-1)*swing);lxLegs.forEach((l,i)=>l.rotation.x=(i===0?-1:1)*swing)}else{lxArms.forEach(a=>a.rotation.x=THREE.MathUtils.damp(a.rotation.x,0,8,dt));lxLegs.forEach(l=>l.rotation.x=THREE.MathUtils.damp(l.rotation.x,0,8,dt))}}else{lxArms.forEach(a=>a.rotation.x=0);lxLegs.forEach(l=>l.rotation.x=0)}player.position.x=THREE.MathUtils.clamp(player.position.x,-1100,1100);player.position.z=THREE.MathUtils.clamp(player.position.z,-1100,1100);lxBusSystem.update(dt);lxAirportSystem.update(dt);lxRailwaySystem.update(dt);updateCamera(dt);renderer.render(scene,camera)}updateCamera();document.querySelector('#loading').remove();requestAnimationFrame(animate);addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});

const titleScreen=document.querySelector('#lxTitleScreen');document.querySelector('#startLXGame').addEventListener('click',()=>{titleScreen.style.display='none';creator.style.display='block';preview()});
const creator=document.querySelector('#creator'),avatarScene=new THREE.Scene();avatarScene.background=new THREE.Color(0x172d43);avatarScene.add(new THREE.HemisphereLight(0xdceeff,0x39465a,2.2));const key=new THREE.DirectionalLight(0xffe0c0,2.8);key.position.set(-3,7,5);avatarScene.add(key);const fill=new THREE.DirectionalLight(0x55baff,1.5);fill.position.set(4,3,-4);avatarScene.add(fill);
const avatarCamera=new THREE.PerspectiveCamera(34,1,.1,30);avatarCamera.position.set(0,2.35,7.2);avatarCamera.lookAt(0,1.25,0);const previewRenderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'low-power'});previewRenderer.setPixelRatio(Math.min(devicePixelRatio,isSmallDevice?0.85:1));document.querySelector('.avatar-stage').appendChild(previewRenderer.domElement);const avatar=new THREE.Group();avatarScene.add(avatar);
let skinColor='#9b6244',shirtColor='#1769ff',bodyType='male',hairType='fade';
function ap(g,c,x,y,z,sx=1,sy=1,sz=1){const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:c,roughness:.75}));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;avatar.add(m)}
function buildAvatar(){while(avatar.children.length)avatar.remove(avatar.children[0]);const skin=skinColor,shirt=shirtColor;
for(const s of [-1,1]){ap(new THREE.CapsuleGeometry(.105,.62,5,9),0x263342,s*.19,.48,0);ap(new THREE.BoxGeometry(.25,.13,.42),0x101923,s*.19,.12,.08);ap(new THREE.CapsuleGeometry(.13,.53,5,9),shirt,s*.19,1.08,0);ap(new THREE.SphereGeometry(.15,12,10),skin,s*.39,1.68,0,1,1.15,1);ap(new THREE.SphereGeometry(.105,12,10),skin,s*.48,1.02,.015)}
ap(new THREE.CapsuleGeometry(bodyType==='female'?.32:.34,.58,7,12),shirt,0,1.62,0,bodyType==='female'?1.12:1.05,1.05,.72);if(bodyType==='female')ap(new THREE.SphereGeometry(.29,16,12),shirt,0,1.12,0,1.05,.72,.78);ap(new THREE.CylinderGeometry(.12,.13,.18,12),skin,0,2.04,0);ap(new THREE.SphereGeometry(.255,24,20),skin,0,2.31,0,.9,1.18,.92);
for(const s of [-1,1]){ap(new THREE.SphereGeometry(.055,10,8),skin,s*.245,2.3,0);ap(new THREE.SphereGeometry(.027,10,8),0x211914,s*.092,2.34,.22);ap(new THREE.SphereGeometry(.018,8,8),0xffffff,s*.084,2.35,.237);ap(new THREE.BoxGeometry(.07,.018,.025),0x281c18,s*.09,2.405,.215)}
ap(new THREE.ConeGeometry(.045,.12,8),skin,0,2.27,.245);ap(new THREE.BoxGeometry(.095,.018,.018),0x4d2520,0,2.19,.225);ap(new THREE.SphereGeometry(.26,20,12),0x17191e,0,2.49,-.005,1,.48,1);
if(hairType==='curly'){for(let i=0;i<10;i++){const a=i/10*Math.PI*2;ap(new THREE.SphereGeometry(.09,10,8),0x17191e,Math.cos(a)*.19,2.52,Math.sin(a)*.16)}}else if(hairType==='short')ap(new THREE.SphereGeometry(.24,16,10),0x17191e,0,2.51,0,1,.25,1);else ap(new THREE.BoxGeometry(.48,.07,.4),0x17191e,0,2.48,-.06);
ap(new THREE.TorusGeometry(.12,.025,8,16),0xd4e6f4,0,1.99,.02,1,1,.65);ap(new THREE.BoxGeometry(.055,.22,.025),0xd5e6f2,0,1.65,.25)}
buildAvatar();
function choose(sel,fn){document.querySelectorAll(sel).forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll(sel).forEach(x=>x.classList.remove('selected'));b.classList.add('selected');fn(b.dataset.color||b.dataset.body||b.dataset.hair)}))}
choose('#skinSwatches .swatch',v=>{skinColor=v;buildAvatar()});choose('#outfitSwatches .swatch',v=>{shirtColor=v;buildAvatar()});choose('.choice[data-body]',v=>{bodyType=v;buildAvatar()});choose('.choice[data-hair]',v=>{hairType=v;buildAvatar()});
document.querySelector('#enterCity').addEventListener('click',()=>{const name=(document.querySelector('#playerName').value||'LX Pioneer').trim().slice(0,18);try{localStorage.setItem('lxgame.character',JSON.stringify({name,skinColor,shirtColor,bodyType,hairType}))}catch(e){}player.remove(body);player.remove(head);worldAvatar=avatar.clone(true);worldAvatar.scale.setScalar(.88);player.add(worldAvatar);addCharacterRig(worldAvatar);document.querySelector('.brand b').textContent='LX GAME • '+name.toUpperCase();creator.style.display='none';document.querySelector('#controls').style.display='flex';say('Welcome, '+name+' • Your LX story begins')});
let previewLast=0;function preview(now=0){if(creator.style.display==='none'||document.hidden)return;requestAnimationFrame(preview);if(now-previewLast<50)return;previewLast=now;avatar.rotation.y=Math.sin(now*.00045)*.18;const r=document.querySelector('.avatar-stage').getBoundingClientRect();previewRenderer.setSize(Math.max(1,Math.floor(r.width)),Math.max(1,Math.floor(r.height)),false);avatarCamera.aspect=r.width/Math.max(1,r.height);avatarCamera.updateProjectionMatrix();previewRenderer.render(avatarScene,avatarCamera)}preview();

// LX GAME WORLD SYSTEMS — mission loop, traffic, pedestrians, map, day/night and local saves.
const extras=document.querySelector('#gameExtras'),pauseScreen=document.querySelector('#pauseScreen');
const missionTitle=document.querySelector('#missionTitle'),missionText=document.querySelector('#missionText'),missionBar=document.querySelector('#missionBar');
const mini=document.querySelector('#minimap'),mctx=mini.getContext('2d');
let paused=false,night=false,mapVisible=false,missionStep=0,coins=0,worldClock=0;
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
const lxBusSystem=initLXBusSystem({THREE,scene,mat,people,rand,isSmallDevice,toast});
const lxAirportSystem=initLXAirportSystem({THREE,scene,mat,isSmallDevice,toast});
const lxRailwaySystem=initLXRailwaySystem({THREE,scene,mat,isSmallDevice,toast});
const lxPlacesSystem=initLXPlacesSystem({THREE,scene,isSmallDevice,toast});
document.querySelector('#enterCity').addEventListener('click',()=>{lxBusSystem.show();lxAirportSystem.show();lxRailwaySystem.show();lxPlacesSystem.show()});
const markers=[];
for(const m of missionList){const ring=new THREE.Mesh(new THREE.TorusGeometry(4,.22,8,36),new THREE.MeshBasicMaterial({color:0x43c7ff}));ring.rotation.x=Math.PI/2;ring.position.set(m.x,.35,m.z);scene.add(ring);const beam=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,5,8),new THREE.MeshBasicMaterial({color:0x43c7ff,transparent:true,opacity:.3}));beam.position.set(m.x,2.8,m.z);scene.add(beam);markers.push({ring,beam})}
function drawMap(){mctx.clearRect(0,0,180,180);mctx.fillStyle='#142638';mctx.fillRect(0,0,180,180);mctx.strokeStyle='#788b9b';mctx.lineWidth=5;for(const v of [22,90,158]){mctx.beginPath();mctx.moveTo(v,0);mctx.lineTo(v,180);mctx.stroke();mctx.beginPath();mctx.moveTo(0,v);mctx.lineTo(180,v);mctx.stroke()}mctx.fillStyle='#48bfff';for(const s of sites){mctx.fillRect(90+s.x*.68-3,90+s.z*.68-3,6,6)}mctx.fillStyle='#fff';mctx.beginPath();mctx.arc(90+player.position.x*.68,90+player.position.z*.68,4,0,Math.PI*2);mctx.fill();mctx.strokeStyle='#fff';mctx.beginPath();mctx.moveTo(90+player.position.x*.68,90+player.position.z*.68);mctx.lineTo(90+player.position.x*.68+Math.sin(yaw)*10,90+player.position.z*.68-Math.cos(yaw)*10);mctx.stroke()}
const lxMapPlaces=[
{name:'LXPHERE HEADQUARTERS',type:'Company HQ',x:0,z:0},{name:'LX MALL',type:'Shopping district',x:-70,z:0},{name:'LX HOTEL',type:'Hospitality',x:0,z:-70},{name:'LX HOSPITAL',type:'Healthcare',x:70,z:0},{name:'LX STADIUM',type:'Sports district',x:0,z:70},{name:'LX POLICE STATION',type:'Public safety',x:-70,z:70},
{name:'GHALI INTERNATIONAL AIRPORT',type:'Airport',x:145,z:145},{name:'LX CENTRAL RAILWAY STATION',type:'Rail transport',x:-145,z:145},{name:'AIRPORT CARGO TERMINAL',type:'Cargo airport',x:205,z:145},{name:'AIRPORT PARKING & DROP-OFF',type:'Airport parking',x:145,z:275},{name:'AIR TRAFFIC CONTROL TOWER',type:'Airport control tower',x:173,z:36},{name:'LX CITY BUS INTERCHANGE',type:'Public transport',x:0,z:18},{name:'LX UNIVERSITY',type:'Education',x:-140,z:-140},{name:'LX SECONDARY SCHOOL',type:'Education',x:140,z:-140},{name:'LX FIRE & RESCUE',type:'Emergency services',x:140,z:70},{name:'LX CENTRAL MARKET',type:'Market',x:-140,z:-70},{name:'LX INDUSTRIAL ESTATE',type:'Industry',x:520,z:-340},{name:'LX BANK',type:'Banking',x:70,z:-140},{name:'LX CINEMA & ENTERTAINMENT',type:'Entertainment',x:70,z:140},{name:'LX FUEL STATION',type:'Fuel station',x:140,z:0},{name:'LX CENTRAL PARK',type:'Public park',x:-500,z:360},{name:'CENTRAL BUSINESS DISTRICT',type:'City centre',x:-180,z:-430},{name:'NORTH RESIDENTIAL DISTRICT',type:'Neighbourhood',x:-420,z:430},{name:'SOUTH RESIDENTIAL DISTRICT',type:'Neighbourhood',x:-420,z:260},{name:'LX MARINA & WATERFRONT',type:'Waterfront',x:300,z:190},{name:'LX PALM COAST',type:'Beachfront',x:-420,z:-360},{name:'LX FINANCIAL TOWERS',type:'Business district',x:-180,z:-520},{name:'LX PORT & LOGISTICS',type:'Port',x:560,z:-380},{name:'LX POWER STATION',type:'Utilities',x:-520,z:-470},{name:'LX DESERT OUTSKIRTS',type:'Desert',x:850,z:760}];
let lxWaypoint=null,lxWaypointReached=false,lxMapZoom=1,lxMapPanX=0,lxMapPanZ=0,lxMapDrag=null;
const mapPanel=document.querySelector('#worldMapPanel'),mapCanvas=document.querySelector('#worldMapCanvas'),mapCtx=mapCanvas.getContext('2d'),mapList=document.querySelector('#mapPlaceList'),MAP_W=1000,MAP_H=760,lxMapBaseScale=.32;
function lxMapPoint(x,z){const k=lxMapBaseScale*lxMapZoom;return{x:MAP_W/2+(x-lxMapPanX)*k,y:MAP_H/2+(z-lxMapPanZ)*k}}
function lxMapLine(points,color,width=3,dash=[]){const c=mapCtx;c.beginPath();points.forEach((p,i)=>{const q=lxMapPoint(p[0],p[1]);i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y)});c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke();c.setLineDash([])}
function drawWorldMap(){
const c=mapCtx;c.clearRect(0,0,MAP_W,MAP_H);c.fillStyle='#b7a27b';c.fillRect(0,0,MAP_W,MAP_H);
let sea=lxMapPoint(-420,-360);c.fillStyle='#287e98';c.fillRect(sea.x-380*lxMapBaseScale*lxMapZoom,sea.y-75*lxMapBaseScale*lxMapZoom,760*lxMapBaseScale*lxMapZoom,150*lxMapBaseScale*lxMapZoom);
let canal=lxMapPoint(260,280);c.fillRect(canal.x-350*lxMapBaseScale*lxMapZoom,canal.y-25*lxMapBaseScale*lxMapZoom,700*lxMapBaseScale*lxMapZoom,50*lxMapBaseScale*lxMapZoom);
c.strokeStyle='#ffffff18';c.lineWidth=1;for(let v=-1200;v<=1200;v+=100){let a=lxMapPoint(v,0),b=lxMapPoint(0,v);c.beginPath();c.moveTo(a.x,0);c.lineTo(a.x,520);c.stroke();c.beginPath();c.moveTo(0,b.y);c.lineTo(520,b.y);c.stroke()}
for(const v of [-560,-420,-280,280,420,560]){lxMapLine([[-590,v],[590,v]],'#e7e0c9',Math.max(1,8*lxMapBaseScale*lxMapZoom));lxMapLine([[v,-590],[v,590]],'#e7e0c9',Math.max(1,8*lxMapBaseScale*lxMapZoom))}
const ring=[];for(let n=0;n<=96;n++){const a=n/96*Math.PI*2;ring.push([470*Math.cos(a),470*Math.sin(a)])}lxMapLine(ring,'#e9d8a4',Math.max(2,28*lxMapBaseScale*lxMapZoom),[6,3]);
lxMapLine([[-260,-185],[260,-185]],'#e2a34d',Math.max(2,9*lxMapBaseScale*lxMapZoom));
lxMapLine([[-720,285],[-720,495]],'#f4f0d9',Math.max(2,42*lxMapBaseScale*lxMapZoom));
lxMapLine([[-620,-90],[620,-90]],'#d84b43',Math.max(2,5*lxMapBaseScale*lxMapZoom));
lxMapLine([[-300,-560],[-300,560]],'#3eaa75',Math.max(2,5*lxMapBaseScale*lxMapZoom));
lxMapLine([[40,160],[160,210],[280,280],[410,350],[560,420]],'#e38b35',Math.max(2,5*lxMapBaseScale*lxMapZoom));
const zones=[[-180,-430,210,170,'#4d91b955'],[300,190,260,180,'#2587a855'],[-420,-360,300,150,'#d7c18b88'],[520,-340,190,160,'#9d806b77'],[-420,430,330,240,'#4b9a5a66']];
for(const [x,z,w,h,col] of zones){const q=lxMapPoint(x-w/2,z-h/2);c.fillStyle=col;c.fillRect(q.x,q.y,w*lxMapBaseScale*lxMapZoom,h*lxMapBaseScale*lxMapZoom)}
for(const p of lxMapPlaces){const q=lxMapPoint(p.x,p.z);if(q.x<-24||q.x>MAP_W+24||q.y<-24||q.y>MAP_H+24)continue;c.fillStyle=/Airport/.test(p.type)?'#ffca55':/Rail|Public transport/.test(p.type)?'#65d8ff':/Waterfront|Beachfront/.test(p.type)?'#50d9cf':'#e8f4ff';c.beginPath();c.arc(q.x,q.y,Math.max(2.5,4.2*Math.min(1.5,lxMapZoom)),0,Math.PI*2);c.fill();c.strokeStyle='#09202d';c.lineWidth=1;c.stroke();if(lxMapZoom>.8){c.font='bold 9px Arial';c.fillStyle='#f4fbff';c.fillText(p.name.length>22?p.name.slice(0,21)+'…':p.name,q.x+7,q.y-6)}}
if(lxWaypoint){const q=lxMapPoint(lxWaypoint.x,lxWaypoint.z);lxMapLine([[player.position.x,player.position.z],[lxWaypoint.x,lxWaypoint.z]],'#ffd05b',2,[6,5]);c.fillStyle='#ffca55';c.beginPath();c.moveTo(q.x,q.y-11);c.lineTo(q.x+9,q.y);c.lineTo(q.x,q.y+11);c.lineTo(q.x-9,q.y);c.closePath();c.fill()}
const me=lxMapPoint(player.position.x,player.position.z);c.fillStyle='#4bffb1';c.beginPath();c.arc(me.x,me.y,7,0,Math.PI*2);c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke();c.fillStyle='#f3f8fc';c.font='bold 11px Arial';c.fillText('N',MAP_W/2-5,22);c.fillText('LX CITY • FULL WORLD',16,26);const ap=lxMapPoint(145,145);c.fillStyle='#f2c94c';c.fillRect(ap.x-34*lxMapBaseScale*lxMapZoom,ap.y-150*lxMapBaseScale*lxMapZoom,68*lxMapBaseScale*lxMapZoom,300*lxMapBaseScale*lxMapZoom);c.strokeStyle='#fff';c.lineWidth=2;c.strokeRect(ap.x-34*lxMapBaseScale*lxMapZoom,ap.y-150*lxMapBaseScale*lxMapZoom,68*lxMapBaseScale*lxMapZoom,300*lxMapBaseScale*lxMapZoom);c.fillStyle='#172b3b';c.font='bold 11px Arial';c.fillText('GHALI INTERNATIONAL AIRPORT',ap.x+10,ap.y-38);}
function renderMapPlaces(query=''){mapList.innerHTML='';lxMapPlaces.filter(p=>(p.name+' '+p.type).toLowerCase().includes(query.toLowerCase())).forEach(p=>{const b=document.createElement('button');b.className='map-place'+(lxWaypoint===p?' active':'');const title=document.createElement('span');title.textContent=p.name;const sub=document.createElement('small');sub.textContent=p.type;title.appendChild(sub);const dist=Math.round(Math.hypot(player.position.x-p.x,player.position.z-p.z));const d=document.createElement('small');d.textContent=dist+' m';b.append(title,d);b.addEventListener('click',()=>{lxWaypoint=p;lxWaypointReached=false;lxMapPanX=player.position.x;lxMapPanZ=player.position.z;drawWorldMap();renderMapPlaces(document.querySelector('#mapSearch').value);document.querySelector('#mapRouteInfo').textContent='DESTINATION: '+p.name+' • '+dist+' m away';toast('WAYPOINT SET • '+p.name)});mapList.appendChild(b)})}
function lxMapZoomBy(f){lxMapZoom=THREE.MathUtils.clamp(lxMapZoom*f,.55,3.8);drawWorldMap()}
document.querySelector('#mapZoomIn')?.addEventListener('click',()=>lxMapZoomBy(1.25));document.querySelector('#mapZoomOut')?.addEventListener('click',()=>lxMapZoomBy(.8));document.querySelector('#mapFit')?.addEventListener('click',()=>{lxMapZoom=.92;lxMapPanX=0;lxMapPanZ=0;drawWorldMap()});
let lxMapMoved=false;
mapCanvas.addEventListener('pointerdown',e=>{lxMapMoved=false;lxMapDrag={x:e.clientX,y:e.clientY,px:lxMapPanX,pz:lxMapPanZ};mapCanvas.setPointerCapture(e.pointerId)});
mapCanvas.addEventListener('pointermove',e=>{if(!lxMapDrag)return;if(Math.hypot(e.clientX-lxMapDrag.x,e.clientY-lxMapDrag.y)>6)lxMapMoved=true;const k=lxMapBaseScale*lxMapZoom;lxMapPanX=lxMapDrag.px-(e.clientX-lxMapDrag.x)/(mapCanvas.clientWidth/MAP_W)/k;lxMapPanZ=lxMapDrag.pz-(e.clientY-lxMapDrag.y)/(mapCanvas.clientHeight/MAP_H)/k;drawWorldMap()});
mapCanvas.addEventListener('click',e=>{if(lxMapMoved){lxMapMoved=false;return}const rect=mapCanvas.getBoundingClientRect(),px=(e.clientX-rect.left)*MAP_W/rect.width,pz=(e.clientY-rect.top)*MAP_H/rect.height,k=lxMapBaseScale*lxMapZoom,wx=THREE.MathUtils.clamp(lxMapPanX+(px-MAP_W/2)/k,-1100,1100),wz=THREE.MathUtils.clamp(lxMapPanZ+(pz-MAP_H/2)/k,-1100,1100);if(activeInterior||lxActiveBlock){toast('EXIT THE BUILDING BEFORE FAST TRAVEL');return}if(!walking){walking=true;car=null}player.position.set(wx,0,wz);yaw=0;lxWaypoint=null;lxWaypointReached=false;updateCamera();drawWorldMap();mapVisible=false;mapPanel.classList.remove('open');mini.style.display='block';document.querySelector('#mapRouteInfo').textContent='You arrived at the selected map location.';toast('MAP TRAVEL • LOCATION REACHED')});
mapCanvas.addEventListener('pointerup',()=>lxMapDrag=null);mapCanvas.addEventListener('pointercancel',()=>lxMapDrag=null);mapCanvas.addEventListener('wheel',e=>{e.preventDefault();lxMapZoomBy(e.deltaY<0?1.15:.87)},{passive:false});
document.querySelector('#mapToggle').addEventListener('click',()=>{mapVisible=!mapVisible;if(mapPanel){mapPanel.classList.toggle('open',mapVisible);mini.style.display=mapVisible?'none':'block';if(mapVisible){drawWorldMap();renderMapPlaces(document.querySelector('#mapSearch').value)}}});
document.querySelector('#closeWorldMap').addEventListener('click',()=>{mapVisible=false;mapPanel.classList.remove('open');mini.style.display='block'});
document.querySelector('#mapSearch').addEventListener('input',e=>renderMapPlaces(e.target.value));
document.querySelector('#clearMapRoute').addEventListener('click',()=>{lxWaypoint=null;lxWaypointReached=false;drawWorldMap();renderMapPlaces(document.querySelector('#mapSearch').value);document.querySelector('#mapRouteInfo').textContent='Select a place to set your destination.'});
document.querySelector('#dayToggle').addEventListener('click',()=>{night=!night;scene.background=new THREE.Color(night?0x101c35:0x91b6c9);scene.fog.color.copy(scene.background);sun.intensity=night?.45:2.2;sun.color.set(night?0x789bdc:0xffedcf);if(typeof streetLights!=='undefined')streetLights.forEach(light=>light.intensity=night?1.35:0);toast(night?'Night mode enabled':'Daylight restored')});

function requestLandscape(){try{if(screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}
document.querySelector('#startLXGame')?.addEventListener('click',requestLandscape);
document.querySelector('#enterCity')?.addEventListener('click',requestLandscape);
const lxMenuTabs=[...document.querySelectorAll('[data-menu-tab]')],lxMenuPanels=[...document.querySelectorAll('[data-menu-panel]')];
lxMenuTabs.forEach(tab=>tab.addEventListener('click',()=>{lxMenuTabs.forEach(t=>t.classList.toggle('active',t===tab));lxMenuPanels.forEach(p=>p.hidden=p.dataset.menuPanel!==tab.dataset.menuTab)}));
document.querySelector('#menuContinue')?.addEventListener('click',()=>document.querySelector('#resumeGame').click());
document.querySelector('#menuMap')?.addEventListener('click',()=>{pauseScreen.style.display='none';paused=false;document.querySelector('#mapToggle').click()});
document.querySelector('#menuTime')?.addEventListener('click',()=>document.querySelector('#dayToggle').click());
document.querySelector('#lxLandscapeBtn')?.addEventListener('click',requestLandscape);
document.querySelector('#lxQuality')?.addEventListener('change',e=>{const q=e.target.value;const ratio=q==='high'?Math.min(devicePixelRatio,1.5):q==='low'?.7:Math.min(devicePixelRatio,.95);renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=q==='high'&&!isSmallDevice;toast('GRAPHICS: '+q.toUpperCase())});
document.querySelector('#lxCameraView')?.addEventListener('change',e=>{if(e.target.value==='wide'){camera.fov=78}else{camera.fov=65}camera.updateProjectionMatrix()});
document.querySelector('#lxApplyPlayerName')?.addEventListener('click',()=>{const v=document.querySelector('#lxEditPlayerName').value.trim();if(v){document.querySelector('#playerName').value=v;document.querySelector('#menuPlayerName').textContent=v.toUpperCase();saveProgress();toast('PLAYER NAME UPDATED')}});
document.querySelector('#lxSaveAccount')?.addEventListener('click',saveProgress);
document.querySelector('#resumeGame').addEventListener('click',()=>{paused=false;pauseScreen.style.display='none';requestLandscape()});
document.querySelector('#pauseGame').addEventListener('click',()=>{paused=true;pauseScreen.style.display='flex';document.querySelector('#menuPlayerName').textContent=(document.querySelector('#playerName').value||'LX PIONEER').toUpperCase();requestLandscape()});
document.querySelector('#resumeGame').addEventListener('click',()=>{paused=false;pauseScreen.style.display='none'});
document.querySelector('#saveGame').addEventListener('click',saveProgress);
document.querySelector('#restartGame').addEventListener('click',()=>{saveProgress();pauseScreen.style.display='none';extras.style.display='none';creator.style.display='block';document.querySelector('#controls').style.display='none';paused=false;preview()});
document.querySelector('#enterCity').addEventListener('click',()=>{extras.style.display='block';loadProgress();document.querySelector('#menuPlayerName').textContent=(document.querySelector('#playerName').value||'LX PIONEER').toUpperCase();toast('LX CITY')});
document.querySelector('#interact').addEventListener('pointerdown',()=>{if(!paused&&missionStep<missionList.length){const m=missionList[missionStep];if(Math.hypot(player.position.x-m.x,player.position.z-m.z)<13){coins+=m.reward;missionStep++;setMission();toast('MISSION COMPLETE • +'+m.reward+' LX credits');saveProgress()}}});
let lastWorld=performance.now();
setInterval(()=>{const e=document.querySelector('#lxHudCoins');if(e)e.textContent=coins+' CR'},500);
function worldSystems(now){requestAnimationFrame(worldSystems);const dt=Math.min((now-lastWorld)/1000,.05);lastWorld=now;if(paused||creator.style.display!=='none')return;worldClock+=dt;lxBusSystem.update(dt);lxAirportSystem.update(dt);lxRailwaySystem.update(dt);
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
 {name:'LX POLICE STATION',x:-70,z:80,activity:'public service'},
 {name:'GHALI INTERNATIONAL AIRPORT',x:145,z:145,activity:'airport visit'},
 {name:'LX UNIVERSITY',x:-140,z:-140,activity:'university visit'},
 {name:'LX SECONDARY SCHOOL',x:140,z:-140,activity:'school visit'},
 {name:'LX FIRE & RESCUE',x:140,z:70,activity:'fire station visit'},
 {name:'LX CENTRAL MARKET',x:-140,z:-70,activity:'market shopping'},
 {name:'LX INDUSTRIAL ESTATE',x:-140,z:0,activity:'work'},
 {name:'LX BANK',x:70,z:-140,activity:'bank visit'},
 {name:'LX CINEMA & ENTERTAINMENT',x:70,z:140,activity:'entertainment'},
 {name:'LX FUEL STATION',x:140,z:0,activity:'refuelling'},
 {name:'LX CITY BUS TERMINAL',x:-70,z:140,activity:'bus terminal'},
 {name:'LX PUBLIC LIBRARY',x:-70,z:-140,activity:'library visit'},
 {name:'LX CENTRAL PARK',x:0,z:140,activity:'park visit'}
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
drawMap();
if(lxWaypoint){const dx=lxWaypoint.x-player.position.x,dz=lxWaypoint.z-player.position.z,dist=Math.round(Math.hypot(dx,dz));const routeInfo=document.querySelector('#mapRouteInfo');if(routeInfo)routeInfo.textContent=dist<=7?'ARRIVED • '+lxWaypoint.name:'DESTINATION: '+lxWaypoint.name+' • '+dist+' m away';const px=90+player.position.x*.68,py=90+player.position.z*.68,tx=90+lxWaypoint.x*.68,ty=90+lxWaypoint.z*.68;mctx.save();mctx.strokeStyle='#ffc65c';mctx.lineWidth=2;mctx.setLineDash([4,3]);mctx.beginPath();mctx.moveTo(px,py);mctx.lineTo(tx,ty);mctx.stroke();mctx.setLineDash([]);mctx.fillStyle='#ffc65c';mctx.beginPath();mctx.arc(tx,ty,5,0,Math.PI*2);mctx.fill();mctx.strokeStyle='#fff';mctx.lineWidth=1.5;mctx.stroke();mctx.restore();if(dist<=7&&!lxWaypointReached){lxWaypointReached=true;toast('DESTINATION REACHED • '+lxWaypoint.name)}else if(dist>7)lxWaypointReached=false;
}
}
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


// LX GAME WORLD UPGRADE 20 — detailed streets, kerbs, sidewalks and street lighting.
// Designed as a lightweight visual pass for mobile browsers.
{
 const concrete=new THREE.MeshStandardMaterial({color:0x858d91,roughness:.96});
 const kerbMat=new THREE.MeshStandardMaterial({color:0xb9b9ad,roughness:.9});
 const laneMat=new THREE.MeshStandardMaterial({color:0xe5d9b6,roughness:.85});
 const poleMat=new THREE.MeshStandardMaterial({color:0x27343d,metalness:.62,roughness:.42});
 const lampMat=new THREE.MeshStandardMaterial({color:0xffe8b5,emissive:0xffc76a,emissiveIntensity:.8,roughness:.3});
 const sidewalkGroup=new THREE.Group();sidewalkGroup.name='LX CITY • STREET INFRASTRUCTURE';
 scene.add(sidewalkGroup);
 function streetMesh(geo,material,x,y,z,rx=0,ry=0,rz=0){
  const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.receiveShadow=!isSmallDevice;m.castShadow=!isSmallDevice;sidewalkGroup.add(m);return m;
 }
 // Raised pedestrian walkways and kerbs beside the six main avenues.
 for(const axis of ['x','z']){
  for(const road of roads){
   for(const side of [-1,1]){
    if(axis==='x'){
     streetMesh(new THREE.BoxGeometry(220,.22,2.8),concrete,0,-.015,road+side*8.05);
     streetMesh(new THREE.BoxGeometry(220,.28,.22),kerbMat,0,.02,road+side*6.62);
     for(let p=-102;p<105;p+=14) streetMesh(new THREE.BoxGeometry(1.8,.025,.22),laneMat,p,.015,road+side*3.1);
    }else{
     streetMesh(new THREE.BoxGeometry(2.8,.22,220),concrete,road+side*8.05,-.015,0);
     streetMesh(new THREE.BoxGeometry(.22,.28,220),kerbMat,road+side*6.62,.02,0);
     for(let p=-102;p<105;p+=14) streetMesh(new THREE.BoxGeometry(.22,.025,1.8),laneMat,road+side*3.1,.015,p);
    }
   }
  }
 }
 // Reusable streetlamp geometry; lamps are emissive so the scene stays affordable on phones.
 function streetLamp(x,z,rotation=0){
  const g=new THREE.Group();
  const add=(geo,ma,px,py,pz)=>{const m=new THREE.Mesh(geo,ma);m.position.set(px,py,pz);m.castShadow=!isSmallDevice;g.add(m);return m};
  add(new THREE.CylinderGeometry(.09,.15,5.8,10),poleMat,0,2.9,0);
  const arm=add(new THREE.CylinderGeometry(.055,.075,2.15,8),poleMat,.85,5.55,0);arm.rotation.z=-Math.PI/2.8;
  const head=add(new THREE.BoxGeometry(.82,.16,.42),poleMat,1.55,5.9,0);
  add(new THREE.BoxGeometry(.62,.045,.28),lampMat,1.55,5.79,0);
  add(new THREE.SphereGeometry(.13,8,6),poleMat,0,5.82,0);
  g.position.set(x,0,z);g.rotation.y=rotation;sidewalkGroup.add(g);
 }
 for(const road of roads){
  for(let p=-90;p<=90;p+=30){
   if(Math.abs(p-road)<12)continue;
   streetLamp(p,road+9.5,0);streetLamp(p,road-9.5,Math.PI);
   streetLamp(road+9.5,p,Math.PI/2);streetLamp(road-9.5,p,-Math.PI/2);
  }
 }
 // More convincing avenue centre markings: broken lane dividers, not solid cross-road bars.
 for(const road of roads){
  for(let p=-105;p<105;p+=10){
   streetMesh(new THREE.BoxGeometry(4.2,.025,.13),laneMat,p,.025,road);
   streetMesh(new THREE.BoxGeometry(.13,.025,4.2),laneMat,road,.025,p);
  }
 }
}


// LX GAME — AFRICAN MEGACITY EXPANSION: markets, transit and civic landmarks.
// Lightweight original props designed for the existing Three.js city and mobile devices.
{
 const africanDistrict=new THREE.Group();africanDistrict.name='LX AFRICAN MEGACITY DISTRICT';scene.add(africanDistrict);
 const m=(color,roughness=.82,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const concrete=m(0x9a9b91),dark=m(0x27343b),wood=m(0x76513a),roof=m(0x9a4934),cream=m(0xe7d7b5);
 function part(parent,geo,ma,x,y,z){const o=new THREE.Mesh(geo,ma);o.position.set(x,y,z);o.castShadow=!isSmallDevice;o.receiveShadow=!isSmallDevice;parent.add(o);return o}
 // Colourful roadside market kiosks with counters, awnings and produce crates.
 function marketKiosk(x,z,colour){
  const g=new THREE.Group(),fabric=m(colour),stripe=m(0xf0dfbd),fruit=[m(0xd84c32),m(0xe2b83c),m(0x4d9b54)];
  part(g,new THREE.BoxGeometry(4.6,2.5,3.1),cream,0,1.25,0);
  part(g,new THREE.BoxGeometry(4.9,.18,3.35),wood,0,2.55,0);
  part(g,new THREE.BoxGeometry(5.2,.18,3.7),fabric,0,2.8,0);
  part(g,new THREE.BoxGeometry(5.2,.12,.22),stripe,0,2.88,0);
  part(g,new THREE.BoxGeometry(4.7,.85,.55),wood,0,.85,1.72);
  for(let i=0;i<4;i++){const crate=new THREE.Group();part(crate,new THREE.BoxGeometry(.78,.48,.65),wood,0,0,0);for(let j=0;j<5;j++)part(crate,new THREE.SphereGeometry(.12,7,6),fruit[(i+j)%3],-.28+(j%3)*.27,.34,((j*7)%3)*.13-.12);crate.position.set(-1.65+i*1.08,1.35,1.45);g.add(crate)}
  for(const sx of [-2.25,2.25])part(g,new THREE.CylinderGeometry(.055,.07,2.8,6),dark,sx,1.4,-1.5);
  g.position.set(x,0,z);africanDistrict.add(g);
 }
 marketKiosk(-48,-20,0xd99b32);marketKiosk(-36,-20,0x287b69);
 marketKiosk(38,20,0xb94b3d);marketKiosk(50,20,0x316b9a);
 // Covered BRT-style city bus stops with route information and seating.
 function transitStop(x,z,rot=0){
  const g=new THREE.Group(),blue=m(0x087bb5,.35,.35),glass=new THREE.MeshStandardMaterial({color:0x8fc5d5,transparent:true,opacity:.32,roughness:.18});
  part(g,new THREE.BoxGeometry(7,.22,2.6),concrete,0,.12,0);
  part(g,new THREE.BoxGeometry(7,.18,2.8),blue,0,3.25,0);
  for(const sx of [-3.25,3.25])part(g,new THREE.BoxGeometry(.16,3.1,.16),dark,sx,1.65,0);
  part(g,new THREE.BoxGeometry(6.4,2.35,.07),glass,0,1.75,-1.15);
  part(g,new THREE.BoxGeometry(3.2,.16,.55),wood,0,.75,.35);
  part(g,new THREE.BoxGeometry(1.45,.9,.12),blue,-2.1,1.9,1.34);
  const cv=document.createElement('canvas');cv.width=512;cv.height=160;const c=cv.getContext('2d');
  c.fillStyle='#063b5a';c.fillRect(0,0,512,160);c.fillStyle='#ffffff';c.font='bold 54px Arial';c.textAlign='center';c.fillText('LX CITY BRT',256,68);c.font='30px Arial';c.fillText('CITY CENTRE  •  AIRPORT',256,118);
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(3.0,.94),new THREE.MeshBasicMaterial({map:tex}));sign.position.set(0,3.27,1.42);g.add(sign);
  g.position.set(x,0,z);g.rotation.y=rot;africanDistrict.add(g);
 }
 transitStop(-15,-82,0);transitStop(15,82,Math.PI);transitStop(82,15,Math.PI/2);
 // Civic water tower: a familiar city landmark on the edge of the built-up area.
 {
  const g=new THREE.Group(),steel=m(0x536b78,.38,.65),tank=m(0xd6d5c8,.55,.15);
  for(let i=0;i<4;i++){const a=i*Math.PI/2;part(g,new THREE.CylinderGeometry(.13,.17,12,8),steel,Math.cos(a)*3.1,6,Math.sin(a)*3.1)}
  part(g,new THREE.CylinderGeometry(3.7,3.7,.45,16),steel,0,12,0);
  part(g,new THREE.CylinderGeometry(3.35,3.5,4.2,16),tank,0,14.2,0);
  part(g,new THREE.CylinderGeometry(3.5,3.35,.35,16),steel,0,16.3,0);
  part(g,new THREE.ConeGeometry(3.5,1.25,16),steel,0,17.05,0);
  const cv=document.createElement('canvas');cv.width=512;cv.height=128;const c=cv.getContext('2d');c.fillStyle='#0c4260';c.fillRect(0,0,512,128);c.fillStyle='white';c.font='bold 62px Arial';c.textAlign='center';c.fillText('LX WATER',256,85);
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(4.4,1.1),new THREE.MeshBasicMaterial({map:tex}));sign.position.set(0,14.3,3.53);g.add(sign);
  g.position.set(-145,0,-130);africanDistrict.add(g);
 }
 // Solar-powered rooftop canopies and compact telecom masts add a contemporary African skyline.
 for(const [x,z] of [[-38,-38],[38,-38],[-38,38],[38,38],[108,34]]){
  const g=new THREE.Group(),panel=new THREE.MeshStandardMaterial({color:0x173d59,metalness:.65,roughness:.25});
  part(g,new THREE.BoxGeometry(5,.12,3),dark,0,0,0);
  for(let i=0;i<3;i++)part(g,new THREE.BoxGeometry(1.45,.08,2.7),panel,-1.5+i*1.5,.55,0);
  for(const sx of [-2,2])part(g,new THREE.CylinderGeometry(.07,.07,.55,6),steelFallback(),sx,.25,0);
  g.position.set(x,12,z);africanDistrict.add(g);
 }
 function steelFallback(){return m(0x657781,.45,.6)}
 // Distinctive overhead wayfinding boards at the central avenue approaches.
 function wayfinding(x,z,rot,label){
  const g=new THREE.Group(),post=m(0x293943,.5,.45),board=m(0x075b79,.5,.25);
  for(const sx of [-2.4,2.4])part(g,new THREE.BoxGeometry(.16,5,.16),post,sx,2.5,0);
  part(g,new THREE.BoxGeometry(5.4,1.55,.2),board,0,5.25,0);
  const cv=document.createElement('canvas');cv.width=640;cv.height=180;const c=cv.getContext('2d');c.fillStyle='#075b79';c.fillRect(0,0,640,180);c.fillStyle='#fff';c.font='bold 58px Arial';c.textAlign='center';c.fillText(label,320,112);
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  const face=new THREE.Mesh(new THREE.PlaneGeometry(5.1,1.43),new THREE.MeshBasicMaterial({map:tex}));face.position.set(0,5.25,.12);g.add(face);
  g.position.set(x,0,z);g.rotation.y=rot;africanDistrict.add(g);
 }
 wayfinding(-82,-82,0,'CITY CENTRE  →');wayfinding(82,82,Math.PI,'AIRPORT  →');
}


// LX GAME CHARACTER MILESTONE — articulated lead character with detailed clothing and face.
{
 body.visible=false;head.visible=false;
 const rig=new THREE.Group();rig.name='LX HERO • ARTICULATED CHARACTER';player.add(rig);
 const material=(c,rough=.78,metal=0)=>new THREE.MeshStandardMaterial({color:c,roughness:rough,metalness:metal});
 const skin=material(0x986344),skinLight=material(0xb47a55),shirt=material(0x1769a8),shirtTrim=material(0xe1bd73),trousers=material(0x202c3a),shoe=material(0x15191d,.5),hair=material(0x171311),white=material(0xf2eee5),iris=material(0x24180f,.3);
 function mesh(parent,geo,ma,x,y,z){const o=new THREE.Mesh(geo,ma);o.position.set(x,y,z);o.castShadow=!isSmallDevice;o.receiveShadow=!isSmallDevice;parent.add(o);return o}
 // Shoes, articulated legs and tailored trousers.
 const legs=[];
 for(const side of [-1,1]){
  const leg=new THREE.Group();leg.position.set(side*.23,.9,0);rig.add(leg);legs.push(leg);
  mesh(leg,new THREE.CapsuleGeometry(.145,.62,5,9),trousers,0,-.34,0);
  mesh(leg,new THREE.BoxGeometry(.29,.12,.48),shoe,0,-.72,.12);
  mesh(leg,new THREE.BoxGeometry(.3,.045,.5),material(0x68717a),0,-.785,.12);
 }
 // Modern international streetwear top, seam details and collar.
 mesh(rig,new THREE.CapsuleGeometry(.34,.62,6,12),shirt,0,1.45,0);
 mesh(rig,new THREE.BoxGeometry(.34,.16,.12),shirtTrim,0,1.98,.29);
 mesh(rig,new THREE.BoxGeometry(.055,.62,.035),shirtTrim,-.13,1.46,.335);
 mesh(rig,new THREE.BoxGeometry(.055,.62,.035),shirtTrim,.13,1.46,.335);
 mesh(rig,new THREE.BoxGeometry(.42,.08,.08),shirtTrim,0,1.13,.32);
 // Shoulder joints and long sleeves; the arms swing independently while walking.
 const arms=[];
 for(const side of [-1,1]){
  const arm=new THREE.Group();arm.position.set(side*.39,1.78,0);rig.add(arm);arms.push(arm);
  mesh(arm,new THREE.CapsuleGeometry(.105,.48,5,8),shirt,0,-.28,0);
  mesh(arm,new THREE.SphereGeometry(.115,10,8),skin,0,-.61,.015);
  mesh(arm,new THREE.BoxGeometry(.22,.075,.17),shirtTrim,0,-.08,0);
 }
 // Neck, head, ears, nose, brows and eyes.
 mesh(rig,new THREE.CylinderGeometry(.12,.14,.2,10),skin,0,2.03,0);
 const face=new THREE.Group();face.position.set(0,2.38,.015);rig.add(face);
 mesh(face,new THREE.SphereGeometry(.285,16,14),skin,0,0,0);
 mesh(face,new THREE.SphereGeometry(.105,10,8),skinLight,0,-.11,.255);
 for(const side of [-1,1]){
  mesh(face,new THREE.SphereGeometry(.065,9,8),skin,side*.29,.005,0);
  mesh(face,new THREE.SphereGeometry(.035,8,7),white,side*.105,.045,.245);
  mesh(face,new THREE.SphereGeometry(.019,8,7),iris,side*.105,.045,.276);
  mesh(face,new THREE.BoxGeometry(.095,.025,.035),hair,side*.105,.105,.24);
 }
 mesh(face,new THREE.CapsuleGeometry(.027,.09,3,6),skinLight,0,-.005,.29);
 mesh(face,new THREE.BoxGeometry(.13,.025,.035),hair,0,-.17,.255);
 // Short textured hairstyle; no regional headwear on the default character.
 mesh(face,new THREE.SphereGeometry(.285,14,8,0,Math.PI*2,0,Math.PI*.52),hair,0,.11,-.005);
 // Tiny fabric stitching and a wristwatch complete the silhouette.
 for(let i=0;i<3;i++)mesh(rig,new THREE.BoxGeometry(.12,.025,.025),shirtTrim,0,1.65-i*.09,.345);
 mesh(arms[0],new THREE.TorusGeometry(.105,.025,6,12),material(0xc8a65e,.25,.8),0,-.49,0);
 const oldUpdateCamera=updateCamera;
 updateCamera=function(){
  const moving=walking&&((keys.w||keys.arrowup||keys.s||keys.arrowdown||keys.a||keys.d||keys.arrowleft||keys.arrowright||Math.abs(moveX)+Math.abs(moveY)>.08));
  const t=performance.now()*.009;
  const swing=moving?Math.sin(t)*.48:0;
  legs[0].rotation.x=swing;legs[1].rotation.x=-swing;
  arms[0].rotation.x=-swing*.72;arms[1].rotation.x=swing*.72;
  rig.position.y=moving?Math.abs(Math.sin(t*2))*.035:0;
  rig.rotation.y=0;
  oldUpdateCamera();
 };
}


/* LX REALISTIC HUMAN POPULATION — global male/female everyday, business and service outfits.
   Character pack by vinish.dev, CC BY 4.0: https://vinish.dev/free-3d-models/people */
(async()=>{
 const source='https://models.vinish.dev/people/';
 const characterFiles=[
  'casual-man.glb','casual-woman.glb','business-man.glb',
  'business-woman.glb','construction-worker.glb','doctor.glb','runner.glb'
 ];
 let status;
 try{
  const [{GLTFLoader},SkeletonUtils]=await Promise.all([
   import('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js'),
   import('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/utils/SkeletonUtils.js')
  ]);
  status=document.createElement('div');
  status.textContent='LOADING GLOBAL CITY RESIDENTS…';
  status.style.cssText='position:fixed;top:76px;left:50%;transform:translateX(-50%);z-index:20;padding:8px 13px;border:1px solid #80cfff66;border-radius:20px;background:#071b2ddd;color:#d9efff;font:700 10px Arial;letter-spacing:1px;pointer-events:none';
  document.body.appendChild(status);
  const loader=new GLTFLoader();
  const loaded=await Promise.allSettled(characterFiles.map(file=>loader.loadAsync(source+file)));
  const models=loaded.map((result,index)=>{
   if(result.status!=='fulfilled'){console.warn('LX character unavailable:',characterFiles[index],result.reason);return null}
   const gltf=result.value;
   return {scene:gltf.scene,clips:gltf.animations||[],name:characterFiles[index]};
  }).filter(Boolean);
  if(!models.length)throw new Error('No global character models could be loaded.');
  const getClip=(clips,pattern)=>clips.find(c=>new RegExp(pattern,'i').test(c.name));
  function makeHuman(entry,scale=1){
   const model=SkeletonUtils.clone(entry.scene);
   model.scale.setScalar(scale);
   model.traverse(o=>{if(o.isMesh){o.castShadow=!isSmallDevice;o.receiveShadow=!isSmallDevice}});
   const bounds=new THREE.Box3().setFromObject(model);
   if(Number.isFinite(bounds.min.y))model.position.y-=bounds.min.y;
   return model;
  }
  const findModel=name=>models.find(m=>m.name===name)||models[0];
  // Player uses a normal global street outfit rather than a region-specific costume.
  player.children.forEach(c=>c.visible=false);
  const heroEntry=findModel('casual-man.glb');
  const hero=makeHuman(heroEntry,1);
  hero.name='LX PLAYER • CASUAL MALE';
  player.add(hero);
  const heroMixer=new THREE.AnimationMixer(hero);
  const heroIdle=getClip(heroEntry.clips,'idle');
  const heroWalk=getClip(heroEntry.clips,'walk')||heroEntry.clips[0];
  const heroRun=getClip(heroEntry.clips,'run');
  let current=null;
  if(heroIdle){current=heroMixer.clipAction(heroIdle);current.play()}
  else if(heroWalk){current=heroMixer.clipAction(heroWalk);current.play();current.paused=true}
  // Replace every pedestrian with a textured, rigged human model; keep the full
  // existing pedestrian count on phones and desktop (9 mobile / 18 desktop).
  const realisticCrowdLimit=people.length;
  window.lxHumanModels=models;
  window.lxMakeHuman=makeHuman;
  window.lxFindHumanClip=getClip;
  const crowdModels=models.filter(m=>m.name!=='soldier.glb');
  const mixers=[];
  people.forEach((p,n)=>{
   if(n>=realisticCrowdLimit){p.g.visible=false;return}
   p.g.children.forEach(c=>c.visible=false);
   // Cycle through men, women, office staff, medical staff, construction workers and runners.
   const entry=crowdModels[n%crowdModels.length];
   const resident=makeHuman(entry,.91+(n%4)*.025);
   resident.name='LX CITY RESIDENT • '+entry.name;
   p.g.add(resident);
   const mixer=new THREE.AnimationMixer(resident);
   const idle=getClip(entry.clips,'idle'),walk=getClip(entry.clips,'walk');
   if(idle&&walk){
    const idleAction=mixer.clipAction(idle),walkAction=mixer.clipAction(walk);
    idleAction.play();walkAction.play();walkAction.weight=0;resident.userData.lxActions={idleAction,walkAction};
   }else if(walk)mixer.clipAction(walk).play();
   mixers.push({mixer,resident,p});
  });
  // Persistent credit required by the model's Creative Commons Attribution licence.
  const credit=document.createElement('a');
  credit.id='lxCharacterCredits';
  credit.href='https://vinish.dev/free-3d-models/people';
  credit.target='_blank';credit.rel='noopener noreferrer';
  credit.textContent='Character models: vinish.dev · CC BY 4.0';
  credit.style.cssText='position:fixed;left:10px;bottom:7px;z-index:15;color:#dcecffaa;background:#07182788;padding:4px 7px;border-radius:5px;font:9px Arial;text-decoration:none';
  document.body.appendChild(credit);
  const clock=new THREE.Clock();
  function frame(){
   requestAnimationFrame(frame);
   const dt=Math.min(clock.getDelta(),.05);
   if(paused||document.hidden||creator.style.display!=='none')return;
   const moving=walking&&(Math.abs(moveX)+Math.abs(moveY)>.08||keys.w||keys.a||keys.s||keys.d||keys.arrowup||keys.arrowdown||keys.arrowleft||keys.arrowright);
   const next=moving?(keys.shift&&heroRun?heroRun:heroWalk):(heroIdle?heroMixer.clipAction(heroIdle):heroWalk);
   if(next&&next!==current){
    if(current)current.fadeOut(.18);
    next.reset().fadeIn(.18).play();
    current=next;
   }
   if(current)current.paused=false;
   heroMixer.update(dt);
   mixers.forEach(({mixer,resident,p})=>{
    const actions=resident.userData.lxActions;
    if(actions){
     const movingNpc=!!p && p.g.visible && p.activity!=='inside' && (p.pauseTimer<=0 || p.mode==='avoid');
     actions.walkAction.weight=movingNpc?1:0;
     actions.idleAction.weight=movingNpc?0:1;
    }
    mixer.update(dt);
   });
  }
  requestAnimationFrame(frame);
  status.textContent='GLOBAL MEN & WOMEN READY';
  setTimeout(()=>status.remove(),3000);
 }catch(err){
  console.warn('LX global human population failed to load:',err);
  if(status){status.textContent='CITY CHARACTERS USING BACKUP MODE';setTimeout(()=>status.remove(),3500)}
 }
})();

// LX GAME WORLD MILESTONE — cinematic open-world city polish.
// Original GTA-inspired visual direction; all scenery is generated locally in Three.js.
{
 const world=new THREE.Group();world.name='LX OPEN WORLD • ENVIRONMENT POLISH';scene.add(world);
 const material=(color,roughness=.82,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const add=(geo,ma,x,y,z,parent=world)=>{const o=new THREE.Mesh(geo,ma);o.position.set(x,y,z);o.castShadow=!isSmallDevice;o.receiveShadow=!isSmallDevice;parent.add(o);return o};
 // Soft atmospheric sky dome gives the horizon a continuous natural gradient.
 const skyCanvas=document.createElement('canvas');skyCanvas.width=16;skyCanvas.height=256;
 const skyCtx=skyCanvas.getContext('2d'),skyGrad=skyCtx.createLinearGradient(0,0,0,256);
 skyGrad.addColorStop(0,'#397da9');skyGrad.addColorStop(.48,'#9bc5d4');skyGrad.addColorStop(1,'#e5d8bd');
 skyCtx.fillStyle=skyGrad;skyCtx.fillRect(0,0,16,256);
 const skyTex=new THREE.CanvasTexture(skyCanvas);
 const sky=new THREE.Mesh(new THREE.SphereGeometry(490,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,depthWrite:false}));
 sky.name='LX atmospheric sky';world.add(sky);
 // Distant low hills and rocky ridgelines frame the entire playable map.
 const hillMat=[material(0x637a68),material(0x71836d),material(0x7f8b73)];
 for(let i=0;i<34;i++){
  const a=i/34*Math.PI*2,r=218+(i%4)*8,h=12+(i*17%23),w=18+(i%5)*7;
  const hill=add(new THREE.ConeGeometry(w,h,7),hillMat[i%3],Math.sin(a)*r,h*.42,Math.cos(a)*r);
  hill.scale.z=.82;hill.rotation.y=a*.4;
 }
 // Soft cloud clusters move slowly across the far skyline.
 const cloudMat=new THREE.MeshStandardMaterial({color:0xf3f5f3,roughness:1,transparent:true,opacity:.82,depthWrite:false});
 const clouds=[];
 for(let i=0;i<(isSmallDevice?7:13);i++){
  const g=new THREE.Group();
  for(let j=0;j<4;j++){
   const puff=new THREE.Mesh(new THREE.SphereGeometry(3.2+(j%2)*1.5,8,6),cloudMat);
   puff.position.set((j-1.5)*3.1,(j%2)*1.15,Math.sin(j)*1.2);puff.scale.y=.52;g.add(puff);
  }
  const a=i/13*Math.PI*2;g.position.set(Math.sin(a)*175,58+(i%4)*8,Math.cos(a)*175);
  g.userData.cloudSpeed=.12+(i%3)*.035;world.add(g);clouds.push(g);
 }
 // Traffic signals at the principal road junctions with visible red/amber/green lenses.
 const pole=material(0x26343c,.48,.55),signalBody=material(0x17232b,.42,.35);
 const signalLamps=[0xe34335,0xf0b83e,0x38b96c].map(c=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.45,roughness:.35}));
 function trafficSignal(x,z,rot=0){
  const g=new THREE.Group();
  const post=add(new THREE.CylinderGeometry(.09,.13,5.5,8),pole,0,2.75,0,g);
  const arm=add(new THREE.BoxGeometry(1.25,.1,.1),pole,.52,5.25,0,g);
  const housing=add(new THREE.BoxGeometry(.48,1.25,.42),signalBody,.95,4.55,0,g);
  for(let i=0;i<3;i++){
   const lamp=add(new THREE.SphereGeometry(.135,10,8),signalLamps[i],.95,4.95-i*.39,.225,g);
  }
  g.position.set(x,0,z);g.rotation.y=rot;world.add(g);
 }
 for(const v of [-70,0,70])for(const sign of [-1,1]){
  trafficSignal(v+sign*8.8,v+sign*8.8,sign>0?0:Math.PI);
  trafficSignal(v-sign*8.8,v+sign*8.8,Math.PI/2);
 }
 // Roadside parking spaces, kerb ramps and pedestrian crossing beacons.
 const parkingPaint=material(0xe9e6d9,.9),curb=material(0xc4c5bc,.95);
 for(const [cx,cz] of [[-70,-25],[70,25],[-25,70],[25,-70],[0,100]]){
  add(new THREE.BoxGeometry(25,.08,12),material(0x747a7b),cx,.015,cz);
  for(let i=0;i<5;i++){
   const x=cx-10+i*5;
   add(new THREE.BoxGeometry(.12,.035,10),parkingPaint,x,.075,cz);
  }
  add(new THREE.BoxGeometry(25,.16,.22),curb,cx,.05,cz-6);
 }
 // Street-side electrical cabinets, hydrants and bins make the pavements feel lived in.
 const utility=material(0x52616a,.55,.35),binMat=material(0x285a55,.8),hydrantMat=material(0xc64b3c,.65);
 for(const [x,z] of [[-58,-9],[58,9],[-9,58],[9,-58],[-78,9],[78,-9]]){
  add(new THREE.BoxGeometry(.8,1.15,.55),utility,x,.58,z);
  const bin=add(new THREE.CylinderGeometry(.32,.36,.85,10),binMat,x+1.6,.43,z+1.2);
  add(new THREE.CylinderGeometry(.14,.16,.7,8),hydrantMat,x-1.4,.35,z+1.4);
 }
 // Roadside billboards and directional information at the city approaches.
 function billboard(x,z,rot,title,sub){
  const g=new THREE.Group();
  add(new THREE.BoxGeometry(12,4.4,.35),material(0x142b3d,.5,.25),0,5.3,0,g);
  add(new THREE.BoxGeometry(.22,5,.22),pole, -4.8,2.5,0,g);
  add(new THREE.BoxGeometry(.22,5,.22),pole, 4.8,2.5,0,g);
  const cv=document.createElement('canvas');cv.width=1024;cv.height=360;const ctx=cv.getContext('2d');
  ctx.fillStyle='#09233a';ctx.fillRect(0,0,1024,360);
  ctx.fillStyle='#37b8ee';ctx.font='900 90px Arial';ctx.textAlign='center';ctx.fillText(title,512,145);
  ctx.fillStyle='#ffffff';ctx.font='bold 42px Arial';ctx.fillText(sub,512,235);
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  const face=new THREE.Mesh(new THREE.PlaneGeometry(11.6,4.05),new THREE.MeshBasicMaterial({map:tex}));
  face.position.set(0,5.3,.2);g.add(face);g.position.set(x,0,z);g.rotation.y=rot;world.add(g);
 }
 billboard(-118,-2,Math.PI/2,'LX CITY','LIVE • WORK • EXPLORE');
 billboard(118,2,-Math.PI/2,'LXPHERE','TECHNOLOGY FOR TOMORROW');
 billboard(2,-118,0,'GHALI INTERNATIONAL','AIRPORT • DEPARTURES');
 // Decorative planted medians and low hedges add depth without blocking roads.
 const hedgeMat=material(0x356a43);
 for(const v of [-70,0,70]){
  for(let p=-100;p<=100;p+=20){
   if(Math.abs(p-v)<17)continue;
   add(new THREE.BoxGeometry(5,.72,1.2),hedgeMat,p,.36,v+5.1);
   add(new THREE.BoxGeometry(1.2,.72,5),hedgeMat,v+5.1,.36,p);
  }
 }
 // Boundary gates mark the transition from city streets to the wider landscape.
 function districtGate(x,z,rot,label){
  const g=new THREE.Group();
  add(new THREE.BoxGeometry(18,.7,1),material(0x1c3548,.42,.35),0,7,0,g);
  for(const sx of [-8.5,8.5])add(new THREE.BoxGeometry(.65,7,.8),material(0x344b58,.5,.4),sx,3.5,0,g);
  const cv=document.createElement('canvas');cv.width=1024;cv.height=160;const ctx=cv.getContext('2d');
  ctx.fillStyle='#12334a';ctx.fillRect(0,0,1024,160);ctx.fillStyle='#e7f5ff';ctx.font='900 68px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,512,82);
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  const face=new THREE.Mesh(new THREE.PlaneGeometry(17,2.6),new THREE.MeshBasicMaterial({map:tex}));
  face.position.set(0,7.05,.56);g.add(face);g.position.set(x,0,z);g.rotation.y=rot;world.add(g);
 }
 districtGate(0,-188,0,'WELCOME TO LX CITY');
 districtGate(0,188,Math.PI,'LX CITY • EAST GATE');
 // Cloud drift is deliberately subtle and paused with the game.
 const cloudClock=new THREE.Clock();
 function driftClouds(){
  requestAnimationFrame(driftClouds);
  if(document.hidden)return;
  const dt=Math.min(cloudClock.getDelta(),.05);
  for(const cloud of clouds){cloud.position.x+=cloud.userData.cloudSpeed*dt;if(cloud.position.x>205)cloud.position.x=-205}
 }
 requestAnimationFrame(driftClouds);
}


// LX GAME MILESTONE 2 — parking, street lighting and richer vehicle ambience.
// Uses the existing vehicle builder and day/night state; lightweight on mobile.
{
 const parkingCars=[];
 const parkingSlots=[
  [-88,-17,0x253c56,0],[-88,-11,0xc7cbd0,0],[-88,-5,0x9b3c32,0],
  [88,17,0x253c56,Math.PI],[88,11,0xc7cbd0,Math.PI],[88,5,0x9b3c32,Math.PI],
  [-17,88,0xb59a45,Math.PI/2],[ -11,88,0xe1e4e6,Math.PI/2],
  [17,-88,0x2e5f49,-Math.PI/2],[11,-88,0xd2d5d8,-Math.PI/2]
 ];
 parkingSlots.forEach(([x,z,color,rotation],i)=>{
  const vehicle=buildVehicle(x,z,color,i%3===0?'LX PARKED SUV':'LX PARKED SEDAN');
  vehicle.g.rotation.y=rotation;
  vehicle.g.userData.parked=true;
  parkingCars.push(vehicle.g);
 });
 // Distinct street lamps with warm pools of light, activated by the TIME control.
 const lxLampPosts=[],lxLampLights=[];
 const postMat=new THREE.MeshStandardMaterial({color:0x263746,metalness:.55,roughness:.5});
 const lampMat=new THREE.MeshStandardMaterial({color:0xffe4a8,emissive:0xffc76a,emissiveIntensity:.0,roughness:.3});
 const lampPoints=[[-92,-20],[-92,20],[92,-20],[92,20],[-20,-92],[20,-92],[-20,92],[20,92],[-70,0],[70,0],[0,-70],[0,70]];
 lampPoints.forEach(([x,z])=>{
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.14,6.3,8),postMat);
  pole.position.set(x,3.15,z);scene.add(pole);lxLampPosts.push(pole);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.28,10,8),lampMat.clone());
  head.position.set(x,6.35,z);scene.add(head);
  const light=new THREE.PointLight(0xffd99a,0,17,2);
  light.position.set(x,5.95,z);light.castShadow=false;scene.add(light);lxLampLights.push({light,head});
 });
 function lxApplyNightLighting(){
  const on=!!night;
  lxLampLights.forEach(({light,head})=>{
   light.intensity=on?(isSmallDevice?1.05:1.45):0;
   head.material.emissiveIntensity=on?1.25:0;
  });
  parkingCars.forEach(g=>g.traverse(o=>{
   if(!o.isMesh||!o.material||!o.material.emissive)return;
   if(o.material.color&&o.material.color.getHex()===0xfff0c6)o.material.emissiveIntensity=on?1.6:.55;
  }));
 }
 // Keep added street lights in sync with the existing day/night button.
 const lxOriginalDayToggle=document.querySelector('#dayToggle');
 if(lxOriginalDayToggle){
  lxOriginalDayToggle.addEventListener('click',()=>setTimeout(lxApplyNightLighting,0));
 }
 lxApplyNightLighting();
}

/* LX VEHICLE PRESENTATION: visible headlamps and tail lamps on all road vehicles. */
{
 const head=new THREE.MeshStandardMaterial({color:0xfff2ce,emissive:0xffd98a,emissiveIntensity:.12,roughness:.25});
 const tail=new THREE.MeshStandardMaterial({color:0xb51e27,emissive:0xff1d28,emissiveIntensity:.2,roughness:.3});
 function lamps(group){
  for(const side of [-1,1]){
   const a=new THREE.Mesh(new THREE.BoxGeometry(.38,.18,.07),head);
   a.position.set(side*.69,.92,2.18);group.add(a);
   const b=new THREE.Mesh(new THREE.BoxGeometry(.34,.2,.07),tail);
   b.position.set(side*.69,.91,-2.18);group.add(b);
  }
 }
 vehicles.forEach(v=>lamps(v.g));
 traffic.forEach(t=>lamps(t.g));
 const parkedSlots=[
  [-88,-17,0x253c56,0],[-88,-11,0xc7cbd0,0],[-88,-5,0x9b3c32,0],
  [88,17,0x253c56,Math.PI],[88,11,0xc7cbd0,Math.PI],[88,5,0x9b3c32,Math.PI],
  [-17,88,0xb59a45,Math.PI/2],[17,-88,0x2e5f49,-Math.PI/2]
 ];
 parkedSlots.forEach(([x,z,color,rotation],i)=>{
  const parked=buildVehicle(x,z,color,i%3===0?'LX PARKED SUV':'LX PARKED SEDAN');
  parked.g.rotation.y=rotation;parked.g.name='LX PARKED CITY VEHICLE';lamps(parked.g);
 });
 function lxVehicleNight(){
  head.emissiveIntensity=night?1.7:.12;
  tail.emissiveIntensity=night?.85:.2;
 }
 document.querySelector('#dayToggle').addEventListener('click',()=>lxVehicleNight());
 lxVehicleNight();
}


// LX CITY MEGA WORLD EXPANSION — flyover, underpass, stadium, hotel life and dancers.
{
 const steel=new THREE.MeshStandardMaterial({color:0x526573,metalness:.62,roughness:.38});
 const concrete=new THREE.MeshStandardMaterial({color:0x9ca5a8,roughness:.9});
 const roadMat=new THREE.MeshStandardMaterial({color:0x252b31,roughness:.96});
 const lineMat=new THREE.MeshStandardMaterial({color:0xf0e8d0,roughness:.9});
 const add=(geo,ma,x,y,z,parent=scene)=>{const m=new THREE.Mesh(geo,ma);m.position.set(x,y,z);m.castShadow=!isSmallDevice;m.receiveShadow=!isSmallDevice;parent.add(m);return m};
 // Elevated LX express flyover: deck, supports, safety barriers, lamps and access ramps.
 const fly=new THREE.Group();fly.name='LX EXPRESS FLYOVER';scene.add(fly);
 add(new THREE.BoxGeometry(164,.9,12),concrete,0,7.2,34,fly);
 add(new THREE.BoxGeometry(164,.12,11.5),roadMat,0,7.72,34,fly);
 for(let x=-76;x<=76;x+=12)add(new THREE.BoxGeometry(.12,.035,8),lineMat,x,7.81,34,fly);
 for(const side of [-1,1]){
  add(new THREE.BoxGeometry(164,.85,.35),steel,0,8.2,34+side*5.8,fly);
  for(let x=-78;x<=78;x+=13)add(new THREE.BoxGeometry(.16,1.05,.16),steel,x,8.55,34+side*5.8,fly);
  for(const x of [-58,-20,20,58])add(new THREE.BoxGeometry(2,7,2),concrete,x,3.5,34+side*2.5,fly);
 }
 // Sloped approach decks connect the elevated road to ground level.
 for(const side of [-1,1]){
  const ramp=add(new THREE.BoxGeometry(48,.65,10),concrete,side*106,3.75,34,fly);
  ramp.rotation.z=side===-1?-.075:.075;
  const rampRoad=add(new THREE.BoxGeometry(47,.1,9),roadMat,side*106,4.13,34,fly);
  rampRoad.rotation.z=side===-1?-.075:.075;
 }
 for(let x=-70;x<=70;x+=35){
  const lamp=add(new THREE.CylinderGeometry(.07,.1,4,7),steel,x,9.7,28,fly);
  add(new THREE.SphereGeometry(.2,8,6),new THREE.MeshBasicMaterial({color:0xffe4a7}),x,11.75,28,fly);
 }
 // Underpass on the north-south boulevard with a clear drive-through opening.
 const tunnel=new THREE.Group();tunnel.name='LX CENTRAL UNDERPASS';scene.add(tunnel);
 add(new THREE.BoxGeometry(17,1.1,64),concrete,35,7.2,0,tunnel);
 add(new THREE.BoxGeometry(1.1,7,64),concrete,26.95,3.5,0,tunnel);
 add(new THREE.BoxGeometry(1.1,7,64),concrete,43.05,3.5,0,tunnel);
 add(new THREE.BoxGeometry(1.2,1,64),steel,35,7.8,0,tunnel);
 add(new THREE.BoxGeometry(15,.14,62),roadMat,35,-.12,0,tunnel);
 for(const z of [-25,-15,-5,5,15,25])add(new THREE.BoxGeometry(.14,.035,4),lineMat,35,-.02,z,tunnel);
 // Tunnel mouth lighting and visible direction signs.
 for(const z of [-29,29]){
  add(new THREE.BoxGeometry(15,1.5,.5),steel,35,6.1,z,tunnel);
  const cv=document.createElement('canvas');cv.width=512;cv.height=128;const c=cv.getContext('2d');
  c.fillStyle='#082943';c.fillRect(0,0,512,128);c.fillStyle='#fff';c.font='bold 52px Arial';c.textAlign='center';c.fillText('LX UNDERPASS',256,82);
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(13,1.25),new THREE.MeshBasicMaterial({map:tex}));sign.position.set(35,6.1,z+(z>0?-.27:.27));if(z<0)sign.rotation.y=Math.PI;tunnel.add(sign);
  for(const x of [30,35,40]){const bulb=add(new THREE.SphereGeometry(.22,8,6),new THREE.MeshBasicMaterial({color:0xffe1a3}),x,5.8,z>0?z-1:z+1,tunnel)}
 }
 // Stadium upgrade: pitch, running track, floodlight masts and visible grandstands.
 const stadium=new THREE.Group();stadium.name='LX INTERNATIONAL STADIUM';scene.add(stadium);
 const pitchMat=new THREE.MeshStandardMaterial({color:0x287b43,roughness:1});
 add(new THREE.CylinderGeometry(27,27,.25,64),new THREE.MeshStandardMaterial({color:0x8d493d,roughness:1}),0,.12,103,stadium);
 add(new THREE.CylinderGeometry(22,22,.28,64),pitchMat,0,.28,103,stadium);
 add(new THREE.BoxGeometry(34,.05,19),new THREE.MeshStandardMaterial({color:0x3b9850}),0,.45,103,stadium);
 for(const x of [-17,17])add(new THREE.BoxGeometry(.12,.07,19),lineMat,x,.49,103,stadium);
 add(new THREE.BoxGeometry(34,.07,.12),lineMat,0,.49,93.5,stadium);
 add(new THREE.BoxGeometry(34,.07,.12),lineMat,0,.49,112.5,stadium);
 add(new THREE.CircleGeometry(3.2,32),lineMat,0,.5,103,stadium).rotation.x=-Math.PI/2;
 for(const side of [-1,1]){
  const stand=add(new THREE.BoxGeometry(46,5,8),concrete,side*31,2.5,103,stadium);
  for(let row=0;row<5;row++)add(new THREE.BoxGeometry(46,.22,1.25),steel,side*31,.7+row*.85,99+row*1.3,stadium);
  for(let x=-20;x<=20;x+=8)add(new THREE.BoxGeometry(.18,5.5,.18),steel,side*31+x,2.75,103,stadium);
  const roof=add(new THREE.BoxGeometry(49,.7,10),steel,side*31,6.2,103,stadium);roof.rotation.z=side*.035;
 }
 for(const [x,z] of [[-53,73],[53,73],[-53,133],[53,133]]){
  add(new THREE.CylinderGeometry(.22,.34,24,8),steel,x,12,z,stadium);
  const bar=add(new THREE.BoxGeometry(7,.45,.55),steel,x,24,z,stadium);
  for(let i=-2;i<=2;i++)add(new THREE.SphereGeometry(.34,8,6),new THREE.MeshBasicMaterial({color:0xfff2d0}),x+i*1.2,23.7,z,stadium);
 }
 // Hotel frontage: glass entrance canopy, illuminated windows and welcoming porte-cochere.
 const hotel=new THREE.Group();hotel.name='LX GRAND HOTEL ENTRANCE';scene.add(hotel);
 add(new THREE.BoxGeometry(25,.35,8),steel,0,.35,-55,hotel);
 add(new THREE.BoxGeometry(24,.22,7),new THREE.MeshStandardMaterial({color:0x263f50,metalness:.4,roughness:.3}),0,3.7,-55,hotel);
 for(const x of [-11,11])add(new THREE.CylinderGeometry(.22,.28,3.3,10),steel,x,1.8,-55,hotel);
 for(let x=-9;x<=9;x+=3){
  add(new THREE.BoxGeometry(1.8,2.3,.12),new THREE.MeshStandardMaterial({color:0x79b5cc,metalness:.35,roughness:.2,emissive:0x173c50}),x,2,-59,hotel);
  add(new THREE.BoxGeometry(.12,2.7,.12),steel,x,2,-59.1,hotel);
 }
 const hotelSign=document.createElement('canvas');hotelSign.width=768;hotelSign.height=160;const hc=hotelSign.getContext('2d');
 hc.fillStyle='#09243a';hc.fillRect(0,0,768,160);hc.fillStyle='#f4d59a';hc.font='bold 72px Arial';hc.textAlign='center';hc.fillText('LX GRAND HOTEL',384,105);
 const htex=new THREE.CanvasTexture(hotelSign);htex.colorSpace=THREE.SRGBColorSpace;
 const hmesh=new THREE.Mesh(new THREE.PlaneGeometry(17,3.5),new THREE.MeshBasicMaterial({map:htex}));hmesh.position.set(0,5.8,-52);hotel.add(hmesh);
 // City plaza dancers: articulated people dance continuously beside the hotel and stadium.
 const dancers=[];
 const skinTones=[0x8d5a42,0xc18a68,0x6e4938,0xe0b08d,0xa36b50];
 const outfits=[0x2769a7,0x9d3f52,0x315e48,0xd0a64d,0x4b4b75,0xe1e3e5];
 function makeDancer(x,z,index){
  const g=new THREE.Group(),shirt=new THREE.MeshStandardMaterial({color:outfits[index%outfits.length],roughness:.75}),skin=new THREE.MeshStandardMaterial({color:skinTones[index%skinTones.length],roughness:.9}),pants=new THREE.MeshStandardMaterial({color:index%2?0x242c38:0x3c4650,roughness:.9});
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.27,.55,5,9),shirt);torso.position.y=1.28;g.add(torso);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),skin);head.position.y=1.95;g.add(head);
  const arms=[],legs=[];
  for(const side of [-1,1]){
   const arm=new THREE.Group();arm.position.set(side*.34,1.65,0);g.add(arm);
   const upper=new THREE.Mesh(new THREE.CapsuleGeometry(.09,.43,4,7),shirt);upper.position.y=-.27;arm.add(upper);
   const hand=new THREE.Mesh(new THREE.SphereGeometry(.085,8,6),skin);hand.position.y=-.55;arm.add(hand);arms.push({arm,side});
   const leg=new THREE.Group();leg.position.set(side*.14,.95,0);g.add(leg);
   const thigh=new THREE.Mesh(new THREE.CapsuleGeometry(.115,.48,4,7),pants);thigh.position.y=-.28;leg.add(thigh);
   const shoe=new THREE.Mesh(new THREE.BoxGeometry(.23,.12,.35),steel);shoe.position.set(0,-.56,.08);leg.add(shoe);legs.push({leg,side});
  }
  g.position.set(x,0,z);g.userData.dancePhase=index*.83;scene.add(g);dancers.push({g,arms,legs,index});
 }
 for(let i=0;i<12;i++)makeDancer(-13+(i%6)*5,-43+Math.floor(i/6)*4,i);
 for(let i=0;i<8;i++)makeDancer(-13+(i%4)*8,132+Math.floor(i/4)*4,i+12);
 window.lxCityDancers=dancers;
 const danceClock=new THREE.Clock();
 function animateLXCityLife(){
  requestAnimationFrame(animateLXCityLife);
  if(window.lxRealDancersInstalled)return;
  if(document.hidden||document.querySelector('#creator')?.style.display!=='none')return;
  const dt=Math.min(danceClock.getDelta(),.05),t=performance.now()*.001;
  dancers.forEach(({g,arms,legs,index})=>{
   const p=t*2.4+g.userData.dancePhase;
   arms.forEach(({arm,side})=>{arm.rotation.z=side*(.65+Math.sin(p*1.3)*.48);arm.rotation.x=Math.sin(p)*.35});
   legs.forEach(({leg,side})=>{leg.rotation.x=Math.sin(p*1.7+side)*.48});
   g.rotation.y=Math.sin(p*.5)*.22;g.position.y=Math.abs(Math.sin(p*1.7))*.07;
  });
 }
 requestAnimationFrame(animateLXCityLife);
 // Doors already belong to every generated home and detailed building; add visible steps.
 lxDoorBlocks.forEach(block=>{
  if(!block.door||block.userData?.stepAdded)return;
  const step=new THREE.Mesh(new THREE.BoxGeometry(3.1,.22,1.15),concrete);
  step.position.set(block.x,.11,block.z+block.d/2+1.05);step.receiveShadow=!isSmallDevice;scene.add(step);
 });
}


// LX REAL HUMAN CITY POPULATION — use the same textured, rigged human assets
// for the plaza dancers as for the player and pedestrians. The model pack
// contains genuine skinned humanoid meshes with face, hair, clothing and clips.
{
 const installRealDancers=()=>{
  if(!window.lxHumanModels||!window.lxMakeHuman||!window.lxCityDancers)return false;
  const entries=window.lxHumanModels.filter(m=>/casual|business|runner|doctor/i.test(m.name));
  if(!entries.length)return false;
  window.lxRealDancersInstalled=true;
  const dancerMixers=[];
  window.lxCityDancers.forEach((d,i)=>{
   const entry=entries[i%entries.length];
   const human=window.lxMakeHuman(entry,.96+(i%3)*.025);
   human.name='LX REAL DANCER • '+entry.name;
   d.g.clear();
   d.g.add(human);
   const mixer=new THREE.AnimationMixer(human);
   const dance=entry.clips.find(c=>/walk|run/i.test(c.name))||entry.clips[0];
   if(dance)mixer.clipAction(dance).play();
   dancerMixers.push({mixer,g:d.g,phase:i*.71});
  });
  const clock=new THREE.Clock();
  function updateRealDancers(){
   requestAnimationFrame(updateRealDancers);
   if(document.hidden||document.querySelector('#creator')?.style.display!=='none')return;
   const dt=Math.min(clock.getDelta(),.05),t=performance.now()*.001;
   dancerMixers.forEach(({mixer,g,phase})=>{
    mixer.update(dt);
    // A rhythmic sway and bounce layers over the rigged human dance-step motion.
    const beat=t*2.8+phase;
    g.rotation.y=Math.sin(beat*.7)*.3;
    g.position.y=Math.abs(Math.sin(beat*1.5))*.12;
   });
  }
  requestAnimationFrame(updateRealDancers);
  const badge=document.createElement('div');
  badge.textContent='';
  badge.style.cssText='position:fixed;top:108px;left:50%;transform:translateX(-50%);z-index:18;padding:7px 12px;border-radius:18px;background:#071b2ddd;color:#eaf7ff;border:1px solid #70cfff66;font:700 10px Arial;letter-spacing:1px;pointer-events:none';
  badge.remove();
  return true;
 };
 if(!installRealDancers()){
  const wait=setInterval(()=>{if(installRealDancers())clearInterval(wait)},500);
  setTimeout(()=>clearInterval(wait),30000);
 }
}


/* LX GAME MILESTONE 13 — mobile city phone, live clock and dynamic weather.
   This layer is intentionally additive: it does not replace existing controls. */
{
 const style=document.createElement('style');
 style.textContent=`
 #lxPhoneButton{position:fixed;right:16px;top:116px;z-index:45;width:54px;height:54px;border-radius:17px;border:1px solid #78cfff88;background:linear-gradient(145deg,#123b59,#071827);color:#fff;font:900 19px Arial;box-shadow:0 8px 25px #0006}
 #lxPhonePanel{position:fixed;right:14px;top:178px;z-index:45;width:min(290px,calc(100vw - 28px));padding:17px;border:1px solid #70cfff77;border-radius:18px;background:linear-gradient(160deg,#102b40f5,#071522f5);color:#eaf7ff;font:13px Arial;box-shadow:0 18px 50px #0009;display:none}
 #lxPhonePanel h3{font-size:18px;letter-spacing:2px;margin:0 0 4px}#lxPhonePanel small{color:#8db8d2;letter-spacing:1px}
 #lxPhoneClock{font-size:26px;font-weight:800;margin:13px 0 3px;font-variant-numeric:tabular-nums}
 #lxPhoneWeather{padding:10px;margin:10px 0;border-radius:10px;background:#ffffff12}
 #lxPhonePanel .lx-phone-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
 #lxPhonePanel button{border:1px solid #6dbce866;border-radius:9px;padding:11px 7px;background:#164466;color:white;font-weight:800;font-size:11px}
 #lxPhonePanel button:active,#lxPhoneButton:active{transform:scale(.97)}
 #lxWeatherBadge{position:fixed;left:14px;top:116px;z-index:20;padding:7px 10px;border:1px solid #ffffff44;border-radius:20px;background:#071827bb;color:#eaf7ff;font:700 10px Arial;letter-spacing:1px;pointer-events:none}
 @media(max-width:420px){#lxPhoneButton{top:164px}#lxPhonePanel{top:224px}#lxWeatherBadge{top:164px}}
 `;
 document.head.appendChild(style);
 const phone=document.createElement('button');phone.id='lxPhoneButton';phone.type='button';phone.textContent='▣';phone.setAttribute('aria-label','Open LX phone');phone.title='LX City Phone';
 const panel=document.createElement('section');panel.id='lxPhonePanel';panel.innerHTML='<h3>LX PHONE</h3><small>YOUR CITY • YOUR LIFE</small><div id="lxPhoneClock">--:--</div><small id="lxPhoneDate"></small><div id="lxPhoneWeather">WEATHER: CLEAR</div><div class="lx-phone-grid"><button data-action="map">CITY MAP</button><button data-action="time">CHANGE TIME</button><button data-action="weather">WEATHER</button><button data-action="save">SAVE GAME</button><button data-action="jobs">JOBS & SHOP</button><button data-action="close">CLOSE PHONE</button></div>';
 document.body.append(phone,panel);
 phone.addEventListener('click',()=>{panel.style.display=panel.style.display==='block'?'none':'block'});
 panel.addEventListener('click',e=>{
  const b=e.target.closest('button[data-action]');if(!b)return;
  const action=b.dataset.action;
  if(action==='close')panel.style.display='none';
  if(action==='map'){document.querySelector('#mapToggle')?.click();panel.style.display='none'}
  if(action==='time'){document.querySelector('#dayToggle')?.click()}
  if(action==='weather')cycleWeather();
  if(action==='save'){document.querySelector('#saveGame')?.click();showToast('GAME SAVE REQUESTED')}
  if(action==='jobs'){
   const target=[...document.querySelectorAll('button')].find(x=>/jobs\s*&\s*shop|jobs|property/i.test(x.textContent||''));
   if(target)target.click();else showToast('Explore the city to find work and services.');
   panel.style.display='none';
  }
 });
 const badge=document.createElement('div');badge.id='lxWeatherBadge';badge.textContent='LX CITY • CLEAR';document.body.appendChild(badge);
 const rainCount=isSmallDevice?180:520;
 const rainPositions=new Float32Array(rainCount*3);
 for(let i=0;i<rainCount;i++){rainPositions[i*3]=(Math.random()-.5)*75;rainPositions[i*3+1]=Math.random()*35;rainPositions[i*3+2]=(Math.random()-.5)*75}
 const rainGeometry=new THREE.BufferGeometry();rainGeometry.setAttribute('position',new THREE.BufferAttribute(rainPositions,3));
 const rainMaterial=new THREE.PointsMaterial({color:0xa8d9f5,size:isSmallDevice?.075:.11,transparent:true,opacity:.0,depthWrite:false});
 const rain=new THREE.Points(rainGeometry,rainMaterial);rain.frustumCulled=false;scene.add(rain);
 const weatherModes=['CLEAR','CLOUDY','RAIN'];let weatherIndex=0;
 const weatherColors=[0x91b6c9,0x71899a,0x526a7d];
 function showToast(message){
  const el=document.querySelector('#toast');
  if(el){el.textContent=message;el.style.display='block';clearTimeout(el._lxTimer);el._lxTimer=setTimeout(()=>el.style.display='none',2300)}
 }
 function cycleWeather(){weatherIndex=(weatherIndex+1)%weatherModes.length;applyWeather();showToast('WEATHER: '+weatherModes[weatherIndex])}
 function applyWeather(){
  const mode=weatherModes[weatherIndex],rainy=mode==='RAIN';
  rainMaterial.opacity=rainy?.78:0;rain.visible=rainy;
  if(scene.fog&&scene.fog.color)scene.fog.color.setHex(weatherColors[weatherIndex]);
  if(scene.background&&scene.background.isColor)scene.background.setHex(weatherColors[weatherIndex]);
  badge.textContent='LX CITY • '+mode;
  const w=document.querySelector('#lxPhoneWeather');if(w)w.textContent='WEATHER: '+mode+(rainy?' • RAINFALL ACTIVE':'');
 }
 function updatePhoneClock(){
  const now=new Date(),clock=document.querySelector('#lxPhoneClock'),date=document.querySelector('#lxPhoneDate');
  if(clock)clock.textContent=now.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
  if(date)date.textContent=now.toLocaleDateString([], {weekday:'long',day:'numeric',month:'long'});
 }
 updatePhoneClock();setInterval(updatePhoneClock,1000);applyWeather();
 let lastRain=0;
 function animateLXWeather(now){
  requestAnimationFrame(animateLXWeather);
  if(!rain.visible||document.hidden)return;
  const dt=Math.min((now-lastRain)/1000||.016,.05);lastRain=now;
  rain.position.copy(camera.position);
  const p=rainGeometry.attributes.position;
  for(let i=0;i<rainCount;i++){
   let y=p.getY(i)-dt*23;
   if(y< -3){y=30+Math.random()*8;p.setX(i,(Math.random()-.5)*75);p.setZ(i,(Math.random()-.5)*75)}
   p.setY(i,y);
  }
  p.needsUpdate=true;
 }
 requestAnimationFrame(animateLXWeather);
}


/* LX WORLD EXPANSION 14 — a fictional Gulf-inspired megacity.
   Inspired by public urban-mobility patterns, not a copy of Dubai.
   All additions are procedural and use the existing Three.js scene. */
{
 const world=new THREE.Group();world.name='LX MEGACITY EXPANSION';scene.add(world);
 const M=(c,r=.85,metal=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:metal});
 const asphalt=M(0x242b32,.98),concrete2=M(0x9ba5a8),sidewalk=M(0xb9b9ae),sand=M(0xc6ad82),glass=M(0x47758b,.24,.55),steel2=M(0x354956,.42,.65),roadLine=M(0xe9e3d1),green=M(0x426f43);
 const add=(geo,ma,x,y,z,parent=world)=>{const o=new THREE.Mesh(geo,ma);o.position.set(x,y,z);o.castShadow=!isSmallDevice;o.receiveShadow=!isSmallDevice;parent.add(o);return o};
 const road=(x,z,w,d,rotation=0)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotation;world.add(g);add(new THREE.BoxGeometry(w,.18,d),asphalt,0,-.12,0,g);add(new THREE.BoxGeometry(w,.12,.22),roadLine,0,-.015,-d*.36,g);add(new THREE.BoxGeometry(w,.12,.22),roadLine,0,-.015,d*.36,g);for(let p=-w/2+5;p<w/2;p+=12)add(new THREE.BoxGeometry(5,.035,.16),roadLine,p,-.015,0,g);return g};
 const sidewalkStrip=(x,z,w,d)=>add(new THREE.BoxGeometry(w,.24,d),sidewalk,x,-.08,z);
 // Expand the playable terrain far beyond the starter downtown.
 const outerTerrain=add(new THREE.PlaneGeometry(2400,2400),sand,0,-.43,0);outerTerrain.rotation.x=-Math.PI/2;
 // Outer arterial grid with service roads, landscaped medians and wide sidewalks.
 const arterial=[-560,-420,-280,280,420,560];
 arterial.forEach(v=>{road(0,v,1180,24);road(v,0,24,1180);sidewalkStrip(0,v+17,1180,5);sidewalkStrip(0,v-17,1180,5);sidewalkStrip(v+17,0,5,1180);sidewalkStrip(v-17,0,5,1180)});
 // Main ring road with four broad curved sections and a central planted median.
 const ring=new THREE.Group();ring.name='LX OUTER RING EXPRESSWAY';world.add(ring);
 const ringR=470,ringW=28;
 for(let i=0;i<96;i++){const a=i/96*Math.PI*2,b=(i+1)/96*Math.PI*2,mid=(a+b)/2,len=ringR*2*Math.sin((b-a)/2);const seg=add(new THREE.BoxGeometry(len,.22,ringW),asphalt,ringR*Math.cos(mid),.04,ringR*Math.sin(mid),ring);seg.rotation.y=-mid;}
 for(let i=0;i<96;i++){const a=i/96*Math.PI*2;add(new THREE.BoxGeometry(3,.08,1.1),roadLine,ringR*Math.cos(a),.2,ringR*Math.sin(a),ring).rotation.y=-a;}
 // Signature elevated highway interchange: ramps, piers, barriers and lit gantries.
 const interchange=new THREE.Group();interchange.name='LX MULTI-LEVEL INTERCHANGE';world.add(interchange);
 for(let lane=0;lane<2;lane++){
  const z=-185+lane*18;
  add(new THREE.BoxGeometry(520,.9,9),concrete2,0,8+lane*3,z,interchange);
  add(new THREE.BoxGeometry(520,.16,8.5),asphalt,0,8.52+lane*3,z,interchange);
  for(let x=-245;x<=245;x+=18)add(new THREE.BoxGeometry(7,.04,.16),roadLine,x,8.64+lane*3,z,interchange);
  for(const side of [-1,1])add(new THREE.BoxGeometry(520,.85,.28),steel2,0,9+lane*3,z+side*4.5,interchange);
  for(let x=-220;x<=220;x+=55)add(new THREE.BoxGeometry(2,8+lane*3,2),concrete2,x,4+lane*1.5,z,interchange);
 }
 for(const side of [-1,1]){const ramp=add(new THREE.BoxGeometry(160,.7,9),concrete2,side*260,5,-145,interchange);ramp.rotation.z=side*.09;const deck=add(new THREE.BoxGeometry(158,.13,8.5),asphalt,side*260,5.4,-145,interchange);deck.rotation.z=side*.09;}
 // Canal and marina basin with quays, promenades, bridges and berths.
 const waterMat=new THREE.MeshStandardMaterial({color:0x247e9b,roughness:.2,metalness:.24,transparent:true,opacity:.94});
 add(new THREE.BoxGeometry(700,.5,100),waterMat,260,-.18,280);
 for(const side of [-1,1]){
  add(new THREE.BoxGeometry(710,.55,13),concrete2,260,.08,280+side*58);
  add(new THREE.BoxGeometry(700,.15,7),sidewalk,260,.4,280+side*69);
  for(let x=-70;x<=590;x+=28){
   add(new THREE.BoxGeometry(2.8,.45,3.5),steel2,x,.7,280+side*53);
   add(new THREE.CylinderGeometry(.16,.22,5,8),steel2,x,.4,280+side*47);
  }
 }
 for(const x of [80,250,420]){add(new THREE.BoxGeometry(16,1.2,125),concrete2,x,3.2,280);for(const side of [-1,1])add(new THREE.BoxGeometry(1,2,125),steel2,x+side*8,4,280)}
 // A second beachfront district and artificial island crescent.
 add(new THREE.BoxGeometry(760,.3,150),waterMat,-420,-.22,-360);
 for(let i=0;i<9;i++){const a=Math.PI*.12+i/8*Math.PI*.76,x=-420+Math.cos(a)*300,z=-360+Math.sin(a)*72;add(new THREE.CylinderGeometry(28,32,1.2,20),sand,x,.1,z);add(new THREE.CylinderGeometry(18,22,1.4,20),green,x,.75,z);}
 // District skyline generator: varied towers, podiums, balconies and rooftop plant.
 function tower(x,z,w,d,h,kind=0){
  const g=new THREE.Group();g.position.set(x,0,z);world.add(g);
  const bodyMat=kind===0?glass:M(kind===1?0xc8b99f:kind===2?0x9aabb2:0x526c7c,.52,.2);
  add(new THREE.BoxGeometry(w,h,d),bodyMat,0,h/2,0,g);
  add(new THREE.BoxGeometry(w+2,1,d+2),steel2,0,1,0,g);
  for(let y=4;y<h-2;y+=4){
   add(new THREE.BoxGeometry(w+.18,.12,d+.18),steel2,0,y,0,g);
   for(let side of [-1,1])add(new THREE.BoxGeometry(.13,3.1,.2),M(0xb6d2df,.3,.55),side*(w/2+.04),y+1.7,0,g);
  }
  if(kind===0){for(let side of [-1,1])for(let y=5;y<h-3;y+=7)add(new THREE.BoxGeometry(w*.85,.12,1.2),steel2,0,y,side*(d/2+.35),g)}
  add(new THREE.BoxGeometry(w*.55,.7,d*.55),steel2,0,h+.35,0,g);
  if(h>75){const spire=add(new THREE.CylinderGeometry(.12,.65,Math.min(24,h*.18),8),steel2,0,h+12,0,g);add(new THREE.SphereGeometry(.8,10,8),M(0xffd58a,.25,.4),0,h+24,0,g)}
  return g;
 }
 // Financial centre: tall glass towers and dense office podiums.
 for(let i=0;i<18;i++){const x=-180+(i%6)*42,z=-520+Math.floor(i/6)*48; tower(x,z,18+(i%3)*5,18+(i%2)*5,55+(i*17)%125,i%4)}
 // Marina skyline around the waterfront.
 for(let i=0;i<20;i++){const x=30+(i%5)*42,z=190+Math.floor(i/5)*34;tower(x,z,17+(i%2)*5,18,48+(i*13)%92,i%3)}
 // Residential suburbs: mid-rise apartments, villas, compounds and courtyards.
 for(let i=0;i<72;i++){
  const x=-570+(i%12)*92,z=40+Math.floor(i/12)*82;
  if(Math.abs(x)<150&&Math.abs(z)<160)continue;
  if(i%4===0){
   const villa=add(new THREE.BoxGeometry(24,7,22),M(0xd4c3a7),x,3.5,z);
   add(new THREE.BoxGeometry(25,1,23),M(0x806d59),x,7.5,z);
   add(new THREE.BoxGeometry(8,5,.4),glass,x,3,z+11.3);
   add(new THREE.BoxGeometry(5,2,4),M(0x8b5d3b),x,1,z+13);
   for(const dx of [-15,15])add(new THREE.CylinderGeometry(.22,.3,3,7),M(0x775438),x+dx,1.5,z+13);
  }else tower(x,z,22,18,13+(i%5)*5,1+i%3);
 }
 // Industrial port, logistics yards, container stacks and cranes.
 for(let i=0;i<7;i++){
  const x=470+(i%4)*45,z=-380+Math.floor(i/4)*65;
  add(new THREE.BoxGeometry(38,13,48),M(0x9b9b91),x,6.5,z);
  for(let c=0;c<5;c++)add(new THREE.BoxGeometry(7,2.6,13),M([0x9c4938,0x315b79,0xb18b43,0x486c58][(i+c)%4]),x-14+c*7,1.4,z+29);
  const crane=new THREE.Group();crane.position.set(x+25,0,z);world.add(crane);
  add(new THREE.BoxGeometry(1,28,1),steel2,0,14,0,crane);add(new THREE.BoxGeometry(22,1,1),steel2,10,28,0,crane);add(new THREE.BoxGeometry(1,18,1),steel2,20,19,0,crane);
 }
 // Airport district: terminal, control tower, apron, taxiways and parallel runways.
 const airport=new THREE.Group();airport.name='LX INTERNATIONAL AIRPORT';airport.position.set(-720,0,390);world.add(airport);
 add(new THREE.BoxGeometry(250,2,74),M(0xd8dfe0,.55),0,1,0,airport);
 add(new THREE.BoxGeometry(220,13,35),glass,0,8,-8,airport);
 for(let x=-100;x<=100;x+=20)add(new THREE.BoxGeometry(2,9,36),steel2,x,8,-8,airport);
 add(new THREE.BoxGeometry(36,4,26),M(0xe0e3df),-70,17,-10,airport);
 add(new THREE.CylinderGeometry(3,5,58,14),M(0xd9dfe1),-120,29,18,airport);
 add(new THREE.CylinderGeometry(8,8,2,16),M(0x4f7287),-120,57,18,airport);
 add(new THREE.BoxGeometry(560,.3,42),asphalt,0,.1,105,airport);
 add(new THREE.BoxGeometry(560,.3,42),asphalt,0,.1,165,airport);
 for(let x=-270;x<280;x+=18){add(new THREE.BoxGeometry(9,.04,.18),roadLine,x,.3,105,airport);add(new THREE.BoxGeometry(9,.04,.18),roadLine,x,.3,165,airport)}
 // Metro/monorail corridors, station platforms and bus interchange hubs.
 function transitLine(points,color,name){
  const route=new THREE.Group();route.name=name;world.add(route);
  for(let i=0;i<points.length-1;i++){
   const [x1,z1]=points[i],[x2,z2]=points[i+1],dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz),angle=Math.atan2(dx,dz);
   const deck=add(new THREE.BoxGeometry(6,.65,len),concrete2,(x1+x2)/2,7,(z1+z2)/2,route);deck.rotation.y=angle;
   const rail=add(new THREE.BoxGeometry(2.2,.3,len),M(color,.35,.35),(x1+x2)/2,7.55,(z1+z2)/2,route);rail.rotation.y=angle;
   for(const t of [0,.5,1]){const x=x1+dx*t,z=z1+dz*t;add(new THREE.BoxGeometry(1.2,7,1.2),steel2,x,3.5,z,route)}
  }
  points.forEach(([x,z],i)=>{const st=new THREE.Group();st.position.set(x,0,z);route.add(st);add(new THREE.BoxGeometry(28,1,13),steel2,0,8,0,st);add(new THREE.BoxGeometry(23,5,10),glass,0,11,0,st);add(new THREE.BoxGeometry(24,.4,11),M(color),0,13.8,0,st);for(const sx of [-1,1])add(new THREE.BoxGeometry(.5,3,10),steel2,sx*13,9.5,0,st)});
  return route;
 }
 transitLine([[-620,-90],[-400,-90],[-180,-90],[0,-90],[180,-90],[400,-90],[620,-90]],0xd84b43,'LX RED METRO LINE');
 transitLine([[-300,-560],[-300,-300],[-300,-90],[-300,160],[-300,420],[-300,560]],0x3e9b68,'LX GREEN METRO LINE');
 transitLine([[40,160],[160,210],[280,280],[410,350],[560,420]],0xe38b35,'LX COASTAL TRAM');
 // Roadside infrastructure: substations, distribution transformers, pylons and utility cabinets.
 const utility= new THREE.Group();utility.name='LX POWER AND UTILITIES';world.add(utility);
 for(let i=0;i<12;i++){
  const x=-520+(i%4)*340,z=-470+Math.floor(i/4)*450;
  add(new THREE.BoxGeometry(24,7,18),M(0x858f91),x,3.5,z,utility);
  for(let n=-1;n<=1;n++){add(new THREE.BoxGeometry(4,4,5),M(0x53636a,.55,.4),x+n*6,5.5,z+12,utility);add(new THREE.CylinderGeometry(.2,.2,5,8),steel2,x+n*6,8,z+12,utility)}
  add(new THREE.BoxGeometry(30,.4,24),steel2,x,7.2,z,utility);
 }
 for(let i=0;i<10;i++){
  const x=-580+i*125,z=-610;
  const pylon=new THREE.Group();pylon.position.set(x,0,z);utility.add(pylon);
  add(new THREE.CylinderGeometry(.3,.5,25,6),steel2,0,12.5,0,pylon);
  for(const y of [17,21]){add(new THREE.BoxGeometry(17,.35,.35),steel2,0,y,0,pylon);for(const side of [-1,1])add(new THREE.CylinderGeometry(.08,.08,3,6),M(0x9aa6aa),side*7,y-1.5,0,pylon)}
 }
 // Street lighting, smart signals, overhead signs, CCTV and bus shelters.
 const streetFurniture=new THREE.Group();streetFurniture.name='LX STREET FURNITURE';world.add(streetFurniture);
 for(let x=-560;x<=560;x+=70)for(const z of [-28,28]){
  const pole=add(new THREE.CylinderGeometry(.12,.2,8,8),steel2,x,4,z,streetFurniture);
  const arm=add(new THREE.BoxGeometry(3,.14,.14),steel2,x+1.3,7.8,z,streetFurniture);
  const lamp=add(new THREE.BoxGeometry(1.2,.25,.55),M(0xffe7ad,.3,.1),x+2.5,7.65,z,streetFurniture);
  lamp.material.emissive=new THREE.Color(0xffc66b);lamp.material.emissiveIntensity=.35;
 }
 for(let x=-560;x<=560;x+=140)for(const z of [-18,18]){
  add(new THREE.BoxGeometry(.3,5,.3),steel2,x,2.5,z,streetFurniture);
  add(new THREE.BoxGeometry(1.3,1,.35),M(0x23804f),x,5,z,streetFurniture);
  add(new THREE.BoxGeometry(1.1,.8,.15),M(0x202c35),x,5.1,z+.25,streetFurniture);
 }
 for(let x=-490;x<=490;x+=140){
  const shelter=new THREE.Group();shelter.position.set(x,0,34);streetFurniture.add(shelter);
  add(new THREE.BoxGeometry(9,.25,3.5),glass,0,3,0,shelter);for(const side of [-1,1])add(new THREE.BoxGeometry(.18,2.8,.18),steel2,side*4.2,1.4,0,shelter);
  add(new THREE.BoxGeometry(7,.5,1),M(0x2a5067),0,1,0,shelter);
 }
 // Landscaped parks, fountains, sports courts, playgrounds and palm-lined promenades.
 for(let p=0;p<10;p++){
  const x=-500+(p%5)*245,z=360+Math.floor(p/5)*145;
  add(new THREE.BoxGeometry(90,.35,70),green,x,.03,z);
  add(new THREE.CylinderGeometry(10,10,.5,32),waterMat,x,.35,z);
  add(new THREE.CylinderGeometry(.8,.8,7,12),M(0xd6e2e7),x,3.8,z);
  for(let i=0;i<20;i++){
   const tx=x+(Math.random()-.5)*78,tz=z+(Math.random()-.5)*58;
   const trunk=add(new THREE.CylinderGeometry(.35,.48,5,8),M(0x765538),tx,2.5,tz);
   const crown=add(new THREE.SphereGeometry(2.7,8,7),M(0x34734b),tx,6.2,tz);
  }
  add(new THREE.BoxGeometry(24,.4,13),M(0x3976a5),x+30,.25,z+20);
  add(new THREE.BoxGeometry(14,.4,9),M(0x9b6d43),x-30,.25,z-20);
 }
 // Pedestrian/cycling overpasses with accessible ramps at major crossings.
 for(let i=0;i<8;i++){
  const x=-490+i*140,z=0;
  add(new THREE.BoxGeometry(48,.65,4),concrete2,x,6,z);
  for(const side of [-1,1]){add(new THREE.BoxGeometry(48,.18,.18),steel2,x,7,z+side*1.8);const ramp=add(new THREE.BoxGeometry(22,.35,3),concrete2,x+side*32,3,z);ramp.rotation.z=side*.22}
  for(let n=-2;n<=2;n++)add(new THREE.BoxGeometry(.25,5,.25),steel2,x+n*10,2.5,z+2.4);
 }
 // Desert outskirts, rocky ridges and dunes make the world feel geographically larger.
 for(let i=0;i<55;i++){
  const x=(Math.random()-.5)*1900,z=(Math.random()-.5)*1900;
  if(Math.abs(x)<650&&Math.abs(z)<650)continue;
  const dune=add(new THREE.SphereGeometry(1,10,7),sand,x,-.2,z);
  dune.scale.set(18+Math.random()*45,3+Math.random()*8,14+Math.random()*34);
 }
 // Interactive city signage and district labels in the 3D environment.
 function sign(text,x,z,color=0x0d3551){
  const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#'+color.toString(16).padStart(6,'0');ctx.fillRect(0,0,512,128);ctx.fillStyle='#ffffff';ctx.font='bold 42px Arial';ctx.textAlign='center';ctx.fillText(text,256,80);
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(20,5),new THREE.MeshBasicMaterial({map:tex,transparent:true}));m.position.set(x,12,z);world.add(m);
 }
 [['FINANCIAL DISTRICT',-180,-430],['MARINA & WATERFRONT',300,190],['INTERNATIONAL AIRPORT',-720,340],['LOGISTICS & PORT',520,-340],['PALM COAST',-420,-260],['RESIDENTIAL GARDENS',-420,430]].forEach(a=>sign(a[0],a[1],a[2]));
 window.lxWorldExpansion={name:'LX Megacity',districts:6,metroLines:2,tramLines:1,utilities:true,airport:true,marina:true,highways:true};
}
