// Solid-surface extension: original part definitions remain in jet.js.
import * as THREE from 'three';
const TAU = Math.PI * 2;
const metal = [0xc5ced8,0xb4c1cc,0x87949e,0x8c9299,0x9aa2aa,0xb38b67,0x806c5e,0x78838e,0x9da6af,0x555e69];
function material(i) { return new THREE.MeshStandardMaterial({color:metal[i] ?? 0xaaaaaa,metalness:.82,roughness:.42,side:THREE.DoubleSide}); }
export function buildSolidJet(parts, center) {
  const root = new THREE.Group();
  const entries=[];
  const axis = new THREE.Vector3(1,0,0);
  function component(i,j,build) {
    const inst=parts[i].instances[j];
    const group=new THREE.Group(); const mat=material(i);
    const mesh=(geo,x=0,y=0,z=0,rx=0,ry=0,rz=0,custom=mat)=>{const m=new THREE.Mesh(geo,custom);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);group.add(m);return m;};
    const cylinder=(x,r0,r1,len,open=false)=>mesh(new THREE.CylinderGeometry(r1,r0,len,64,1,open),x,0,0,0,0,-Math.PI/2);
    const ring=(x,r,t=.035)=>mesh(new THREE.TorusGeometry(r,t,12,64),x,0,0,0,Math.PI/2,0);
    const annulus=(x,inner,outer,thickness=.055)=>{
      const profile=[[inner,-thickness/2],[outer,-thickness/2],[outer,thickness/2],[inner,thickness/2],[inner,-thickness/2]];
      return mesh(new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),64),x,0,0,0,0,-Math.PI/2);
    };
    const blades=(x,count,r0,r1,chord,pitch=.7)=>{
      const geo=new THREE.BoxGeometry(chord,r1-r0,.045,4,12,1);
      const pos=geo.attributes.position;
      for(let k=0;k<pos.count;k++){const u=pos.getY(k)/(r1-r0)+.5; const x=pos.getX(k);pos.setZ(k,pos.getZ(k)+chord*.34*u*u+x*.35*(u-.5));}geo.computeVertexNormals();
      for(let k=0;k<count;k++) {const a=k*TAU/count;const blade=mesh(geo,x,Math.cos(a)*(r0+r1)/2,Math.sin(a)*(r0+r1)/2);blade.quaternion.setFromAxisAngle(axis,a).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),pitch));}
    };
    build({mesh,cylinder,ring,annulus,blades});
    const base=new THREE.Vector3(-center[0],-center[1],-center[2]);
    root.add(group);entries.push({group,mat,base,dir:new THREE.Vector3(...inst.dir),part:i});
  }
  for(let j=0;j<2;j++)component(0,j,({mesh})=>{
    const a=j===0?Math.PI:0;
    // Half-shell with thickness, including end faces.
    const profile=[[1.30,-2.45],[1.35,-2.45],[1.28,2.45],[1.23,2.45],[1.30,-2.45]];
    mesh(new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),64,a,Math.PI),-.55,0,0,0,0,-Math.PI/2);
    const trim=new THREE.MeshStandardMaterial({color:0x485460,metalness:.85,roughness:.32});
    for(const x of [-2.96,-2.65,-.8,1.2,1.85]){
      const r=1.35-.07*((x+3)/4.9);
      mesh(new THREE.TorusGeometry(r,.024,8,48,Math.PI),x,0,0,0,Math.PI/2,j===0?0:Math.PI,trim);
      for(let k=1;k<13;k++){const t=(j===0?0:Math.PI)+k*Math.PI/13;mesh(new THREE.SphereGeometry(.033,8,6),x,r*Math.sin(t),r*Math.cos(t),0,0,0,trim);}
    }
  });
  component(1,0,({cylinder,blades,ring})=>{cylinder(-2.3,.35,.35,.35);cylinder(-2.55,.04,.35,.4);blades(-2.3,18,.36,1.18,.36,.75);ring(-2.3,1.18,.035);});
  component(2,0,({blades,ring})=>{blades(-1.55,30,.62,1.28,.16,1.3);ring(-1.55,1.28);});
  component(3,0,({cylinder,blades})=>{cylinder(-1.3,.27,.3,.8);for(let s=0;s<3;s++)blades(-1.6+s*.3,26,.28,.62-.05*s,.12);});
  component(4,0,({cylinder,blades})=>{cylinder(-.45,.5,.34,1.2);for(let s=0;s<5;s++){const r=.5-.16*s/4;blades(-.95+s*.25,30,r,r+.16,.1);}});
  component(5,0,({cylinder,ring,annulus})=>{cylinder(.45,.72,.64,.95,true);cylinder(.45,.34,.3,.95,true);annulus(0,.34,.72);annulus(.95,.3,.64);ring(.45,.72,.045);});
  component(6,0,({annulus,blades})=>{for(let s=0;s<2;s++){const x=1+s*.3;annulus(x,.12,.55);blades(x,36,.4,.63,.11,.8);}});
  component(7,0,({annulus,blades})=>{for(let s=0;s<4;s++){const x=1.5+s*.27,r=.52+s*.08;annulus(x,.12,r-.05);blades(x,40,r-.1,r+.1,.1,.8);}});
  component(8,0,({cylinder,annulus})=>{cylinder(-.15,.07,.07,4.9);annulus(-.6,.07,.17);annulus(1.4,.07,.17);});
  component(9,0,({cylinder,ring})=>{cylinder(2.9,.92,.64,1,true);cylinder(3.05,.3,0,1.1);ring(2.4,.92);ring(3.4,.64);});
  return {root,entries};
}
