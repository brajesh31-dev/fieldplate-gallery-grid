#!/bin/bash
set -euo pipefail
root="$PWD"
dest="$(mktemp -d)"
npm install --prefix "$dest/cli" --ignore-scripts --no-audit --no-fund shadcn@4.23.0
python3 scripts/build-registry.py "$dest/registry"
mkdir -p "$dest/project/src"
cd "$dest/project"
cat >package.json <<'JSON'
{"name":"fieldplate-shadcn-smoke","private":true,"version":"1.0.0","type":"module","dependencies":{"react":"^19.0.0","tailwindcss":"^4.1.0","vite":"^7.0.0"}}
JSON
cat >tsconfig.json <<'JSON'
{"compilerOptions":{"baseUrl":".","paths":{"@/*":["./src/*"]}}}
JSON
cat >components.json <<'JSON'
{"$schema":"https://ui.shadcn.com/schema.json","style":"new-york","rsc":false,"tsx":true,"tailwind":{"config":"","css":"src/index.css","baseColor":"neutral","cssVariables":true,"prefix":""},"aliases":{"components":"@/components","utils":"@/lib/utils","ui":"@/components/ui","lib":"@/lib","hooks":"@/hooks"}}
JSON
printf '@import "tailwindcss";\n' >src/index.css
printf '<html><body><div id="root"></div></body></html>' >index.html
for item in gallery-stack gallery-grid; do
  "$dest/cli/node_modules/.bin/shadcn" add "$dest/registry/r/$item-0.2.1.json" --yes --overwrite
  test -s "public/fieldplate/$item/index.js"
  test -s "public/fieldplate/$item/README.md"
  test -s "public/fieldplate/$item/LICENSE"
  node --check "public/fieldplate/$item/index.js"
done
cmp "$root/gallery-stack/index.js" public/fieldplate/gallery-stack/index.js
echo 'Verified shadcn copied independent Fieldplate files.'
