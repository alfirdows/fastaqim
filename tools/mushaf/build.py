# Build data/mushaf/all.json from tools/mushaf/raw.json (run locally, not in Actions).
# The Qur'an text is never changed: each word is the exact Quran.com text_qpc_hafs string.
# Tajweed rules from text_uthmani_tajweed are only mapped onto letter ranges of that exact string.
import json,re,difflib,unicodedata,sys,os
R=json.load(open('tools/mushaf/raw.json'))
RULES=['madda_obligatory_mottasel','madda_obligatory_monfasel','ham_wasl','laam_shamsiyah','slnt','madda_normal','madda_permissible','madda_necessary','madda_obligatory','qalaqah','ikhafa_shafawi','ikhafa','idgham_shafawi','iqlab','idgham_ghunnah','idgham_wo_ghunnah','idgham_mutajanisayn','idgham_mutaqaribayn','ghunnah']
def isbase(c):
    o=ord(c)
    if c in 'ۥۦ': return True
    return unicodedata.category(c).startswith('L') and o!=0x0640
def clusters(s):
    out=[]
    for c in s:
        if isbase(c) or not out: out.append(c)
        else: out[-1]+=c
    return out
NORM=str.maketrans({'ٱ':'ا','أ':'ا','إ':'ا','آ':'ا','ى':'ي','ی':'ي','ۦ':'ي','ۥ':'و','ٰ':'ا'})
def key(cl): return cl[0].translate(NORM)
def tj_clusters(t):
    chars=[];st=[]
    for m in re.finditer(r'<rule class=([\w-]+)>|</rule>|<[^>]+>|([^<])',t):
        if m.group(1): st.append(m.group(1))
        elif m.group(0)=='</rule>': st.pop()
        elif m.group(2):
            rr=[x for x in st if x in RULES]
            chars.append((m.group(2),rr[0] if rr else None))
    cl=[]
    for c,r in chars:
        if isbase(c) or not cl: cl.append([c,r])
        else:
            cl[-1][0]+=c
            if cl[-1][1] is None and r: cl[-1][1]=r
    return cl
miss=0
def word_html(q,t):
    global miss
    if not t or '<rule' not in t: return q
    a=clusters(q);b=tj_clusters(t)
    rr=[None]*len(a)
    sm=difflib.SequenceMatcher(None,[key(x) for x in a],[key(x[0]) for x in b],autojunk=False)
    for tag,i1,i2,j1,j2 in sm.get_opcodes():
        if tag=='equal' or (tag=='replace' and i2-i1==j2-j1):
            for k in range(i2-i1): rr[i1+k]=b[j1+k][1]
        else: miss+=1
    out='';i=0
    while i<len(a):
        r=rr[i];j=i
        while j<len(a) and rr[j]==r: j+=1
        seg=''.join(a[i:j])
        out+=seg if not r else f'<b class=qt{RULES.index(r)}>{seg}</b>'
        i=j
    assert re.sub('<[^>]+>','',out)==q
    return out
pages={}
for p,vk,juz,hizb,rub,pos,typ,ln,q,t in R:
    pg=pages.setdefault(p,{'j':juz,'h':hizb,'r':rub,'lines':{}})
    lst=pg['lines'].setdefault(ln,[])
    if typ=='end': lst.append([vk,'#'+q])
    else: lst.append([vk,word_html(q,t)])
SU=[json.load(open(f'next/v6/q/{n}.json')) for n in range(1,115)]
# Words the printed mushaf writes joined (e.g. 27:20 مَالِيَ, 15:7 لَّوۡمَا, the ۩ and ۞ signs) are split by Quran.com
# for word-by-word use. Join them back (no space), following the reader's Uthmani text.
NN=lambda x:x.replace('\u0640','').replace('\u2009','').replace('\u06ea','\u065c').replace('\u0621\u06e1','\u0654')
refs={}
for p,pg in sorted(pages.items()):
    for ln,lst in sorted(pg['lines'].items()):
        for w in lst:
            if not w[1].startswith('#'): refs.setdefault(w[0],[]).append((p,ln,w))
joined=0
for s_ in range(1,115):
    for i,(ar,en) in enumerate(SU[s_-1]['v']):
        k=f'{s_}:{i+1}';ws=refs[k];T=NN(ar.strip());pos=0
        for wi,(p,ln,w) in enumerate(ws):
            q=NN(re.sub('<[^>]+>','',w[1])).replace(' ','')
            sp=False
            while pos<len(T) and T[pos]==' ': pos+=1;sp=True
            for ch in q:
                while T[pos]==' ' and ch!=' ': pos+=1
                assert T[pos]==ch,(k,q)
                pos+=1
            if wi>0 and not sp:
                pp,pl,pw=ws[wi-1]
                if (pp,pl)==(p,ln):
                    w[1]=pw[1]+w[1];L_=pages[p]['lines'][ln];L_[:]=[x for x in L_ if x is not pw];joined+=1
                else: print('cannot join across lines',k)
print('joined',joined)
# exact-text check against the reader's current files
qa={}
for p,pg in sorted(pages.items()):
    for ln,lst in sorted(pg['lines'].items()):
        for w in lst:
            if not w[1].startswith('#'): qa.setdefault(w[0],[]).append(re.sub('<[^>]+>','',w[1]))
bad=[]
for s in range(1,115):
    for i,(ar,en) in enumerate(SU[s-1]['v']):
        k=f'{s}:{i+1}'
        # same text, different encoding only: tatweel (U+0640), a space beside the ۞ and ۩ signs,
        # and 3 KFGQPC glyph-encoding variants (11:41 imala mark, 41:44 hamza, one thin space)
        N=lambda x:x.replace('۞ ','۞').replace(' ۩','۩').replace('\u0640','').replace('\u2009','').replace('\u06ea','\u065c').replace('\u0621\u06e1','\u0654').strip()
        if N(' '.join(qa.get(k,[])))!=N(ar): bad.append(k)
print('ayat',len(qa),'mismatch vs q/ files',len(bad),bad[:10],'tajweed align misses',miss)
# Empty mushaf lines are the surah title and the basmala: fill them backwards from each surah's first ayah.
slots=[]
for p in range(1,605):
    for n in range(1,(15 if p>2 else 8)+1):
        slots.append([p,n,pages[p]['lines'].get(n)])
for i,(p,n,ws) in enumerate(slots):
    if ws and ws[0][0].endswith(':1') and not ws[0][1].startswith('#'):
        su=int(ws[0][0].split(':')[0])
        if i>0 and slots[i-1][2] and not isinstance(slots[i-1][2][0],str) and slots[i-1][2][0][0].split(':')[0]==str(su): continue
        need=['h'] if su in (1,9) else ['h','b']
        j=i-1
        for t in reversed(need):
            assert slots[j][2] is None,(su,p,n)
            slots[j][2]=[t,su];j-=1
assert all(x[2] is not None for x in slots),[x[:2] for x in slots if x[2] is None][:5]
out=[]
for p in range(1,605):
    pg=pages[p]
    out.append({'j':pg['j'],'h':pg['h'],'r':pg['r'],'l':[x[2] for x in slots if x[0]==p]})
os.makedirs('data/mushaf',exist_ok=True)
json.dump({'v':1,'src':'Quran.com API v4: text_qpc_hafs words, 15-line Madinah layout (KFGQPC 1421), tajweed rules','rules':RULES,'p':out},open('data/mushaf/all.json','w'),ensure_ascii=False,separators=(',',':'))
print('pages',len(out),'bytes',os.path.getsize('data/mushaf/all.json'))
if bad: sys.exit('TEXT MISMATCH')
