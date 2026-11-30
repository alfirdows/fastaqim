import json,os,requests
os.makedirs('tools/mushaf/probe',exist_ok=True)
H={'User-Agent':'Mozilla/5.0'}
def g(u,f):
    try:
        r=requests.get(u,headers=H,timeout=60);open('tools/mushaf/probe/'+f,'w').write(r.text[:200000]);print(f,r.status_code,len(r.text))
    except Exception as e: print(f,'ERR',e)
B='https://api.quran.com/api/v4/'
wf='text_qpc_hafs,text_uthmani,text_uthmani_tajweed,text_qpc_hafs_tajweed,line_number,page_number,code_v1,code_v2,v1_page,v2_page,char_type_name,text_indopak'
g(B+'verses/by_page/3?words=true&per_page=50&word_fields='+wf+'&fields=text_qpc_hafs,text_uthmani_tajweed,text_qpc_hafs_tajweed,juz_number,hizb_number,rub_el_hizb_number,page_number&mushaf=1','p3_m1.json')
g(B+'verses/by_page/3?words=true&per_page=50&word_fields=text_qpc_hafs,line_number&mushaf=2','p3_m2.json')
g(B+'verses/by_page/3?words=true&per_page=50&word_fields=text_qpc_hafs,line_number&mushaf=5','p3_m5.json')
g(B+'resources/tafsirs','tafsirs.json')
g(B+'resources/translations','translations.json')
g(B+'resources/chapter_reciters','rec.json')
g(B+'quran/tafsirs/91?chapter_number=112','t91.json')
g(B+'quran/tafsirs/169?chapter_number=112','t169.json')
g(B+'quran/verses/uthmani_tajweed?chapter_number=112','tj112.json')
g('https://qul.tarteel.ai/resources/mushaf-layout','qul_layout.html')
g('https://qul.tarteel.ai/resources/quran-script','qul_script.html')
g('https://raw.githubusercontent.com/spa5k/tafsir_api/main/tafsir/editions.json','spa5k.json')
# rerun
