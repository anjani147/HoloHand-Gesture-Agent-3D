import * as THREE from 'three';
export function installRenderModes(scene){
  const select=document.createElement('select');
  select.setAttribute('aria-label','Model rendering mode');
  Object.assign(select.style,{position:'fixed',top:'90px',right:'18px',zIndex:'2147483647',pointerEvents:'auto',cursor:'pointer',padding:'10px',background:'#141d2a',color:'#fff',border:'1px solid #789',borderRadius:'8px',fontSize:'14px'});
  for(const [value,label] of [['solid','Solid · camera'],['cinema','Cinematic studio'],['xray','X-ray surfaces'],['wire','Wireframe']]){const option=document.createElement('option');option.value=value;option.textContent=label;select.append(option);}
  for(const event of ['pointerdown','pointerup','mousedown','mouseup','click','touchstart','touchend','wheel']) select.addEventListener(event,e=>e.stopPropagation());select.addEventListener('keydown',e=>e.stopPropagation());document.body.append(select);
  scene.renderModeSelect=select;
  scene.studioBackground=new THREE.Color(0x121923);
  scene.lastMode=null;
}
export function applyRenderMode(scene){
  const mode=scene.solid?scene.renderModeSelect.value:'other';
  scene.renderModeSelect.disabled=!scene.solid;
  if(scene.lastMode===mode && scene.lastSolid===scene.solid)return;
  scene.lastMode=mode;scene.lastSolid=scene.solid;
  scene.scene.background=mode==='cinema'?scene.studioBackground:null;
  scene.renderer.toneMappingExposure=mode==='cinema'?.8:1;
  if(!scene.solid)return;
  for(const item of scene.solid.entries){
    item.group.traverse(mesh=>{
      if(!mesh.isMesh)return;
      const m=mesh.material;
      m.wireframe=mode==='wire';
      m.transparent=mode==='xray'&&item.outer===true;
      m.opacity=m.transparent?.19:1;
      m.depthWrite=!m.transparent;
      m.needsUpdate=true;
      mesh.renderOrder=m.transparent?10:0;
    });
  }
}
