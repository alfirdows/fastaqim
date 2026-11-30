# Fetch the 15-line Madinah (KFGQPC V2, 1421) layout, QPC Hafs words, word tajweed markup, and 3 tafsirs from Quran.com API v4.
import json,os,time,requests
H={'User-Agent':'Mozilla/5.0 (fastaqim data build)'}
B='https://api.quran.com/api/v4/'
def get(u):
    for i in range(6):
        try:
            r=requests.get(u,headers=H,timeout=90)
            if r.status_code==200: return r.json()
            print('status',r.status_code,u)
        except Exception as e: print('err',e)
        time.sleep(2+i*3)
    raise SystemExit('failed '+u)
if not os.path.exists('tools/mushaf/raw.json'):
    out=[]
    for p in range(1,605):
        d=get(B+f'verses/by_page/{p}?mushaf=1&words=true&per_page=50&fields=juz_number,hizb_number,rub_el_hizb_number&word_fields=text_qpc_hafs,text_uthmani_tajweed,line_number,char_type_name,page_number')
        for v in d['verses']:
            for w in v['words']:
                out.append([p,v['verse_key'],v['juz_number'],v['hizb_number'],v.get('rub_el_hizb_number'),w['position'],w['char_type_name'],w['line_number'],w['text_qpc_hafs'],w.get('text_uthmani_tajweed')])
        if p%50==0: print('page',p,len(out))
    json.dump(out,open('tools/mushaf/raw.json','w'),ensure_ascii=False,separators=(',',':'))
for tid in (91,169,14):
    d0=f'data/tafsir/{tid}';os.makedirs(d0,exist_ok=True)
    for ch in range(1,115):
        f=f'{d0}/{ch}.json'
        if os.path.exists(f): continue
        res={};pg=1
        while True:
            d=get(B+f'tafsirs/{tid}/by_chapter/{ch}?per_page=50&page={pg}')
            for t in d.get('tafsirs',[]):
                if t.get('text'): res[t['verse_key'].split(':')[1]]=t['text']
            nx=(d.get('pagination') or {}).get('next_page')
            if not nx: break
            pg=nx
        json.dump(res,open(f,'w'),ensure_ascii=False,separators=(',',':'))
    print('tafsir',tid,'done')
