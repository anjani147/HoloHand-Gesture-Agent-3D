from pathlib import Path
import shutil
root=Path.cwd(); src=root/'src'; scene=src/'scene.js'; here=Path(__file__).resolve().parent
if not scene.is_file() or not (root/'package.json').is_file(): raise SystemExit('Run from HoloHand project root.')
s=scene.read_text(encoding='utf-8')
if 'installRenderModes' in s: raise SystemExit('V2 already installed.')
if 'buildSolidJet' not in s: raise SystemExit('Install Solid Jet V1 first.')
changes=[("import { buildSolidJet } from './solidJet.js';", "import { buildSolidJet } from './solidJet.js';\nimport { installRenderModes, applyRenderMode } from './renderModes.js';"),('    this._load(0);','    this._load(0);\n    installRenderModes(this);'),('    this.renderer.render(this.scene, this.camera);','    applyRenderMode(this);\n    this.renderer.render(this.scene, this.camera);')]
for old,new in changes:
    if s.count(old)!=1: raise SystemExit('Unexpected renderer version: '+old)
    s=s.replace(old,new,1)
backup=root/'holo-v1-backup'
if backup.exists(): raise SystemExit('Backup exists; refusing to overwrite.')
for f in ('solidJet.js','renderModes.js'):
    if not (here/f).is_file(): raise SystemExit('Missing '+f)
backup.mkdir(); shutil.copy2(scene,backup/'scene.js');shutil.copy2(src/'solidJet.js',backup/'solidJet.js')
for f in ('solidJet.js','renderModes.js'):shutil.copy2(here/f,src/f)
scene.write_text(s,encoding='utf-8');print('V2 installed. Run npm run dev. Rendering selector is at the bottom right.')
