from pathlib import Path
import shutil
p=Path('src/scene.js')
if not p.is_file(): raise SystemExit('Run from the HoloHand repository root (where package.json is).')
s=p.read_text(encoding='utf-8')
if 'buildSolidJet' in s: raise SystemExit('Solid jet already installed.')
replacements=[("import { clamp, damp } from './utils.js';", "import { clamp, damp } from './utils.js';\nimport { buildSolidJet } from './solidJet.js';\nimport { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';"),
("this.scene = new THREE.Scene();", """this.scene = new THREE.Scene();
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.scene.environment = pmrem.fromScene(room, 0.04).texture;
    room.dispose(); pmrem.dispose();
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x343d4a, 1.5));
    const key = new THREE.DirectionalLight(0xffffff, 3); key.position.set(4,5,7); this.scene.add(key);"""),
("const entry = { geo, meta, fit: FIT / Math.max(0.5, maxR), count: total };", "const entry = { geo, meta, fit: FIT / Math.max(0.5, maxR), count: total, solid: def.id === 'jet' ? buildSolidJet(parts, c) : null };"),
("if (this.points) this.group.remove(this.points);", "if (this.points) this.group.remove(this.points);\n    if (this.solid) this.group.remove(this.solid.root);\n    this.solid = g.solid;"),
("this.group.add(this.points);", "if (this.solid) this.group.add(this.solid.root);\n    else this.group.add(this.points);"),
("this.renderer.render(this.scene, this.camera);", """if (this.solid) {
      const scatter = this.uniforms.uScatter.value;
      this.solid.root.scale.setScalar(Math.max(0.001, 1-scatter));
      for (const item of this.solid.entries) {
        item.group.position.copy(item.base).addScaledVector(item.dir, this.shownExplode).add(off[item.part]);
        item.mat.emissive.setHex(item.part === this.sel || item.part === this.hover ? 0x256b83 : 0x000000);
        item.mat.emissiveIntensity = 0.6;
      }
    }
    this.renderer.render(this.scene, this.camera);""")]
for old,new in replacements:
    if s.count(old)!=1: raise SystemExit('Source differs from expected version: '+old[:75])
    s=s.replace(old,new,1)
backup=p.with_suffix('.js.original')
if backup.exists(): raise SystemExit('Backup already exists; refusing to overwrite.')
shutil.copy2(p,backup)
shutil.copy2(Path(__file__).with_name('solidJet.js'),p.parent/'solidJet.js')
p.write_text(s,encoding='utf-8')
print('Solid jet installed. Original renderer saved as src/scene.js.original. Run npm run dev.')
