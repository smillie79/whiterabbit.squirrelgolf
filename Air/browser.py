from pathlib import Path
import base64,json,sys
assets=Path(__file__).resolve().parent/'app/src/main/assets'
def uri(name,mime):
 return 'data:'+mime+';base64,'+base64.b64encode((assets/name).read_bytes()).decode()
images={p.stem[3:].capitalize():uri(p.name,'image/webp') for p in assets.glob('ss_*.webp')}
for n in ['golfer','hills']:images[n]=uri(n+'.png','image/png')
s=(assets/'index.html').read_text().replace('Nunito_700Bold.ttf',uri('Nunito_700Bold.ttf','font/ttf'))
for f in ['physics.js','game.js']:
 js=(assets/f).read_text()
 if f=='game.js':js=js[:js.index('const art={}')]+'const art={},images='+json.dumps(images)+';\n'+js[js.index('let scale,'):]
 s=s.replace('<script src="'+f+'"></script>','<script>'+js+'</script>')
s+='\n<!-- '+(assets/'OFL.txt').read_text()+' -->'
Path(sys.argv[1] if len(sys.argv)>1 else 'Acorn-Air.html').write_text(s)
