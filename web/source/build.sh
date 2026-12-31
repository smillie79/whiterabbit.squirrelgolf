#!/bin/bash
set -eu
cd "$(dirname "$0")"
python3 - <<'PY'
from pathlib import Path
import base64,re
read=lambda n:Path(n).read_text()
data=lambda n,t:'data:'+t+';base64,'+base64.b64encode(Path(n).read_bytes()).decode()
course=read('course.js').replace('export ','')
main=read('main.js')
names=main.splitlines()[1].split('{')[1].split('}')[0]
js=read('three-core.js')+'\nconst {'+names+'}=(()=>{\n'+course+'\nreturn {'+names+'}})();\n'+read('squirrels.js').replace('export ','')+read('voice-data.js')+read('banter.js')+read('voices.js')+re.sub('^import .*','',main,flags=re.M)
s=read('page.html').replace('@FONT@',data('Nunito_700Bold.ttf','font/ttf')).replace('@GOLFER@',data('golfer.webp','image/webp')).replace('@JS@','(()=>{\n'+js.replace('</script','<\\/script')+'\n})();').replace('@CLUBHOUSE@',read('clubhouse.html'))
s=s.replace('@SHEET0@',data('../../app/src/main/assets/crew0.png','image/png')).replace('@SHEET1@',data('../../app/src/main/assets/crew1.png','image/png'))
s+='\n<!--'+read('three-license.txt')+read('OFL.txt').replace('--','- -')+'-->'
Path('Acorn-Air-3D.html').write_text(s)
PY
cp Acorn-Air-3D.html ../Acorn-Air-3D.html
