#!/usr/bin/env python3
"""Builds data/mutashabih.json: for each ayah, the other ayat that share a run of >= 5 identical words
(diacritics ignored), found by comparing data/mushaf/all.json. Plain text matching, no interpretation.
Run from the repo root: python3 tools/mutashabih/build.py"""
import json,re,collections
d=json.load(open('data/mushaf/all.json',encoding='utf8'))
def walk(o):
    if isinstance(o,list):
        if len(o)==2 and isinstance(o[0],str) and re.match(r'^\d+:\d+$',o[0]) and isinstance(o[1],str): yield o
        else:
            for x in o: yield from walk(x)
    elif isinstance(o,dict):
        for x in o.values(): yield from walk(x)
ay=collections.OrderedDict()
for k,t in walk(d['p']):
    if not t.startswith('#'): ay.setdefault(k,[]).append(t)
def norm(w):
    w=re.sub(r'<[^>]+>','',w);w=re.sub(r'[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]','',w)
    return w.replace('ٱ','ا').replace('أ','ا').replace('إ','ا').replace('آ','ا').replace('ى','ي')
W={k:[x for x in (norm(w) for w in v) if x] for k,v in ay.items()}
N=5;idx=collections.defaultdict(set)
for k,ws in W.items():
    for i in range(len(ws)-N+1): idx[tuple(ws[i:i+N])].add(k)
def run(a,b):
    best=0;A,B=W[a],W[b]
    for i in range(len(A)):
        for j in range(len(B)):
            n=0
            while i+n<len(A) and j+n<len(B) and A[i+n]==B[j+n]: n+=1
            best=max(best,n)
    return best
pairs=collections.defaultdict(set)
for g,ks in idx.items():
    if 1<len(ks)<=12:
        for a in ks:
            for b in ks:
                if a!=b: pairs[a].add(b)
out={}
key=lambda k:tuple(map(int,k.split(':')))
for a in sorted(pairs,key=key):
    r=sorted(((run(a,b),b) for b in pairs[a]),key=lambda x:(-x[0],key(x[1])))[:8]
    out[a]=[[b,n] for n,b in r]
json.dump(out,open('data/mutashabih.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print(len(out),'ayat with a similar one')
