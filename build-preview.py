"""Write the no-server Fieldplate preview with original photos embedded."""
from pathlib import Path
import base64
import json
root=Path(__file__).resolve().parent
html=(root/'index.html').read_text()
core=(root/'gallery-core.mjs').read_text().replace('export ','')
script=(root/'gallery.js').read_text().split('\n',1)[1]
images={p.stem:'data:image/webp;base64,'+base64.b64encode(p.read_bytes()).decode('ascii') for p in (root/'assets').glob('*.webp')}
assert len(images)==12
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+(root/'style.css').read_text()+'</style>')
html=html.replace('<script type="module" src="gallery.js"></script>','<script>globalThis.__FIELDPLATE_IMAGES__='+json.dumps(images)+';\n'+core+'\n'+script+'</script>')
(root.parent/'Fieldplate-Gallery-Grid.html').write_text(html)
