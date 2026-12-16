"""Pack and validate a reproducible local archive per component; does not publish."""
import hashlib
import json
from pathlib import Path
import re
import subprocess

root = Path(__file__).resolve().parent
output = root / 'packages'
output.mkdir(exist_ok=True)
slugs = re.findall(r"^\s*\['([a-z-]+)'", (root/'collection-data.mjs').read_text(), re.M)
assert len(slugs) == 20 and len(set(slugs)) == 20
version = json.loads((root / "package.json").read_text())["version"]
sums = []
for slug in slugs:
    result = subprocess.check_output(['npm','pack','--ignore-scripts','--json','--pack-destination',str(output),f'./{slug}'],cwd=root,text=True)
    manifest, = json.loads(result)
    name = f'fieldplate-{slug}-{version}.tgz'
    assert manifest['name'] == f'@brajesh31-dev/fieldplate-{slug}'
    assert manifest['version'] == version
    contents = {item['path'] for item in manifest['files']}
    assert {'index.js','README.md','LICENSE','package.json'} <= contents
    path = output / name
    (output / manifest['filename']).replace(path)
    sums.append(f'{hashlib.sha256(path.read_bytes()).hexdigest()}  {name}')
(output / 'SHA256SUMS').write_text('\n'.join(sums)+'\n')
print(f'Packed {len(sums)} independent components')
