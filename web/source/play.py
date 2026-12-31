"""Plays full rounds the way a person does: slide, pull, let go, tap. Drawing is slow without a graphics card, so time is stepped."""
import sys,math
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist'])
    for size in [(915,412),(412,915)]:
        p=b.new_page(viewport={'width':size[0],'height':size[1]});er=[];p.on('pageerror',lambda e:er.append(str(e)))
        p.goto('file://'+__import__('os').getcwd()+'/Acorn-Air-3D.html');p.wait_for_function("golf.s.state==='aim'",timeout=30000)
        p.click("#crewClose");p.click("#coachSkip",timeout=10000)
        X,Y=size;u=min(X,Y);tag='L' if X>Y else 'P'
        p.wait_for_timeout(700);p.screenshot(path=f'/tmp/{tag}tee.png')
        for hole in range(3 if tag=='L' else 1):
            for n in range(16):
                p.wait_for_function("['aim','done'].includes(golf.s.state)",timeout=60000)
                if p.evaluate("golf.s.state")=='done':break
                # what would a decent player choose?
                want=p.evaluate("""()=>{const g=golf,s=g.s,h=g.holes[s.hole],w=g.trees(h,s.hole);let best=1e9,o=null;const c=s.club,step=c===7?.02:.05;
                 for(let a=-.2;a<=.2;a+=c===7?.02:.04)for(let q=c===7?.05:.5;q<=1;q+=step){const r=g.run(h,s.lie,{club:c,aim:s.aim+a,power:q,miss:0},w);let m=r.end==='cup'?0:Math.hypot(r.ball.x-h.flag[0],r.ball.z-h.flag[1])+(r.end==='rest'?0:90);if(m<best){best=m;o=[a,q]}}return o}""")
                p.mouse.move(X*.5,Y*.25);p.mouse.down();k=.45 if p.evaluate('golf.s.club')==7 else .75
                p.mouse.move(X*.5+want[0]*u/k,Y*.25,steps=2);p.mouse.move(X*.5+want[0]*u/k,Y*.25+max(.09,want[1])*u*.5+0.5,steps=3)
                if n==0 and hole==1:p.wait_for_timeout(300);p.screenshot(path='/tmp/Lpull.png')
                p.mouse.up()
                if p.evaluate('golf.s.state')=='needle':
                    p.wait_for_function('Math.abs(golf.s.needle)<.3',polling=8);p.mouse.click(X*.5,Y*.5)
                if hole==1 and n==0:p.wait_for_timeout(1500);p.screenshot(path='/tmp/Lfly.png')
                p.evaluate("()=>{for(let i=0;i<1500&&(golf.s.live||golf.s.state==='strike');i++)golf.tick(1/60)}")
            print(tag,p.evaluate("[golf.s.hole+1,golf.s.card[golf.s.hole]]"),flush=True)
            p.wait_for_selector('#next');p.wait_for_function("!document.querySelector('#card').hidden");p.wait_for_timeout(200)
            if hole<2 and tag=='L':p.click('#next');p.wait_for_function(f"golf.s.hole==={hole+1}&&golf.s.state==='aim'",timeout=30000)
        p.screenshot(path=f'/tmp/{tag}card.png')
        if tag=='L':
            assert 'New best' in p.inner_text('#sum'),p.inner_text('#sum');p.click('#next');p.wait_for_function("golf.s.hole===0&&golf.s.state==='aim'")
        print(tag,'errors',er);p.close()
