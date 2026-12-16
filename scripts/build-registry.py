"""Build the copy-source registry directly from Fieldplate's released modules."""
import argparse
import ast
import base64
import json
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
version = json.loads((root/"package.json").read_text())["version"]
parser=argparse.ArgumentParser()
parser.add_argument("destination",type=Path)
args=parser.parse_args()
out=args.destination
(out/"r").mkdir(parents=True,exist_ok=True)
catalogue=[]
records=[(slug,title,description) for slug,title,_,description in
         (ast.literal_eval(line.strip().rstrip(",")) for line in (root/"collection-data.mjs").read_text().splitlines() if line.lstrip().startswith("['"))]
assert len(records)==20 and len({r[0] for r in records})==20
for slug,title,description in records:
    folder=root/slug
    src=(folder/"index.js").read_text()
    if slug=="gallery-grid":
        images={p.stem:"data:image/webp;base64,"+base64.b64encode(p.read_bytes()).decode()
                for p in sorted((folder/"assets").glob("*.webp"))}
        url="new URL('./assets/'+id+'.webp', import.meta.url).href"
        assert src.count(url)==1 and len(images)==12
        src="const embeddedFieldplatePhotos="+json.dumps(images,separators=(",",":"))+";\n"+src.replace(url,"embeddedFieldplatePhotos[id]")
    def f(name,content):
        return {"path":f"{slug}/{name}","type":"registry:file","target":f"~/public/fieldplate/{slug}/{name}","content":content}
    files=[f("index.js",src),f("README.md",(folder/"README.md").read_text()),f("LICENSE",(folder/"LICENSE").read_text())]
    item={"$schema":"https://ui.shadcn.com/schema/registry-item.json","name":slug,
          "type":"registry:item","title":title,"description":description,"files":files}
    payload=json.dumps(item,ensure_ascii=False,indent=2)+"\n"
    (out/"r"/f"{slug}.json").write_text(payload)
    (out/"r"/f"{slug}-{version}.json").write_text(payload)
    row={k:v for k,v in item.items() if k not in ("$schema","files")}
    row["files"]=[{k:v for k,v in x.items() if k!="content"} for x in files]
    catalogue.append(row)
index={"$schema":"https://ui.shadcn.com/schema/registry.json","name":"fieldplate",
       "homepage":"https://brajesh31-dev.github.io/fieldplate-gallery-grid/","items":catalogue}
(out/"registry.json").write_text(json.dumps(index,ensure_ascii=False,indent=2)+"\n")
