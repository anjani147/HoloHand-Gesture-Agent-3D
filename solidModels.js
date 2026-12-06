import * as THREE from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { buildSolidJet } from './solidJet.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), TAU=2*Math.PI;
export function buildSolidModel(id, parts, center){
 if(id==='jet') {const result=buildSolidJet(parts,center); for(const e of result.entries)e.outer=e.part===0; return result;}
 const root=new THREE.Group(),entries=[];
 const paint=0xb91c24, steel=0x9da5ad;
 for(const [i,p] of parts.entries()) for(const [j,inst] of p.instances.entries()){
  const group=new THREE.Group();
  const color=id==='radial'?[0x626b73,steel,0xbfc7cf,0x777e83,steel,0x353d45,0x92715c,0x697580][i]:id==='car'?[paint,0x304a5b,paint,paint,paint,paint,paint,0x252a30,0xe2efff,0x302b28,0x222222,steel,steel,0x8a7968,0x343b43,0x202126,steel][i]:[0xd1a198,0xc89991,0xd5aaa0,0xc38e85,0xe6c9b5,0xb98982,0xc4947d,0xb67c76,0xc5988c,0xc9aaa1,0xbb8276][i];
  const mat=new THREE.MeshStandardMaterial({color,metalness:id==='brain'?0:id==='car'?(i<9?.35:i===15?0:.65):.75,roughness:id==='brain'?.72:id==='car'&&i<8?.25:.42,side:THREE.DoubleSide});
  const mesh=(geo,pos=V(),m=mat)=>{const o=new THREE.Mesh(geo,m);o.position.copy(pos);group.add(o);return o;};
  const ball=(pos,sx,sy,sz,m=mat)=>{const o=mesh(new THREE.SphereGeometry(1,36,24),pos,m);o.scale.set(sx,sy,sz);return o;};
  const box=(pos,x,y,z,m=mat)=>mesh(new THREE.BoxGeometry(x,y,z),pos,m);
  const rod=(a,b,r,r2=r,m=mat,open=false)=>{const delta=b.clone().sub(a);const o=mesh(new THREE.CylinderGeometry(r2,r,delta.length(),32,1,open),a.clone().add(b).multiplyScalar(.5),m);o.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());return o;};
  const tor=(pos,r,t,axis=V(0,0,1),m=mat)=>{const o=mesh(new THREE.TorusGeometry(r,t,12,56),pos,m);o.quaternion.setFromUnitVectors(V(0,0,1),axis);return o;};
  const hull=()=>{const q=inst.cloud.p,pts=[];const stride=Math.max(1,Math.floor(q.length/3/1600));for(let k=0;k<q.length;k+=3*stride)pts.push(V(q[k],q[k+1],q[k+2]));if(pts.length>=4){try{mesh(new ConvexGeometry(pts));return;}catch{}}ball(V(...inst.anchor),.08,.08,.08);};
  if(id==='radial'){
   const a=j*TAU/9+Math.PI/2,d=V(Math.cos(a),Math.sin(a),0), at=r=>d.clone().multiplyScalar(r);
   if(i===0){ball(V(),.82,.82,.42);tor(V(),.82,.04);rod(V(0,0,.32),V(0,0,.47),.55);}
   else if(i===1){rod(at(.78),at(1.63),.19,.19,mat,true);for(let k=0;k<15;k++){const r=.8+k*.057;rod(at(r),at(r+.024),.26,.26,mat,true);}ball(at(1.68),.25,.15,.25).quaternion.setFromUnitVectors(V(0,1,0),d);}
   else if(i===2){rod(at(.87),at(1.09),.15);for(let k=0;k<3;k++)tor(at(1.03+k*.023),.15,.009,d);}
   else if(i===3){rod(at(.15),at(.93),.037);tor(at(.15),.085,.025);tor(at(.93),.07,.02);}
   else if(i===4){rod(V(0,0,-.65),V(0,0,.65),.14);rod(V(0,0,-.06),V(0,0,.06),.46);ball(V(.3,0,.12),.12,.12,.12);}
   else if(i===5){rod(V(0,0,-.66),V(0,0,-.54),.98);tor(V(0,0,-.6),.98,.05);rod(V(0,0,-1),V(0,0,-.6),.22);}
   else if(i===6){tor(V(0,0,.15),1.95,.09);for(let k=0;k<9;k++){const t=k*TAU/9;rod(V(1.55*Math.cos(t),1.55*Math.sin(t),.15),V(1.95*Math.cos(t),1.95*Math.sin(t),.15),.04);}}
   else {ball(V(0,0,.8),.58,.58,.34);rod(V(0,0,1.1),V(0,0,1.7),.2,.16);tor(V(0,0,.8),.58,.03);}
  } else if(id==='car'){
   const [x,y,z]=inst.anchor,sgn=z>=0?1:-1;
   if(i<=6 || i===8) hull();
   else if(i===7){box(V(-2.2,.78,0),.5,.045,1.5);for(const s of [-1,1])rod(V(-2.2,.45,s*.5),V(-2.2,.78,s*.5),.035);}
   else if(i===9){box(V(-.45,.28,z),.45,.12,.42);box(V(-.68,.52,z),.13,.5,.42).rotation.z=.18;}
   else if(i===10){tor(V(.05,.52,-.32),.14,.025,V(.84,-.54,0));rod(V(.05,.52,-.32),V(.17,.32,-.32),.025);}
   else if(i===11){box(V(1,.12,0),.9,.42,.7);box(V(1,.42,0),.5,.12,.5);for(let k=0;k<6;k++)rod(V(.7+k%3*.3,.28,k<3?.17:-.17),V(.7+k%3*.3,.48,k<3?.17:-.17),.07);}
   else if(i===12){rod(V(.5,-.05,0),V(-1.35,-.05,0),.06);ball(V(-1.35,-.05,0),.22,.18,.3);}
   else if(i===13){const curve=new THREE.CatmullRomCurve3([V(.5,-.1,.3),V(-.3,-.15,.32),V(-1.2,-.15,.35),V(-2.1,-.12,.35)]);mesh(new THREE.TubeGeometry(curve,32,.05,10,false));rod(V(-2,-.14,.35),V(-1.4,-.14,.35),.12);for(const zz of [.3,.55])rod(V(-2.35,-.1,zz),V(-2.15,-.1,zz),.09,.07,mat,true);}
   else if(i===14){for(const s of [-1,1])box(V(0,-.1,s*.55),4,.09,.09);for(const xx of [-1.8,-1,-.2,.6,1.4,2])box(V(xx,-.1,0),.07,.07,1.1);}
   else if(i===15){const xx=j<2?1.35:-1.35,zz=j%2===0?.95:-.95;tor(V(xx,.02,zz),.34,.14);const alloy=new THREE.MeshStandardMaterial({color:steel,metalness:.9,roughness:.27});rod(V(xx,.02,zz-.08),V(xx,.02,zz+.08),.24,.24,alloy);for(let k=0;k<5;k++){const t=k*TAU/5;rod(V(xx,.02,zz+Math.sign(zz)*.09),V(xx+.24*Math.cos(t),.02+.24*Math.sin(t),zz+Math.sign(zz)*.09),.025,.025,alloy);}}
   else if(i===16){const xx=j<2?1.35:-1.35,zz=j%2===0?.74:-.74;rod(V(xx,.02,zz-.035),V(xx,.02,zz+.035),.21);tor(V(xx,.02,zz),.16,.012);}
   else hull();
  } else {
   // Approximate lobe boundaries with closed hulls; add subtle folded surface detail.
   hull();
   if(i<4||i===10){for(const o of group.children){const g=o.geometry;if(!g?.attributes.position)continue;const pos=g.attributes.position;const a=V(...inst.anchor);for(let k=0;k<pos.count;k++){const v=V(pos.getX(k),pos.getY(k),pos.getZ(k));const d=v.clone().sub(a).normalize();const f=.014*Math.sin(v.x*39+Math.sin(v.z*23)*2)*Math.sin(v.y*35+v.z*21);v.addScaledVector(d,f);pos.setXYZ(k,v.x,v.y,v.z);}g.computeVertexNormals();}}
  }
  root.add(group);entries.push({group,mat,base:V(-center[0],-center[1],-center[2]),dir:V(...inst.dir),part:i,outer:id==='radial'?[0,1,5,7].includes(i):id==='car'?i<=6:id==='brain'?i<4:false});
 }
 return {root,entries};
}
