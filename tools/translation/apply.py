"""Put the English meanings from QuranEnc.com (tools/translation/english_saheeh.json) into the site's Qur'an files, word for word.
QuranEnc.com allows re-publishing its translations when the text is not changed, the publisher and QuranEnc.com are named,
the version is shown and the latest version is used. Run: python3 tools/translation/apply.py, then python3 tools/golive.py"""
import json,os,re
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/'
S=json.load(open(R+'tools/translation/english_saheeh.json',encoding='utf8'))['s']
changed=0
for n in range(1,115):
    f=R+'next/v6/q/%d.json'%n;d=json.load(open(f,encoding='utf8'));new=S[str(n)]
    assert len(d['v'])==len(new),n
    for v,t in zip(d['v'],new):
        if v[1]!=t:v[1]=t;changed+=1
    json.dump(d,open(f,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
# the few ayat written straight into the main page (Ayat al-Kursi, the three Quls ...)
f=R+'next/v6/index.html';h=open(f,encoding='utf8').read();i=h.index('const DATA=')+len('const DATA=')
D,end=json.JSONDecoder().raw_decode(h[i:])
for k,v in D['Q'].items():
    s,a=k.split(':');v['en']=S[s][int(a)-1]
open(f,'w',encoding='utf8').write(h[:i]+json.dumps(D,ensure_ascii=False,separators=(',',':'))+h[i+end:])
print('ayat updated',changed,'in-page',len(D['Q']))
