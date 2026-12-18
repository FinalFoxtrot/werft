# Baut die eigenständige Kumpel-Werft aus der Claude-Werft (../index.html). Ausgabe: out/
import os,shutil,json
from PIL import Image,ImageDraw
src='/home/user/werft';out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'out')
os.makedirs(out,exist_ok=True)
s=open(src+'/index.html').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:60],s.count(a));s=s.replace(a,b)
VER='1.0'
rep('<title>Werft</title>','<title>Werft</title>\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta name="apple-mobile-web-app-title" content="Werft">\n<meta name="theme-color" content="#1b1f21">')
rep('<script src="werft-bau.js"></script>','<script>window.WERFT_SOLO="'+VER+'";document.documentElement.classList.add("solo")</script>\n<style>.solo #bAI,.solo #pAI,.solo [data-ok]{display:none!important}</style>\n<script src="werft-bau.js"></script>')
rep('id="exFile">Als Datei sichern</button>','id="exFile">Datei teilen</button>')
rep('id="exAllF">Alle Schiffe als Datei</button>','id="exAllF">Alle Schiffe teilen</button>')
s=s.replace('</body>','<script>if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}))</script>\n</body>',1)
open(out+'/index.html','w').write(s)
for f in ['werft-bau.js','three.min.js']:shutil.copy(src+'/'+f,out+'/'+f)
json.dump({"name":"Werft","short_name":"Werft","start_url":"./","scope":"./","display":"standalone","orientation":"any","background_color":"#1b1f21","theme_color":"#1b1f21",
 "icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]},open(out+'/manifest.webmanifest','w'),ensure_ascii=False,indent=1)
files=['./','index.html','werft-bau.js','three.min.js','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png']
open(out+'/sw.js','w').write("""const C='werft-%s';const F=%s;
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{if(r.ok&&new URL(e.request.url).origin===location.origin){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
"""%(VER,json.dumps(files)))
def icon(n,path):
    S=1024;im=Image.new('RGB',(S,S),'#1b1f21');d=ImageDraw.Draw(im)
    d.rectangle([0,int(S*.66),S,S],fill='#2f4f5e')
    d.polygon([(S*.1,S*.58),(S*.9,S*.58),(S*.8,S*.7),(S*.18,S*.7)],fill='#c4482e')
    d.rectangle([S*.42,S*.4,S*.62,S*.58],fill='#e2dfd6');d.rectangle([S*.27,S*.5,S*.39,S*.58],fill='#e2dfd6');d.rectangle([S*.64,S*.5,S*.78,S*.58],fill='#e2dfd6')
    d.rectangle([S*.5,S*.28,S*.56,S*.4],fill='#24272a');d.rectangle([S*.3,S*.2,S*.315,S*.5],fill='#e2dfd6');d.rectangle([S*.7,S*.24,S*.715,S*.5],fill='#e2dfd6')
    im.resize((n,n),Image.LANCZOS).save(out+'/'+path)
icon(192,'icon-192.png');icon(512,'icon-512.png');icon(180,'apple-touch-icon.png')
open(out+'/README.md','w').write("# Werft\n\nEigenständige Werft zum Bauen von Schiffen für das U-Boot-Brettspiel-Companion. Läuft im Browser und offline, lässt sich auf den Home-Bildschirm legen (Safari: Teilen → Zum Home-Bildschirm). Gebaute Schiffe werden auf dem Gerät gespeichert und über „Teilen“ als Datei verschickt.\n")
print('ok',sorted(os.listdir(out)))
