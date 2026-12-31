#!/bin/bash
set -e; cd "$(dirname "$0")"; npx esbuild main.js --bundle --minify --format=iife --target=chrome90 --legal-comments=none --outfile=out.js --log-level=warning
python3 - <<'P'
import base64
b=lambda f,m:'data:'+m+';base64,'+base64.b64encode(open(f,'rb').read()).decode()
s=open('page.html').read().replace('@FONT@',b('Nunito_700Bold.ttf','font/ttf')).replace('@GOLFER@',b('golfer.webp','image/webp')).replace('@JS@',open('out.js').read().replace('</script','<\\/script'))
open('Acorn-Air-3D.html','w').write(s);print(len(s)//1024,'KB')
P
