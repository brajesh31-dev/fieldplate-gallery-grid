"""Publish the verified Fieldplate package artifacts exclusively to GitHub Packages."""
import base64
import concurrent.futures
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import tarfile
import tempfile
import time

ROOT = Path(__file__).resolve().parents[1]
REGISTRY = "https://npm.pkg.github.com"
SOURCE = "git+https://github.com/brajesh31-dev/fieldplate-gallery-grid.git"
VERSION = json.loads((ROOT/"package.json").read_text())["version"]
SLUGS = re.findall(r"^\s*\['([a-z-]+)'", (ROOT/"collection-data.mjs").read_text(), re.M)
assert os.environ["GITHUB_REPOSITORY"] == "brajesh31-dev/fieldplate-gallery-grid"
assert os.environ["GITHUB_REF"] == "refs/heads/main"
assert VERSION == "0.2.1" and len(set(SLUGS)) == 20

def npm(args, cwd=None, required=True):
    out = subprocess.run(["npm", *args, "--registry="+REGISTRY, "--fetch-retries=1", "--fetch-timeout=20000"],
                         cwd=cwd, text=True, capture_output=True)
    if required and out.returncode:
        raise RuntimeError(out.stderr[-1700:])
    return out

def publish(slug):
    archive = ROOT/"packages"/f"fieldplate-{slug}-{VERSION}.tgz"
    integrity = "sha512-"+base64.b64encode(hashlib.sha512(archive.read_bytes()).digest()).decode()
    with tarfile.open(archive) as tar:
        meta = json.load(tar.extractfile("package/package.json"))
    name = f"@brajesh31-dev/fieldplate-{slug}"
    if (meta["name"],meta["version"],meta["repository"]["url"],meta["publishConfig"]["registry"]) != (name,VERSION,SOURCE,REGISTRY):
        raise RuntimeError(f"Unexpected package metadata: {slug}")
    ref = name+"@"+VERSION
    lookup = npm(["view",ref,"dist.integrity","--json"], required=False)
    if lookup.returncode:
        if "E404" not in lookup.stderr and "E404" not in lookup.stdout:
            raise RuntimeError(lookup.stderr[-1400:])
        npm(["publish",str(archive),"--ignore-scripts","--access","public"])
    elif json.loads(lookup.stdout or "null") != integrity:
        raise RuntimeError("Won't overwrite a version with different bytes: "+ref)
    for _ in range(6):
        probe = npm(["view",ref,"dist.integrity","--json"], required=False)
        if not probe.returncode and json.loads(probe.stdout or "null")==integrity:
            break
        time.sleep(2)
    else:
        raise RuntimeError("Registry integrity did not match: "+ref)
    with tempfile.TemporaryDirectory(prefix="fieldplate-named-install-") as tmp:
        d=Path(tmp)
        (d/"package.json").write_text('{"name":"fieldplate-install-test","private":true,"version":"1.0.0","type":"module"}')
        npm(["install",ref,"--ignore-scripts","--no-audit","--no-fund","--save-exact"],cwd=d)
        lock=json.loads((d/"package-lock.json").read_text())["packages"]
        only="node_modules/"+name
        if set(lock)-{""}!={only} or lock[only]["integrity"]!=integrity or not (d/only/"index.js").is_file():
            raise RuntimeError("Unexpected dependency set or bytes: "+ref)
        subprocess.run(["node","--input-type=module","-e",f"await import({json.dumps(name)});"],cwd=d,check=True)
    print("VERIFIED",ref,flush=True)

with concurrent.futures.ThreadPoolExecutor(max_workers=4) as workers:
    list(workers.map(publish,SLUGS))
