from pathlib import Path
import shutil
root=Path.cwd(); src=root/'src'; p=src/'scene.js'; here=Path(__file__).resolve().parent
if not p.is_file() or not (root/'package.json').is_file(): raise SystemExit('Run from project root (package.json).')
s=p.read_text(encoding='utf-8')
changes=[("import { buildSolidJet } from './solidJet.js';", "import { buildSolidModel } from './solidModels.js';"), ("def.id === 'jet' ? buildSolidJet(parts, c) : null", "buildSolidModel(def.id, parts, c)")]
if 'installRenderModes' not in s: raise SystemExit('Install V2 first.')
for old,new in changes:
 if s.count(old)!=1: raise SystemExit('Unexpected renderer version or V3 already installed: '+old)
 s=s.replace(old,new,1)
for f in ('solidModels.js','renderModes.js'):
 if not (here/f).is_file(): raise SystemExit('Missing '+f)
b=root/'holo-v2-backup'
if b.exists(): raise SystemExit('Backup exists; refusing to overwrite.')
b.mkdir(); shutil.copy2(p,b/'scene.js'); shutil.copy2(src/'renderModes.js',b/'renderModes.js')
for f in ('solidModels.js','renderModes.js'): shutil.copy2(here/f,src/f)
p.write_text(s,encoding='utf-8'); print('V3 installed. Run npm run dev. Backup: holo-v2-backup')
