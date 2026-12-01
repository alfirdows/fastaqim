# Fastaqim transliteration of one vowelled Arabic word, in the same simple style as tools/adhkar/hwords.txt:
# long vowels ā ī ū, ʿ for ʿayn, ' for hamza inside a word, dh th kh gh sh, dotted ḥ ṣ ḍ ṭ ẓ,
# the article as al- (sun letters joined: ar-raḥmān), Allah as Allāh. (c) Fastaqim, all rights reserved.
import re
C={'ب':'b','ت':'t','ث':'th','ج':'j','ح':'ḥ','خ':'kh','د':'d','ذ':'dh','ر':'r','ز':'z','س':'s','ش':'sh','ص':'ṣ','ض':'ḍ','ط':'ṭ','ظ':'ẓ',
   'ع':'ʿ','غ':'gh','ف':'f','ق':'q','ك':'k','ل':'l','م':'m','ن':'n','ه':'h','و':'w','ي':'y','ء':'ʾ','أ':'ʾ','إ':'ʾ','ؤ':'ʾ','ئ':'ʾ'}
REL=('الذي','التي','الذين','اللذين','اللتين','اللاتي','اللائي','اللذان','اللتان')
SUN=set('تثدذرزسشصضطظن')
FA,DA,KA,SK,SH,TF,TD,TK,SA='َ','ُ','ِ','ْ','ّ','ً','ٌ','ٍ','ٰ'
MARKS=set([FA,DA,KA,SK,SH,TF,TD,TK,SA])
def clean(w):
    w=re.sub(r'[()\[\]{}﴾﴿*\-–0-9٠-٩؟،,.؛:!?«»"ـ]','',w)
    w=w.replace('ٱ','ا').replace('ۡ',SK).replace('۟','')
    w=re.sub(r'[ۖ-ۭ]','',w)
    return w
def units(w):
    out=[]
    for ch in w:
        if ch in MARKS:
            if out:out[-1][1].add(ch)
        else:out.append([ch,set()])
    for k,u in enumerate(out):
        if u[0]=='ا' and SH in u[1] and k:u[1].discard(SH);out[k-1][1].add(SH)   # إلاّ: shadda written on the alif
        if u[0]=='ا' and TF in u[1] and k:u[1].discard(TF);out[k-1][1].add(TF)   # جديداً: tanween written on the alif
    if out and SH in out[0][1]:out[0][1].discard(SH)   # Qur'anic joining mark on the first letter
    return out
def vow(m):
    return 'a' if FA in m else 'u' if DA in m else 'i' if KA in m else ''
def tail(U):
    # letters after a silent alif: the first one has sukun, so it closes the prefix syllable (fa-rḥam → farḥam)
    return tr('\u0640'.join([])+''.join(c+''.join(mm) for c,mm in U)).lstrip('i')
def tr(word):
    w=clean(word)
    if not w:return ''
    bare=re.sub('['+''.join(MARKS)+']','',w)
    U=units(w);n=len(U);s='';i=0
    # one-letter prefixes before the article: wa, fa, bi, li, ka
    pre=''
    if n>2 and U[0][0] in 'وفبك' and U[1][0]=='ا' and U[2][0]=='ل':
        pre={'و':'wa','ف':'fa','ب':'bi','ك':'ka'}[U[0][0]];i=1
    elif n>2 and U[0][0]=='ل' and U[1][0]=='ل' and bare.startswith('لل') and not bare.startswith('لله'):
        # lil- (li + al-)
        s='li';i=1
        nxt=U[2]
        if SH in nxt[1] and nxt[0] in SUN:s='li';i=2  # lis-sāliḥīn → li + doubled sun letter below
        else:s='lil-';i=2
    # wa / fa before a word that starts with hamza or a silent alif: "wa aḥyā", "farḥamhā", "bismika"
    if not pre and not s and n>2 and U[0][0] in 'وفب' and vow(U[0][1]) and U[1][0] in 'أإا' and not (U[1][0]=='ا' and U[2][0]=='ل'):
        p0={'و':'wa','ف':'fa','ب':'bi'}[U[0][0]]
        if U[1][0]=='ا' and not (U[1][1]-{SK}):   # silent connecting alif
            return p0+tr(''.join(c+''.join(sorted(mm)) for c,mm in U[2:])).lstrip('i') if False else p0+tail(U[2:])
        return p0+' '+tr(''.join(c+''.join(mm) for c,mm in U[1:]))
    if not pre and not s and bare in REL:return 'alla'+tr(''.join(c+''.join(mm) for c,mm in U[2:]))
    # Allah words
    if re.fullmatch(r'(و|ف|ب|ت|ل)?(ا)?لله(م)?',bare) or re.fullmatch(r'(و|ف|ب|ت)?لله',bare):
        p={'و':'wa','ف':'fa','ب':'bi','ت':'ta','ل':'li'}.get(bare[0],'') if bare[0] in 'وفبتل' and not bare.startswith('الل') and not bare.startswith('لله') else ''
        if bare.startswith('لله'):p='li'
        end=vow(U[-1][1]) if U[-1][0]=='ه' else ''
        if bare.endswith('م'):return (p+' ' if p else '')+('Allāhumma')
        core='llāh'+end if p else 'Allāh'+end
        if p in ('li',):return 'lillāh'+end
        if p:return p+core if p in ('bi','ta') else p+'llāh'+end if False else p+' Allāh'+end if p in ('wa','fa') else p+core
        return core
    while i<n:
        ch,m=U[i];nx=U[i+1] if i+1<n else None
        # article
        if ch=='ا' and nx and nx[0]=='ل' and i<=1 and (i==0 or pre) and not (m&{KA,DA}) and not (nx[1]&{FA,DA,KA}):
            third=U[i+2] if i+2<n else None
            head=(pre+(' ' if pre=='wa' or pre=='fa' else '')) if pre else ''
            if pre in ('wa','fa'):head=pre+'l-' if not(third and SH in third[1] and third[0] in SUN) else pre
            elif pre:head=pre+'l-' if not(third and SH in third[1] and third[0] in SUN) else pre
            else:head='al-' if not(third and SH in third[1] and third[0] in SUN) else 'a'
            if third and third[0]=='ل' and SH in third[1]:
                if not pre and bare in REL:s+='all'+vow(third[1]);i+=3;continue
                s+=head+'l'+vow(third[1]);i+=3;continue
            if third and SH in third[1] and third[0] in SUN:
                c=C[third[0]];s+=head+c+'-'+c+vow(third[1]);i+=3
                if TF in third[1]:s+='an'
                continue
            s+=head;i+=2
            if third and SK in third[1]:pass
            continue
        if ch=='ا':
            if i==0:s+=vow(m) or ('i' if (nx and SK in nx[1]) else 'a')
            elif s.endswith('a'):s=s[:-1]+'ā'
            elif s.endswith('an') and i==n-1:pass   # tanween fath alif
            elif s and s[-1] in 'āīū':pass
            elif i==n-1 and nx is None and s.endswith('ū'):pass   # wāw al-jamāʿa alif
            else:s+='ā'
            i+=1;continue
        if ch=='آ':s+=("'ā" if s else 'ā');i+=1;continue
        if ch=='ى':
            s=(s[:-1] if s.endswith('a') else s)+('ā' if not s.endswith(('ā','an')) else '');i+=1;continue
        if ch=='ة':
            if TF in m:s+='tan'
            elif TD in m:s+='tun'
            elif TK in m:s+='tin'
            else:v=vow(m);s+=('t'+v) if v else 'h'
            i+=1;continue
        if ch=='و' and not (m-{SK}) and s.endswith('u'):s=s[:-1]+'ū';i+=1;continue
        # letters written without vowels: a bare wāw / yāʾ after a bare consonant is read long (nushūr, jadīd)
        if ch in 'وي' and not m and i>0 and not (U[i-1][1]&{FA,DA,KA,SK,SH,TF,TD,TK}) and U[i-1][0] not in 'اوىيآ' and s and s[-1] not in 'aiuāīū':
            s+=('ū' if ch=='و' else 'ī');i+=1;continue
        if ch=='ي' and not (m-{SK}) and s.endswith('i'):s=s[:-1]+'ī';i+=1;continue
        if ch=='و' and not m and s.endswith('ū'):i+=1;continue
        if ch=='ي' and not m and i==n-1 and not s.endswith(('a','i','ī')):s+='ī';i+=1;continue
        if ch=='و' and not m and i==n-1 and not s.endswith(('a','u','ū')):s+='ū';i+=1;continue
        c=C.get(ch)
        if c is None:i+=1;continue
        if ch in 'أإؤئء' and not s:c=''
        s+=c*(2 if SH in m else 1)
        v=vow(m)
        if not v and ch=='إ':v='i'
        if not v and ch=='أ' and not s.strip("'"):v='a'
        s+=v
        if SA in m:s=(s[:-1] if s.endswith('a') else s)+'ā'
        if TF in m:s+='an'
        elif TD in m:s+='un'
        elif TK in m:s+='in'
        i+=1
    s=s.replace('ʾʾ','ʾ').replace('aā','ā').replace('-ʾ','-')
    if pre and not s.startswith(pre):s=pre+s
    return s
if __name__=='__main__':
    import sys
    R=__file__.rsplit('/tools/',1)[0]+'/'
    good=bad=0
    for l in open(R+'tools/adhkar/hwords.txt',encoding='utf8'):
        if l.startswith('#') or '|' not in l:continue
        a,t,_=l.rstrip('\n').split('|',2)
        g=tr(a)
        if g.replace(' ','').lower()==t.replace(' ','').lower():good+=1
        else:
            bad+=1
            if bad<=40:print(a,'|',t,'| got',g)
    print('match',good,'diff',bad)
