# Run from anywhere: python3 tools/golive.py  (repo root is found from this file's place)
# Makes the main page (root index.html) from next/v6
import os,shutil,re,json
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';V=R+'next/v6/'
s=open(V+'index.html',encoding='utf8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    assert c>=n,(a,c);s=s.replace(a,b)
rep("serviceWorker.register('../../sw.js',{scope:'../../'})","serviceWorker.register('sw.js',{updateViaCache:'none'})")
rep("'../../game-next.html?from=v6'","'game-next.html?from=v6'")
s=s.replace("'../../'","''").replace('../../','').replace('../design/v/','ph/')
assert '../../' not in s,[m.start() for m in re.finditer(r'\.\./\.\./',s)][:3]
assert '../design' not in s
# Home Screen icon + app name, like the old main page
rep('<meta name="theme-color" content="#fbf9f4">','<meta name="theme-color" content="#fbf9f4">\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icon-180.png">\n<meta name="apple-mobile-web-app-title" content="Fastaqim">')
open(R+'index.html','w',encoding='utf8').write(s)
<<<<<<< HEAD
for f in ['fq-excuse.js','fq-excuse.css','fq-focus.js','fq-focus.css','fq-english.js','fq-english.css','fq-auth.js','life-data.js','life.css','life.js','dhikr-plus.css','sources.html','fq-own.css','fq-own.js','fq-plus.css','fq-plus.js','fq-voice.css','fq-voice.js','fq-night.css','fq-night.js','fq-months.css','fq-months.js','fq-adhkar.css','fq-adhkar.js','fq-doodle.css','fq-doodle.js','fq-why.css','fq-why.js','fq-salinfo.css','fq-salinfo.js','fq-salhist.css','fq-salhist.js','fq-recite.css','fq-recite.js','fq-cal.css','fq-cal.js','fq-money.css','fq-money.js','fq-nudge.css','fq-nudge.js','fq-polish.css','fq-polish.js','fq-cup.css','fq-cup.js','fq-depth.css','fq-depth.js','fq-mushaf.css','fq-mushaf.js','fq-hifz.css','fq-hifz.js','fq-offline.css','fq-offline.js','fq-week.css','fq-week.js','fq-portal.css','fq-portal.js','fq-coach.css','fq-coach.js','fq-plan.css','fq-plan.js','fq-dayline.js','fq-dayline.css','fq-quick.css','fq-quick.js','fq-hub.css','fq-hub.js','fq-worth.css','fq-worth.js','fq-calm.css','fq-calm.js','fq-edit.css','fq-edit.js']:
=======
for f in ['fq-north.js','fq-deeds.js','fq-deeds.css','fq-excuse.js','fq-excuse.css','fq-focus.js','fq-focus.css','fq-english.js','fq-english.css','fq-auth.js','life-data.js','life.css','life.js','dhikr-plus.css','sources.html','fq-own.css','fq-own.js','fq-plus.css','fq-plus.js','fq-voice.css','fq-voice.js','fq-night.css','fq-night.js','fq-months.css','fq-months.js','fq-adhkar.css','fq-adhkar.js','fq-why.css','fq-why.js','fq-salinfo.css','fq-salinfo.js','fq-salhist.css','fq-salhist.js','fq-recite.css','fq-recite.js','fq-cal.css','fq-cal.js','fq-money.css','fq-money.js','fq-nudge.css','fq-nudge.js','fq-polish.css','fq-polish.js','fq-cup.css','fq-cup.js','fq-depth.css','fq-depth.js','fq-mushaf.css','fq-mushaf.js','fq-hifz.css','fq-hifz.js','fq-offline.css','fq-offline.js','fq-week.css','fq-week.js','fq-portal.css','fq-portal.js','fq-coach.css','fq-coach.js','fq-plan.css','fq-plan.js','fq-dayline.js','fq-dayline.css','fq-quick.css','fq-quick.js','fq-hub.css','fq-hub.js','fq-worth.css','fq-worth.js','fq-calm.css','fq-calm.js','fq-edit.css','fq-edit.js']:
>>>>>>> origin/main
    if os.path.exists(V+f):shutil.copy(V+f,R+f)
d=open(V+'dhikr-plus.js',encoding='utf8').read().replace('../../hisn/clips/','hisn/clips/');open(R+'dhikr-plus.js','w',encoding='utf8').write(d)
if os.path.exists(R+'vendor'):shutil.rmtree(R+'vendor')
if os.path.exists(V+'vendor'):shutil.copytree(V+'vendor',R+'vendor')
if os.path.exists(R+'q'):shutil.rmtree(R+'q')
shutil.copytree(V+'q',R+'q')
for p in ['ph-regular','ph-fill','fonts']:
    if os.path.exists(R+'ph/'+p):shutil.rmtree(R+'ph/'+p)
    shutil.copytree(R+'next/design/v/'+p,R+'ph/'+p)
print('ok',len(s))

# ---- version stamps + offline shell (1 Dec 2026) ----
# Every local script and style gets ?v=<content hash>, so a Home Screen icon can never mix old and new files.
# sw.js gets a new cache name and the full list of files of this version, saved together before the new version takes over.
import hashlib,glob,datetime
def h8(path):return hashlib.sha1(open(path,'rb').read()).hexdigest()[:10]
s=open(R+'index.html',encoding='utf8').read()
stamped=[]
def stamp(m):
    attr,u=m.group(1),m.group(2)
    if not os.path.exists(R+u):return m.group(0)
    v=u+'?v='+h8(R+u);stamped.append(v);return '%s="%s"'%(attr,v)
s=re.sub(r'(src|href)="([A-Za-z0-9_./-]+\.(?:js|css))"',stamp,s)
allh=hashlib.sha1(''.join(stamped).encode()+s.encode()).hexdigest()[:10]
build=datetime.date.today().isoformat()+'.'+allh
s=re.sub(r'<meta name="fq-build" content="[^"]*">\n?','',s)
s=s.replace('<link rel="manifest"','<meta name="fq-build" content="%s">\n<link rel="manifest"'%build,1)
open(R+'index.html','w',encoding='utf8').write(s)
shell=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','fonts/UthmanicHafs.otf','q/meta.json','data/adhkar/words.json','vendor/supabase-2.120.0.js']+stamped
shell+=sorted(os.path.relpath(f,R) for f in glob.glob(R+'ph/fonts/*.woff2')+glob.glob(R+'ph/ph-*/*.woff2'))
for f in shell:
    assert f=='./' or os.path.exists(R+f.split('?')[0]),f
seen=[];[seen.append(x) for x in shell if x not in seen]
w=open(R+'sw.js',encoding='utf8').read()
w=re.sub(r'const CACHE="[^"]*";','const CACHE="fastaqim-%s";'%allh,w,count=1)
w=re.sub(r'const SHELL=\[[^\]]*\];','const SHELL=%s;'%json.dumps(seen,separators=(',',':')),w,count=1)
open(R+'sw.js','w',encoding='utf8').write(w)
print('stamped',len(stamped),'shell',len(seen),'build',build)

# ---- offline download packs (data/offline-packs.json): Essentials are saved by themselves, Hisn is one tap ----
# The recitation of the adhkar ayat is played from EveryAyah.com (40 kbit/s); it is not stored in this project.
W=json.load(open(R+'data/adhkar/words.json',encoding='utf8'))
QA=sorted(k for k in W['dur'] if k.startswith('https:'))
QB=int(sum(W['dur'][k] for k in QA)*5000)
def pack(audio,data,away=[],size=0):
    audio=sorted(set(audio));data=sorted(set(data))
    hh=hashlib.sha1()
    for f in away:hh.update(f.encode())
    for f in audio+data:hh.update(f.encode());hh.update(open(R+f,'rb').read())
    v=lambda L:[f+'?v='+h8(R+f) for f in L]  # a changed file (re-cut clip) gets a new stamp, so phones fetch it again
    return {'h':hh.hexdigest()[:10],'bytes':sum(os.path.getsize(R+f) for f in audio+data)+size,'audio':away+v(audio),'data':v(data)}
rel=lambda g:[os.path.relpath(f,R) for f in glob.glob(R+g)]
P={'ess':pack(rel('hisn/clips/*.m4a')+rel('hisn/*.m4a'),rel('q/*.json')+rel('data/adhkar/*.json')+['data/hisn/lib.json'],QA,QB),
   'hisn':pack(rel('hisn/a/*.m4a'),['data/hisn/lib.json'])}
json.dump(P,open(R+'data/offline-packs.json','w'),separators=(',',':'))
print('packs ess %.1f MB, hisn %.1f MB'%(P['ess']['bytes']/1048576,P['hisn']['bytes']/1048576))
