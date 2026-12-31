/* Fastaqim "Your coach" (8 Dec 2026)  (c) Fastaqim, all rights reserved.
   A personal planning coach made of plain rules: free, works offline, no AI service, no subscription.
   - Three ways to make a schedule: easy questions (FQCO), a ready template, or build it yourself (My week).
   - "What lifts you up": nasheeds (voice only), Qur'an, lectures, stories, podcasts, a walk, wudu... saved in S.wk.mot.
     When the person is stuck or behind, the coach suggests one of THEIR own things, plus one small next step.
   - Morning "Working today?" Yes / Day off (hides today's work blocks with day overrides; undo any time).
   - Reminders: every planned time and every timed to-do becomes a push with a half-line from the Qur'an or a sahih/hasan hadith.
   Lines are only Qur'an (Quran.com) or sahih/hasan hadith (sunnah.com). No proverbs shown as hadith. No music, no images of beings.
   Data: S.wk.mot {c:[cats], it:[{id,c,t,u}], en:energy, tone}, S.wk.wq {date:{a:'yes'|'no',ids:[]}}. Blocks: S.life.sch with co:1. */
(function(){'use strict';
if(typeof S!=='object'||typeof openSheet!=='function')return;
const CD={"Starting is the hardest part. Make it tiny.":["Jalqabuun kan caalaa ulfaatu. Baay'ee xiqqeessi.", "Bilowgu waa qaybta ugu adag. Aad u yaree."],"Low energy is real. Recharge first, then one easy step.":["Humni xiqqaachuun dhugaadha. Dura humna haaromsi, achii tarkaanfii salphaa tokko.", "Tamar yari waa run. Marka hore naso, kadib hal tallaabo fudud."],"No guilt. Let’s re-plan the rest of today.":["Komii hin qabu. Kan har'aa hafe haa irra deebinee karoorfannu.", "Eed ma leh. Aan dib u qorsheyno inta maanta hartay."],"Put the phone face down in another room.":["Bilbila garagalchiitii kutaa biraa keessa kaa'i.", "Telefoonka foorara dhig oo qol kale geli."],"First, something you like:":["Dura, waan ati jaallattu:", "Marka hore, wax aad jeceshahay:"],"Then just this:":["Achii kana qofa:", "Kadib kan kaliya:"],"First step:":["Tarkaanfii jalqabaa:", "Tallaabada koowaad:"],"Now:":["Amma:", "Hadda:"],"Play a nasheed you love (voice only).":["Nashiidaa jaallattu taphachiisi (sagalee qofa).", "Shid anaashiid aad jeceshahay (cod kaliya)."],"Listen to a few ayat with a reciter you love.":["Qaari'ii jaallattuun aayatoota muraasa dhaggeeffadhu.", "Dhageyso aayado yar oo qaari aad jeceshahay."],"Put on a short Islamic lecture.":["Lakcii Islaamaa gabaabaa banadhu.", "Shid muxaadaro Islaami ah oo gaaban."],"Listen to one story of a prophet or a sahabi.":["Seenaa nabii ykn sahaabaa tokko dhaggeeffadhu.", "Dhageyso hal sheeko nebi ama saxaabi."],"Put on a motivating podcast episode.":["Kutaa podcast kakaasaa banadhu.", "Shid qayb podcast dhiirrigelin ah."],"Walk for 5 minutes, then come back to this.":["Daqiiqaa 5 deemi, achii gara kanaatti deebi'i.", "Soco 5 daqiiqo, kadib ku soo noqo tan."],"10 squats or wall push-ups to wake your body.":["Qaama kee dammaqsuuf taa'ee ka'uu ykn dhagaa irratti dhiibuu 10.", "10 fadhi-kac ama riixitaan derbiga si jirkaagu u kaco."],"Make wudu. Cool water wakes the body.":["Wuduu fudhadhu. Bishaan qabbanaawaan qaama dammaqsa.", "Weyso qaado. Biyaha qabow jirka ayay kiciyaan."],"Step outside for fresh air and daylight.":["Qilleensa haaraa fi ifa guyyaaf alatti ba'i.", "U bax dibadda hawo nadiif ah iyo iftiin."],"Call or message someone who lifts you.":["Nama si kakaasu bilbili ykn ergaa ergi.", "Wac ama fariin u dir qof ku dhiirrigeliya."],"Clear one small spot, like your desk.":["Bakka xiqqaa tokko qulqulleessi, akka minjaala kee.", "Nadiifi meel yar, sida miiskaaga."],"Make a warm drink, then start.":["Dhugaatii ho'aa qopheessi, achii jalqabi.", "Samee cabitaan kulul, kadib bilow."],"Move to a different spot to work.":["Hojjechuuf bakka biraatti ce'i.", "U guur meel kale si aad u shaqayso."],"Nothing else planned today.":["Har'a waan biraa hin karoorfamne.", "Maanta wax kale looma qorsheyn."],"Nothing to move today.":["Har'a wanti jijjiiramu hin jiru.", "Maanta wax la raro ma jiro."],"From your Nasheeds list":["Tarree nashiidaa kee irraa", "Liiska anaashiidkaaga"],"Nasheeds here mean voice only: no instruments, no music.":["Nashiidaan asitti sagalee qofa: meeshaa muuziqaa malee.", "Anaashiidka halkan waa cod kaliya: qalab muusig ma leh."],"Only nasheeds with voice alone, men’s voices. Your list stays private.":["Nashiidaa sagalee qofaa, sagalee dhiiraa qofa. Tarreen kee dhuunfaa keeti.", "Anaashiid cod kaliya ah, codadka ragga. Liiskaagu waa sir."],"Links start with https://":["Liinkiin https:// jedhee jalqaba", "Xiriirku wuxuu ku bilaabmaa https://"],"Remove":["Haqi", "Ka saar"],"Add":["Dabali", "Ku dar"],"min":["daq", "daq"],"h":["sa'a", "saac"],"Weekdays":["Guyyoota hojii", "Maalmaha shaqada"],"Weekend":["Dhuma torbanii", "Dhammaadka toddobaadka"],"Every day":["Guyyaa guyyaan", "Maalin kasta"],"moves with salah time":["yeroo salaataa waliin socha'a", "wuxuu la socdaa waqtiga salaadda"],"Your work hours, salah anchors, a walk and family time.":["Sa'aatii hojii kee, salaata, deemsa fi yeroo maatii.", "Saacadaha shaqadaada, salaadda, socod iyo waqti qoys."],"Classes, homework after Asr, revision after Isha.":["Barnoota, hojii manaa Asrii booda, irra deebii Ishaa'ii booda.", "Casharro, layli Casarka kadib, dib u eegis Cishaha kadib."],"Your focus block at your best-energy time, chores, learning.":["Yeroo xiyyeeffannaa yeroo humni kee caalutti, hojii manaa, barumsa.", "Waqtiga fiirsashada markaad tamar badan tahay, shaqada guriga, waxbarasho."],"New memorising after Fajr, review spread through the day.":["Hifzii haaraa Fajrii booda, irra deebiin guyyaa guutuu.", "Xifdi cusub Fajarka kadib, dib u eegis maalinta oo dhan."],"Make my schedule":["Sagantaa koo hojjedhu", "Samee jadwalkayga"],"Your coach":["Gorsaa kee","Tababbarahaaga"],"I’m stuck":["Na qabate","Waan xayirmay"],"Make my schedule":["Sagantaa koo hojjedhu","Samee jadwalkayga"],"Working today?":["Har'a ni hojjettaa?","Maanta ma shaqaynaysaa?"],"Yes":["Eeyyee","Haa"],"Day off":["Boqonnaa","Fasax"],"Day off today. Work items are hidden.":["Har'a boqonnaadha. Hojiin dhokfameera.","Maanta waa fasax. Shaqada waa la qariyey."],"Undo":["Deebisi","Ka noqo"],"Answer a few questions":["Gaaffilee muraasa deebisi","Ka jawaab su'aalo yar"],"I build it from your answers. About 3 minutes.":["Deebii kee irraa nan ijaara. Daqiiqaa 3 qofa.","Jawaabahaaga ayaan ka dhisaa. Qiyaastii 3 daqiiqo."],"Start from a ready template":["Qophii irraa jalqabi","Ka bilow qaab diyaar ah"],"Work day, student, at home, hifz, gentle restart.":["Guyyaa hojii, barataa, mana, hifzii, jalqaba salphaa.","Maalin shaqo, arday, guriga, xifdi, bilow fudud."],"Build it myself":["Ofii koo ijaara","Anigu dhiso"],"Add blocks to your week by hand.":["Torban keetti harkaan dabali.","Gacanta ku dar toddobaadkaaga."],"What lifts you up":["Wanta si kakaasu","Waxa ku kiciya"],"Tell me what lifts you up":["Wanta si kakaasu natti himi","Ii sheeg waxa ku kiciya"],"So I can suggest it when you’re stuck or behind.":["Yeroo si qabatu akka siif yaadachiisuuf.","Si aan kuu soo jeediyo markaad xayirantid."],"Change":["Jijjiiri","Beddel"],"Reminders":["Yaadachiiftuu","Xasuusin"],"At each planned time, with a short line from the Qur’an or Sunnah.":["Yeroo karoorfame hundatti, sarara gabaabaa Qur'aana ykn Sunnaa irraa.","Waqti kasta oo la qorsheeyey, sadar gaaban oo Qur'aan ama Sunno ah."],"On":["Banaa","Shidan"],"Turn on":["Bani","Shid"],"What gets you moving when you’re stuck?":["Yeroo si qabatu maaltu si socho'sa?","Maxaa ku dhaqaajiya markaad xayirantid?"],"Pick as many as you like.":["Hamma barbaadde filadhu.","Dooro inta aad rabto."],"Nasheeds (voice only)":["Nashiidaa (sagalee qofa)","Anaashiid (cod kaliya)"],"Qur’an recitation":["Qiraa'ata Qur'aanaa","Akhriska Qur'aanka"],"Islamic lectures":["Lakcii Islaamaa","Muxaadarooyin Islaami ah"],"Stories of the prophets and sahabah":["Seenaa nabiyyootaa fi sahaabaa","Sheekooyinka nebiyada iyo saxaabada"],"Motivational podcasts":["Podcast kakaasaa","Podcast dhiirrigelin"],"A short walk":["Deemsa gabaabaa","Socod gaaban"],"Quick workout":["Sochii saffisaa","Jimicsi degdeg ah"],"Wudu / cool water":["Wuduu / bishaan qabbanaawaa","Weyso / biyo qabow"],"Fresh air and daylight":["Qilleensa haaraa fi ifa guyyaa","Hawo nadiif ah iyo iftiin"],"Call or message someone":["Nama bilbili ykn ergaa ergi","Wac ama u dir fariin qof"],"Tidy one small spot":["Bakka xiqqaa tokko qulqulleessi","Nadiifi meel yar"],"A warm drink":["Dhugaatii ho'aa","Cabitaan kulul"],"Change of place":["Bakka jijjiiruu","Beddel goobta"],"Which ones? Add the names you love.":["Kam? Maqaa jaallattu dabali.","Kuwee? Ku dar magacyada aad jeceshahay."],"Name":["Maqaa","Magac"],"Link (optional)":["Liinkii (yoo barbaachise)","Xiriir (ikhtiyaari)"],"When is your energy usually best?":["Humni kee yeroo kam caalaa?","Goorma ayuu tamartaadu ugu fiican yahay?"],"I’ll put focus work there.":["Hojii xiyyeeffannaa achitti nan kaa'a.","Shaqada fiirsashada halkaas ayaan dhigayaa."],"Morning":["Ganama","Subax"],"Afternoon":["Waaree booda","Galab"],"Evening":["Galgala","Fiid"],"Late night":["Halkan","Habeen dambe"],"When you fall behind, how should I talk to you?":["Yeroo duubatti hafte akkamiin sitti haasa'u?","Markaad dib u dhacdo, sideen kuula hadlaa?"],"Calm and gentle":["Tasgabbii fi gammachuun","Deggan oo jilicsan"],"Short and direct":["Gabaabaa fi kallattii","Gaaban oo toos ah"],"Just show me the next step":["Tarkaanfii itti aanu qofa natti agarsiisi","Ii tus tallaabada xigta oo kaliya"],"Saved. I’ll use these when you need a lift.":["Kuufameera. Yeroo barbaachisutti nan fayyadama.","Waa la kaydiyey. Waan isticmaali doonaa markaad u baahato."],"What’s going on?":["Maaltu jira?","Maxaa jira?"],"I can’t start":["Jalqabuu hin danda'u","Ma bilaabi karo"],"Too tired":["Baay'ee dadhabeera","Aad baan u daalanahay"],"Too much to do":["Hojiin baay'ee na irra jira","Shaqo badan ayaa ii taal"],"I’m behind":["Duubatti hafeera","Dib baan u dhacay"],"Phone keeps pulling me":["Bilbilli na harkisa","Telefoonka ayaa i jiidaya"],"Done, I’m back":["Xumureera, deebi'eera","Waan dhammeeyey, waan soo laabtay"],"Another idea":["Yaada biraa","Fikrad kale"],"Push the rest of today 30 min later":["Kan har'aa hafe daqiiqaa 30 booda godhi","Inta maanta hartay 30 daqiiqo dib u dhig"],"Push the rest of today 1 hour later":["Kan har'aa hafe sa'aatii 1 booda godhi","Inta maanta hartay 1 saac dib u dhig"],"Moved. Your later items stay in order.":["Jijjiirameera. Wanti booda jiru tartiiba isaanii eegatu.","Waa la raray. Waxyaabaha dambe way kala horreeyaan."],"Pick ONE for now":["Amma TOKKO filadhu","Hadda dooro MID"],"The rest can wait. Tap the one that matters most.":["Kan hafe ni eeguu danda'a. Kan caalaa barbaachisu tuqi.","Inta kale way sugi karaan. Taabo midka ugu muhiimsan."],"Ready templates":["Qophiilee qophaa'an","Qaabab diyaar ah"],"Use this template":["Qophii kana fayyadami","Isticmaal qaabkan"],"Replaces the plan the coach made before. Things you added yourself stay.":["Karoora gorsaan dura hojjete bakka bu'a. Wanti ati dabalte ni hafa.","Wuxuu beddelaa qorshihii tababbaruhu sameeyey. Wixii aad adigu ku dartay way sii jiraan."],"Template added to your week":["Qophiin torban keetti dabalameera","Qaabka waa lagu daray toddobaadkaaga"],"Work day":["Guyyaa hojii","Maalin shaqo"],"Student":["Barataa","Arday"],"Day at home":["Guyyaa mana","Maalin guriga"],"Hifz focus":["Xiyyeeffannaa hifzii","Diirad xifdi"],"Gentle restart":["Jalqaba salphaa","Bilow fudud"],"Few anchors for low-energy days.":["Guyyoota humni xiqqaatuuf qabduu muraasa.","Barro yar oo maalmaha tamarta yar."],"Next":["Itti aanu","Xiga"],"Back":["Duubatti","Dib u noqo"],"Skip":["Darbi","Ka bood"],"Save":["Kuusi","Kaydi"],"Open":["Bani","Fur"],"Play it":["Taphachiisi","Shid"],"Up now":["Amma","Hadda"],"Nothing slipped. Keep going.":["Homtuu hin hafne. Itti fufi.","Waxba kama dhicin. Sii wad."]};
const X=(en,ar,om,so)=>L==='ar'?ar:(LI===0&&om)?om:(LI===1&&so)?so:(LI>=0&&CD[en])?CD[en][LI]:(LI>=0&&typeof DICT==='object'&&DICT[en])?DICT[en][LI]:en;
const pad=n=>String(n).padStart(2,'0'),hm=m=>pad(Math.floor(((m%1440)+1440)%1440/60))+':'+pad(((m%60)+60)%60),toM=s=>{const[h,m]=String(s).split(':').map(Number);return h*60+(m||0)};
const fm=m=>f12(hm(m)),IC=(n,s)=>`<i class="ph ph-${n}"${s?` style="font-size:${s}px"`:''}></i>`,uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const E=s=>typeof esc==='function'?esc(s):String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const today=()=>dkey(NOW()),nowM=()=>{const d=NOW();return d.getHours()*60+d.getMinutes()};
const WK=()=>(S.wk=S.wk||{},S.wk.ov=S.wk.ov||{},S.wk.off=S.wk.off||{},S.wk.sd=S.wk.sd||{},S.wk);
const LFs=()=>(S.life=S.life||{},S.life.sch=S.life.sch||[],S.life.sch);
const M=()=>{const w=WK();w.mot=w.mot||{};const m=w.mot;m.c=m.c||[];m.it=m.it||[];return m};
const sal=k=>{try{return FQV.salFor(k||today())}catch(e){return{fajr:330,dhuhr:720,asr:900,maghrib:1020,isha:1110}}};
const okUrl=u=>/^https?:\/\/[^\s]+$/i.test(String(u||''));
const AR_=n=>typeof AR==='function'?AR(n):n;

/* ---------------- lines: Qur'an (Sahih International) and sahih/hasan hadith only ---------------- */
const LN=[
 {k:'hard',ar:'إِنَّ مَعَ الْعُسْرِ يُسْرًا',en:'Indeed, with hardship comes ease.',r:'Qur’an 94:6',ra:'القرآن ٩٤:٦',u:'https://quran.com/94/6'},
 {k:'go',ar:'فَإِذَا فَرَغْتَ فَانصَبْ',en:'So when you have finished, then stand up.',r:'Qur’an 94:7',ra:'القرآن ٩٤:٧',u:'https://quran.com/94/7'},
 {k:'much',ar:'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا',en:'Allah does not charge a soul except with what it can bear.',r:'Qur’an 2:286',ra:'القرآن ٢:٢٨٦',u:'https://quran.com/2/286'},
 {k:'start',ar:'فَإِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى اللَّهِ',en:'When you have decided, rely upon Allah.',r:'Qur’an 3:159',ra:'القرآن ٣:١٥٩',u:'https://quran.com/3/159'},
 {k:'go',ar:'وَالَّذِينَ جَاهَدُوا فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا',en:'Those who strive for Us, We will surely guide them to Our ways.',r:'Qur’an 29:69',ra:'القرآن ٢٩:٦٩',u:'https://quran.com/29/69'},
 {k:'go',ar:'وَأَن لَّيْسَ لِلْإِنسَانِ إِلَّا مَا سَعَىٰ',en:'And that there is not for man except that for which he strives.',r:'Qur’an 53:39',ra:'القرآن ٥٣:٣٩',u:'https://quran.com/53/39'},
 {k:'behind',ar:'لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ',en:'Do not despair of the mercy of Allah.',r:'Qur’an 39:53',ra:'القرآن ٣٩:٥٣',u:'https://quran.com/39/53'},
 {k:'start',ar:'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ',en:'Whoever relies upon Allah, He is sufficient for him.',r:'Qur’an 65:3',ra:'القرآن ٦٥:٣',u:'https://quran.com/65/3'},
 {k:'start',ar:'احْرِصْ عَلَى مَا يَنْفَعُكَ وَاسْتَعِنْ بِاللَّهِ وَلَا تَعْجِزْ',en:'Be eager for what benefits you, seek Allah’s help, and do not give up.',r:'Sahih Muslim 2664',ra:'صحيح مسلم ٢٦٦٤',u:'https://sunnah.com/muslim:2664'},
 {k:'behind',ar:'أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ',en:'The most beloved deed to Allah is the most constant, even if little.',r:'Sahih al-Bukhari 6464',ra:'صحيح البخاري ٦٤٦٤',u:'https://sunnah.com/bukhari:6464'},
 {k:'go',ar:'نِعْمَتَانِ مَغْبُونٌ فِيهِمَا كَثِيرٌ مِنَ النَّاسِ الصِّحَّةُ وَالْفَرَاغُ',en:'Two blessings many people lose: health and free time.',r:'Sahih al-Bukhari 6412',ra:'صحيح البخاري ٦٤١٢',u:'https://sunnah.com/bukhari:6412'},
 {k:'tired',ar:'وَاسْتَعِينُوا بِالْغَدْوَةِ وَالرَّوْحَةِ وَشَيْءٍ مِنَ الدُّلْجَةِ',en:'Gain strength in the mornings, the afternoons and part of the night.',r:'Sahih al-Bukhari 39',ra:'صحيح البخاري ٣٩',u:'https://sunnah.com/bukhari:39'},
 {k:'morning',ar:'اللَّهُمَّ بَارِكْ لأُمَّتِي فِي بُكُورِهَا',en:'O Allah, bless my Ummah in their early mornings.',r:'Jami at-Tirmidhi 1212 (hasan)',ra:'جامع الترمذي ١٢١٢ (حسن)',u:'https://sunnah.com/tirmidhi:1212'},
 {k:'tired',ar:'فَأَصْبَحَ نَشِيطًا طَيِّبَ النَّفْسِ',en:'After wudu and salah, he rises energetic and in good spirits.',r:'Sahih al-Bukhari 1142',ra:'صحيح البخاري ١١٤٢',u:'https://sunnah.com/bukhari:1142'},
 {k:'help',ar:'وَاللَّهُ فِي عَوْنِ الْعَبْدِ مَا كَانَ الْعَبْدُ فِي عَوْنِ أَخِيهِ',en:'Allah helps a servant as long as he helps his brother.',r:'Sahih Muslim 2699',ra:'صحيح مسلم ٢٦٩٩',u:'https://sunnah.com/muslim:2699'}];
const dayN=()=>Math.floor(NOW().getTime()/864e5);
/* the hadith about early mornings only from Fajr time until noon (reports 73 and 74) */
const lnAt=h=>h>=4&&h<12?LN:LN.filter(x=>x.k!=='morning');
function line(kind,salt){const l=kind?LN.filter(x=>x.k===kind):lnAt(NOW().getHours()),p=l.length?l:LN;return p[((salt||0)+dayN())%p.length]}
const lineTx=x=>L==='ar'?x.ar:x.en,refTx=x=>L==='ar'?x.ra:x.r;
function lineHTML(x){return `<a class="pl-ln" href="${x.u}"><span class="ar" lang="ar" dir="rtl">${x.ar}</span>${L==='ar'?'':`<span class="pl-lt">“${E(x.en)}”</span>`}<small>${E(refTx(x))} ${IC('arrow-up-right',11)}</small></a>`}

/* ---------------- what lifts you up ---------------- */
const MC=()=>[
 ['nasheed','microphone-stage',X('Nasheeds (voice only)','أناشيد (بالصوت فقط)'),1],
 ['quran','book-open-text',X('Qur’an recitation','تلاوة القرآن'),0],
 ['lecture','graduation-cap',X('Islamic lectures','محاضرات إسلامية'),1],
 ['story','book-bookmark',X('Stories of the prophets and sahabah','قصص الأنبياء والصحابة'),1],
 ['podcast','headphones',X('Motivational podcasts','بودكاست تحفيزي'),1],
 ['walk','footprints',X('A short walk','مشي قصير'),0],
 ['workout','barbell',X('Quick workout','تمرين سريع'),0],
 ['wudu','drop',X('Wudu / cool water','الوضوء / ماء بارد'),0],
 ['air','sun',X('Fresh air and daylight','هواء نقي وضوء النهار'),0],
 ['call','phone',X('Call or message someone','اتصال أو رسالة لشخص'),0],
 ['tidy','broom',X('Tidy one small spot','ترتيب مكان صغير'),0],
 ['drink','coffee',X('A warm drink','مشروب دافئ'),0],
 ['place','map-pin',X('Change of place','تغيير المكان'),0]];
const mcOf=c=>MC().find(x=>x[0]===c);
/* one idea from what they chose: their own named item first, then the category */
function idea(salt,prefer){const m=M();let cs=m.c.slice();if(!cs.length)cs=['wudu','walk','quran','air'];
 /* 8 Dec: "Another idea" went back and forth between 2 ideas. Now: their own picks that fit first, then every other idea
    that fits (seated ones first when tired), so each tap shows something new. */
 if(prefer){const p=cs.filter(c=>prefer.includes(c));cs=p.concat(prefer.filter(c=>!p.includes(c)))}
 else cs=cs.concat(['wudu','walk','air','drink','tidy','quran','sit','dhikr','water'].filter(c=>!cs.includes(c)));
 const c=cs[((salt||0)+dayN())%cs.length];
 let named=m.it.filter(i=>i.c===c);if(c==='nasheed'){try{named=named.concat((tItems('nasheeds')||[]).filter(n=>n&&n.t).map(n=>({c,t:n.t,u:(String(n.n||'').match(/https?:\/\/\S+/)||[])[0]})))}catch(e){}}
 const it=named.length?named[((salt||0)+dayN())%named.length]:null,nm=it?'“'+it.t+'”':'';
 const T_={nasheed:nm?X('Play '+nm+' and let it wake you up.','شغّل '+nm+' ودعه يوقظ همّتك.','“'+it.t+'” taphachiisi.','Shid '+nm+'.'):X('Play a nasheed you love (voice only).','شغّل نشيدًا تحبه (بالصوت فقط).'),
  quran:X('Listen to a few ayat with a reciter you love.','استمع لآيات بصوت قارئ تحبه.'),
  lecture:nm?X('Listen to '+nm+' for 10 minutes.','استمع إلى '+nm+' عشر دقائق.'):X('Put on a short Islamic lecture.','شغّل محاضرة إسلامية قصيرة.'),
  story:nm?X('Listen to '+nm+'.','استمع إلى '+nm+'.'):X('Listen to one story of a prophet or a sahabi.','استمع لقصة نبي أو صحابي.'),
  podcast:nm?X('Put on '+nm+'.','شغّل '+nm+'.'):X('Put on a motivating podcast episode.','شغّل حلقة بودكاست تحفيزية.'),
  walk:X('Walk for 5 minutes, then come back to this.','امشِ ٥ دقائق ثم ارجع لهذا.'),
  workout:X('10 squats or wall push-ups to wake your body.','١٠ قرفصاء أو ضغط على الجدار لتنشيط جسمك.'),
  wudu:X('Make wudu. Cool water wakes the body.','توضأ؛ الماء البارد ينشّط الجسم.'),
  air:X('Step outside for fresh air and daylight.','اخرج قليلًا لهواء نقي وضوء النهار.'),
  call:nm?X('Call '+nm+' for a few minutes.','اتصل بـ'+nm+' دقائق قليلة.'):X('Call or message someone who lifts you.','اتصل أو راسل شخصًا يرفع همّتك.'),
  tidy:X('Clear one small spot, like your desk.','رتّب مكانًا صغيرًا، مثل مكتبك.'),
  drink:X('Make a warm drink, then start.','حضّر مشروبًا دافئًا ثم ابدأ.'),
  place:X('Move to a different spot to work.','انتقل إلى مكان آخر للعمل.'),
  sit:X('Stay where you are. Sit up, roll your shoulders, take three slow breaths.','ابقَ مكانك. اعتدل في جلستك وحرّك كتفيك وخذ ثلاثة أنفاس هادئة.','Achuma jirtutti hafi. Ol taa’i, garbaa sochoosi, si suuta sadii hafuura baafadhu.','Meesha aad joogto joog. Toos u fadhiiso, garbaha dhaqaaji, saddex neef oo tartiib ah qaado.'),
  dhikr:X('Right where you are, say SubhanAllah 10 times.','وأنت في مكانك، قل سبحان الله ١٠ مرات.','Achuma jirtutti, SubhanAllah si 10 jedhi.','Meesha aad joogto, dheh SubhanAllah 10 jeer.'),
  water:X('Take a few sips of water. Your body needs it.','اشرب رشفات من الماء؛ جسمك يحتاجه.','Bishaan muraasa dhugi. Qaamni kee ni barbaachisa.','Cab dhowr qurub oo biyo ah. Jidhkaagu wuu u baahan yahay.')};
 return{c,ic:(mcOf(c)||[])[1]||{sit:'armchair',dhikr:'circles-three',water:'drop-half'}[c]||'lightning',tx:T_[c]||T_.wudu,u:it&&okUrl(it.u)?it.u:null}}
function ideaAct(d){if(d.u){location.href=d.u;return}
 if(d.c==='quran'){closeSheet();go('quran');return}
 if(d.c==='nasheed'){closeSheet();openTool('nasheeds');return}}

/* ---------------- today: now, next step, what slipped ---------------- */
function todayRows(){const k=today(),sd=(WK().sd[k]||{});let l=[];try{l=FQWK.blocksOn(k).filter(x=>!x.lay)}catch(e){}
 return l.map(x=>{const b=LFs().find(z=>z.id===x.sid)||{},st=(b.st||[]),done=st.filter(s=>(sd[x.sid]||[]).includes(s.id));
  return{sid:x.sid,t:x.t,a:x.a,b:x.b,k:x.k,done:(sd[x.sid]||[]).includes('_d'),step:(st.find(s=>!(sd[x.sid]||[]).includes(s.id))||{}).t}}).sort((p,q)=>p.a-q.a)}
function state(){const n=nowM(),r=todayRows(),now=r.find(x=>!x.done&&x.a<=n&&n<x.b),slip=r.filter(x=>!x.done&&x.b<=n&&x.b>n-360&&x.k!=='fix'),nx=r.find(x=>!x.done&&x.a>n);return{now,slip,nx,rows:r,n}}

/* ---------------- Working today? ---------------- */
const isWork=b=>b&&(b.sec==='work'||b.wk==='work');
function workToday(){const k=today(),g=NOW().getDay();try{return LFs().filter(b=>isWork(b)&&FQWK.mine(b)&&(b.d||[]).includes(g))}catch(e){return[]}}
function wq(){const w=WK();w.wq=w.wq||{};return w.wq}
function setWork(yes){const k=today(),w=WK(),q=wq(),prev=JSON.stringify({ov:w.ov[k]||null,off:w.off[k],q:q[k]||null});
 const ov=(w.ov[k]=w.ov[k]||{});if(q[k]&&q[k].ids)q[k].ids.forEach(id=>{if(ov[id]==='x')delete ov[id]});
 if(yes){w.off[k]=false;q[k]={a:'yes'}}else{const ids=workToday().map(b=>b.id);ids.forEach(id=>ov[id]='x');w.off[k]=true;q[k]={a:'no',ids}}
 if(!Object.keys(ov).length)delete w.ov[k];
 Object.keys(q).filter(d=>d<dkey(new Date(NOW().getTime()-14*864e5))).forEach(d=>delete q[d]);
 save();vib(10);rer();
 if(!yes)undoToast(X('Day off today. Work items are hidden.','يوم إجازة اليوم. أُخفيت مواعيد العمل.'),()=>{const p=JSON.parse(prev);if(p.ov)w.ov[k]=p.ov;else delete w.ov[k];if(p.off==null)delete w.off[k];else w.off[k]=p.off;if(p.q)q[k]=p.q;else delete q[k];save();rer()})}
function workHTML(){const k=today(),q=wq()[k],n=nowM(),s=sal();
 if(q&&q.a==='no')return `<div class="pl-wq off">${IC('coffee',16)}<span>${X('Day off today. Work items are hidden.','يوم إجازة اليوم. أُخفيت مواعيد العمل.')}</span><button class="pl-lk" data-plw="yes">${X('Undo','تراجع')}</button></div>`;
 if(q||!workToday().length||n<s.fajr-60||n>13*60)return '';
 return `<div class="pl-wq"><b>${IC('briefcase',17)}${X('Working today?','هل تعمل اليوم؟')}</b><div class="pl-yn"><button data-plw="yes">${X('Yes','نعم')}</button><button data-plw="no">${X('Day off','إجازة')}</button></div></div>`}

/* ---------------- Home card ---------------- */
function card(){const st=state(),m=M(),k=today();let msg='';
 if(st.slip.length){const t=m.tone==='direct'?X(st.slip.length+' planned '+(st.slip.length>1?'items':'item')+' slipped. Pick one and restart.','فاتك '+AR_(st.slip.length)+' من المخطط. اختر واحدًا وابدأ من جديد.','Wanti karoorfame '+st.slip.length+' darbeera. Tokko filadhuu irra jalqabi.',st.slip.length+' shay ayaa dhaafay. Dooro mid oo dib u bilow.'):m.tone==='step'?X('Next step: '+(st.now?(st.now.step||st.now.t):st.nx?st.nx.t:st.slip[0].t),'الخطوة التالية: '+(st.now?(st.now.step||st.now.t):st.nx?st.nx.t:st.slip[0].t)):X(st.slip.length+' planned '+(st.slip.length>1?'items':'item')+' slipped by. That’s fine. Let’s pick up from here.','فاتك '+AR_(st.slip.length)+' من المخطط، لا بأس. لنكمل من هنا.','Wanti karoorfame '+st.slip.length+' darbeera. Rakkoo hin qabu. Asii haa itti fufnu.',st.slip.length+' shay oo la qorsheeyey ayaa dhaafay. Waa caadi. Aan halkan ka sii wadno.');
  msg=`<p class="pl-m warn">${E(t)}</p>`}
 else if(st.now)msg=`<p class="pl-m"><span class="pl-now"><i></i>${X('Up now','الآن')}</span><b dir="auto">${E(st.now.t)}</b>${st.now.step?`<small dir="auto">${X('First step:','أول خطوة:')} ${E(st.now.step)}</small>`:''}</p>`;
 const ln=line(st.slip.length?'behind':nowM()<sal().dhuhr?'morning':null,3);
 return `<section class="pl-c" id="plC"><div class="pl-h"><span class="pl-ic">${IC('signpost',18)}</span><b>${X('Your coach','مدرّبك')}</b><button class="pl-lk" data-plo="hub">${X('Make my schedule','اصنع جدولي')}${IC('caret-right',13)}</button></div>
 ${workHTML()}${msg||`<p class="pl-q"><span dir="${L==='ar'?'rtl':'auto'}">${E(lineTx(ln))}</span><a href="${ln.u}">${E(refTx(ln))}</a></p>`}
 <div class="pl-bt"><button class="pl-go" data-plo="stuck">${IC('lifebuoy',17)}${X('I’m stuck','أنا عالق')}</button>${m.c.length?`<button class="pl-sec" data-plo="lift">${IC(idea(0).ic,17)}${X('Lift me up','ارفع همّتي','Na kakaasi','I dhiirrigeli')}</button>`:`<button class="pl-sec" data-plo="mot">${IC('heart',17)}${X('Lift me up','ارفع همّتي','Na kakaasi','I dhiirrigeli')}</button>`}</div></section>`}
function mount(){const home=$('s-home');if(!home)return;try{wlMount()}catch(e){}let c=$('plC');const html=card();
 if(c)c.outerHTML=html;else{const a=$('fhSal')||$('plW')||$('greet');if(!a)return;a.insertAdjacentHTML('afterend',html)}
 c=$('plC');const dp=$('dayP');if(dp){if(dp.previousElementSibling!==c)dp.insertAdjacentElement('beforebegin',c)}else{const a=$('fhSal')||$('plW')||$('greet');if(a&&a.nextElementSibling!==c)a.insertAdjacentElement('afterend',c)}bindCard(c)}
function bindCard(c){if(!c)return;
 $$('[data-plw]',c).forEach(b=>b.onclick=()=>setWork(b.dataset.plw==='yes'));
 $$('[data-plo]',c).forEach(b=>b.onclick=()=>{const v=b.dataset.plo;vib(6);v==='hub'?hub():v==='stuck'?stuck():v==='mot'?motOpen():lift()})}
/* one quiet line under the greeting: a new one only when you come back after 3 hours or more. No pop-up. */
let WLT=null;const WKEY='fq5.wline';
function welcomeLine(back){const c=(()=>{try{return JSON.parse(localStorage.getItem(WKEY)||'{}')}catch(e){return{}}})(),now=Date.now(),SH=LN.filter(x=>x.en.length<72&&lnAt(NOW().getHours()).includes(x));
 if((back||WLT==null)&&(c.i==null||now-(c.t||0)>=3*36e5))c.i=((c.i==null?dayN():c.i)+1)%SH.length;c.t=now;try{localStorage.setItem(WKEY,JSON.stringify(c))}catch(e){}WLT=c.i;return SH[c.i%SH.length]}
function wlMount(back){const g=$('greet');if(!g)return;const x=welcomeLine(back);let e=$('plW');if(!e){e=document.createElement('a');e.id='plW';e.className='pl-wl';e.target='_blank';e.rel='noopener'}
 e.href=x.u;e.innerHTML=`<span dir="${L==='ar'?'rtl':'auto'}">${E(lineTx(x))}</span> <small>${E(refTx(x))}</small>`;if(g.nextElementSibling!==e)g.after(e)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)try{wlMount(true)}catch(e){}});
function rer(){try{FQWK.rer()}catch(e){}try{mount()}catch(e){}}

/* ---------------- coach hub: three ways + what lifts you up + reminders ---------------- */
function hub(){const m=M();let ps='no';try{ps=pushState()}catch(e){}
 const big=(id,ic,b,s)=>`<button class="pl-w" data-plh="${id}"><span class="pl-wi">${IC(ic,22)}</span><span><b>${b}</b><small>${s}</small></span>${IC(L==='ar'?'caret-left':'caret-right',16)}</button>`;
 openSheet(`<div class="pl"><div class="hd sub"><span style="width:44px"></span><h1>${X('Your coach','مدرّبك')}</h1>${XB}</div><div class="pl-b">
 <p class="pl-gh">${X('Make my schedule','اصنع جدولي')}</p>
 ${big('q','chats-circle',X('Answer a few questions','أجب عن أسئلة قليلة'),X('I build it from your answers. About 3 minutes.','أبنيه من إجاباتك. نحو ٣ دقائق.'))}
 ${big('t','squares-four',X('Start from a ready template','ابدأ من قالب جاهز'),X('Work day, student, at home, hifz, gentle restart.','يوم عمل، طالب، في البيت، حفظ، بداية خفيفة.'))}
 ${big('m','pencil-simple',X('Build it myself','أبنيه بنفسي'),X('Add blocks to your week by hand.','أضف المواعيد إلى أسبوعك بيدك.'))}
 <p class="pl-gh">${X('What lifts you up','ما يرفع همّتك')}</p>
 ${m.c.length?`<div class="pl-chips">${m.c.map(c=>{const x=mcOf(c);return x?`<span class="pl-chip">${IC(x[1],15)}${E(x[2])}</span>`:''}).join('')}</div><button class="pl-lk2" data-plh="mot">${IC('pencil-simple',15)}${X('Change','تغيير')}</button>`:big('mot','heart',X('Tell me what lifts you up','أخبرني بما يرفع همّتك'),X('So I can suggest it when you’re stuck or behind.','لأقترحه عليك حين تتعثر أو تتأخر.'))}
 <p class="pl-gh">${X('Reminders','التذكيرات')}</p>
 <button class="pl-w" data-plh="rem"><span class="pl-wi">${IC('bell-ringing',22)}</span><span><b>${ps==='on'?X('On','مفعّلة'):X('Turn on','فعّلها')}</b><small>${X('At each planned time, with a short line from the Qur’an or Sunnah.','عند كل وقت مخطط، مع عبارة قصيرة من القرآن أو السنة.')}</small></span>${IC(L==='ar'?'caret-left':'caret-right',16)}</button>
 ${lineHTML(line('go',1))}</div></div>`);
 $$('#sh [data-plh]').forEach(b=>b.onclick=()=>{const v=b.dataset.plh;vib(6);
  if(v==='q'){if(window.FQCO)FQCO.open()}else if(v==='t')templates();else if(v==='m'){try{FQWK.weekSheet()}catch(e){go('cal')}}else if(v==='mot')motOpen();
  else if(v==='rem'){closeSheet();try{go('notif')}catch(e){}}})}

/* ---------------- "what lifts you up" questions, one at a time ---------------- */
let MS=0,MD=null;
function motOpen(){const m=M();MD={c:m.c.slice(),it:m.it.map(x=>Object.assign({},x)),en:m.en||null,tone:m.tone||null};MS=0;motDraw()}
function motSteps(){return ['cats',...MD.c.filter(c=>(mcOf(c)||[])[3]),'en','tone']}
function motDraw(){const st=motSteps(),cur=st[MS]||'cats',n=st.length;
 const tile=(on,attr,ic,b)=>`<button class="co-t${on?' on':''}" ${attr}>${ic?IC(ic,19):''}<b dir="auto">${b}</b><span class="co-ck">${IC('check',12)}</span></button>`;
 let body='';
 if(cur==='cats')body=`<span class="co-qi">${IC('lightning',22)}</span><h2>${X('What gets you moving when you’re stuck?','ما الذي يحرّكك حين تتعثر؟')}</h2><p class="co-sub">${X('Pick as many as you like.','اختر ما شئت.')}</p>
  <div class="co-g">${MC().map(([c,ic,t])=>tile(MD.c.includes(c),`data-mc="${c}"`,ic,E(t))).join('')}</div><p class="pl-note">${IC('info',14)}${X('Nasheeds here mean voice only: no instruments, no music.','الأناشيد هنا بالصوت فقط: بلا آلات ولا موسيقى.','Nashiidaan asitti sagalee qofa: meeshaa muuziqaa malee.','Anaashiidka halkan waa cod kaliya: qalab muusig ma leh.')}</p>`;
 else if(cur==='en')body=`<span class="co-qi">${IC('battery-high',22)}</span><h2>${X('When is your energy usually best?','متى تكون طاقتك في أفضل حال عادةً؟')}</h2><p class="co-sub">${X('I’ll put focus work there.','سأضع فيه الأعمال التي تحتاج تركيزًا.')}</p>
  <div class="co-g">${[['am','sun-horizon',X('Morning','الصباح')],['pm','sun',X('Afternoon','بعد الظهر')],['eve','lamp',X('Evening','المساء')],['late','clock',X('Late night','آخر الليل')]].map(([v,ic,t])=>tile(MD.en===v,`data-me="${v}"`,ic,t)).join('')}</div>`;
 else if(cur==='tone')body=`<span class="co-qi">${IC('chat-centered-text',22)}</span><h2>${X('When you fall behind, how should I talk to you?','حين تتأخر، كيف تحب أن أكلمك؟')}</h2>
  <div class="co-g one">${[['calm',X('Calm and gentle','بهدوء ولطف')],['direct',X('Short and direct','باختصار ووضوح')],['step',X('Just show me the next step','أرني الخطوة التالية فقط')]].map(([v,t])=>tile(MD.tone===v,`data-mt="${v}"`,'',t)).join('')}</div>`;
 else{const x=mcOf(cur),mine=MD.it.filter(i=>i.c===cur);let saved=[];if(cur==='nasheed'){try{saved=(tItems('nasheeds')||[]).filter(n=>n&&n.t)}catch(e){}}
  body=`<span class="co-qi">${IC(x[1],22)}</span><h2>${E(x[2])}</h2><p class="co-sub">${X('Which ones? Add the names you love.','ما هي؟ أضف أسماء ما تحب.')}</p>
  ${saved.length?`<p class="pl-gh sm">${X('From your Nasheeds list','من قائمة أناشيدك')}</p><div class="pl-chips">${saved.map(n=>`<span class="pl-chip">${IC('microphone-stage',14)}${E(n.t)}</span>`).join('')}</div>`:''}
  <div class="pl-items">${mine.map(i=>`<div class="pl-it"><span><b dir="auto">${E(i.t)}</b>${i.u?`<small dir="ltr">${E(i.u)}</small>`:''}</span><button class="ib" data-mx="${E(i.id)}" aria-label="${X('Remove','إزالة')}">${IC('x',15)}</button></div>`).join('')}</div>
  <form class="pl-add" id="plAdd"><input id="plN" maxlength="80" dir="auto" placeholder="${X('Name','الاسم')}" autocomplete="off"><input id="plU" maxlength="300" dir="ltr" inputmode="url" placeholder="${X('Link (optional)','رابط (اختياري)')}" autocomplete="off"><button>${IC('plus',18)}${X('Add','إضافة')}</button></form>
  ${cur==='nasheed'?`<p class="pl-note">${IC('info',14)}${X('Only nasheeds with voice alone, men’s voices. Your list stays private.','أناشيد بالصوت وحده وبأصوات الرجال. قائمتك خاصة بك.')}</p>`:''}`}
 const last=MS>=n-1;
 openSheet(`<div class="co"><div class="hd sub co-hd">${MS?`<button class="ib" id="plBk" aria-label="${X('Back','رجوع')}">${IC(L==='ar'?'caret-right':'caret-left',20)}</button>`:'<span style="width:44px"></span>'}<h1>${X('What lifts you up','ما يرفع همّتك')}</h1>${XB}</div>
 <div class="co-pr">${[...Array(n)].map((_,i)=>`<i class="${i<=MS?'on':''}"></i>`).join('')}</div><div class="co-q">${body}</div>
 <div class="co-ft"><button class="co-lk" id="plSk">${X('Skip','تخطَّ')}</button><button class="co-go" id="plNx">${last?X('Save','حفظ'):X('Next','التالي')}${IC(last?'check':L==='ar'?'arrow-left':'arrow-right',17)}</button></div></div>`);
 const sh=$('sh');
 $$('[data-mc]',sh).forEach(b=>b.onclick=()=>{const c=b.dataset.mc,i=MD.c.indexOf(c);i>=0?MD.c.splice(i,1):(MD.c.push(c),vib(8));b.classList.toggle('on',i<0)});
 $$('[data-me]',sh).forEach(b=>b.onclick=()=>{MD.en=b.dataset.me;vib(8);motDraw()});
 $$('[data-mt]',sh).forEach(b=>b.onclick=()=>{MD.tone=b.dataset.mt;vib(8);motDraw()});
 $$('[data-mx]',sh).forEach(b=>b.onclick=()=>{MD.it=MD.it.filter(i=>i.id!==b.dataset.mx);motDraw()});
 const addOwn=()=>{const nI=$('plN');if(!nI)return true;const v=nI.value.trim(),u=$('plU').value.trim();if(!v)return true;
  if(window.blocked&&blocked(v)){blkWarn(v);return false}if(u&&!okUrl(u)){toast(X('Links start with https://','الروابط تبدأ بـ https://'));return false}
  MD.it.push({id:uid(),c:cur,t:v,u:u||''});if(cur==='nasheed'){try{tItems('nasheeds').push({id:Date.now(),t:v,n:u||''})}catch(e){}}return true};
 if($('plAdd'))$('plAdd').onsubmit=e=>{e.preventDefault();if(addOwn()){vib(8);motDraw();setTimeout(()=>{const i=$('plN');if(i)i.focus()},60)}};
 if($('plBk'))$('plBk').onclick=()=>{MS=Math.max(0,MS-1);motDraw()};
 const fin=()=>{const m=M();m.c=MD.c;m.it=MD.it.filter(i=>MD.c.includes(i.c));m.en=MD.en;m.tone=MD.tone;m.at=Date.now();save();closeSheet();rer();
  toast(X('Saved. I’ll use these when you need a lift.','حُفظ. سأستعملها حين تحتاج دفعة.'));try{const c=$('plC');if(c&&window.ciBurst)ciBurst(c.querySelector('.pl-ic'))}catch(e){}vib([12,30,12])};
 $('plSk').onclick=()=>{if(MS>=motSteps().length-1)fin();else{MS++;motDraw()}};
 $('plNx').onclick=()=>{if(!addOwn())return;if(MS>=motSteps().length-1)fin();else{MS++;motDraw()}}}

/* ---------------- I'm stuck ---------------- */
let SALT=0;
function stuck(){SALT=0;const st=state();
 const R_=[['start','hourglass',X('I can’t start','لا أستطيع البدء')],['tired','battery-low',X('Too tired','متعب جدًا')],['much','stack',X('Too much to do','عندي الكثير')],['behind','clock-counter-clockwise',X('I’m behind','تأخرت')],['phone','device-mobile-slash',X('Phone keeps pulling me','الهاتف يشدّني')]];
 openSheet(`<div class="co"><div class="hd sub co-hd"><span style="width:44px"></span><h1>${X('Your coach','مدرّبك')}</h1>${XB}</div><div class="co-q">
 <span class="co-qi">${IC('lifebuoy',22)}</span><h2>${X('What’s going on?','ما الذي يحدث؟')}</h2>
 ${st.now?`<p class="co-sub">${X('Now:','الآن:')} <b dir="auto">${E(st.now.t)}</b></p>`:''}
 <div class="co-g one">${R_.map(([v,ic,t])=>`<button class="co-t row" data-sr="${v}">${IC(ic,19)}<b>${t}</b></button>`).join('')}</div></div></div>`);
 $$('#sh [data-sr]').forEach(b=>b.onclick=()=>{vib(8);help(b.dataset.sr)})}
function help(why){const st=state(),m=M(),tgt=st.now||st.slip[st.slip.length-1]||st.nx,step=tgt&&(tgt.step||tgt.t);
 const pref={tired:['sit','water','dhikr','nasheed','quran','drink','air','wudu','walk','workout'],phone:['place','walk','quran','lecture','tidy','sit','dhikr'],start:['nasheed','quran','podcast','lecture','story','wudu','tidy','sit','water','dhikr'],much:null,behind:null}[why];
 const d=idea(SALT,pref),ln=line(why==='phone'?'start':why,SALT);
 const H={start:X('Starting is the hardest part. Make it tiny.','البداية أصعب جزء. اجعلها صغيرة جدًا.'),tired:X('Low energy is real. Recharge first, then one easy step.','قلة الطاقة حقيقية. اشحن نفسك أولًا ثم خطوة سهلة.'),much:X('Pick ONE for now','اختر شيئًا واحدًا الآن'),behind:X('No guilt. Let’s re-plan the rest of today.','بلا لوم. لنُعِد ترتيب بقية اليوم.'),phone:X('Put the phone face down in another room.','ضع الهاتف مقلوبًا في غرفة أخرى.')}[why];
 let mid='';
 if(why==='much'){const left=st.rows.filter(r=>!r.done&&r.b>st.n).slice(0,6);
  mid=`<p class="co-sub">${X('The rest can wait. Tap the one that matters most.','الباقي يمكنه الانتظار. اضغط على الأهم.')}</p><div class="co-g one">${left.map(r=>`<button class="co-t row" data-one="${E(r.sid)}"><span class="pl-tm">${fm(r.a%1440)}</span><b dir="auto">${E(r.t)}</b></button>`).join('')||`<p class="pl-note">${X('Nothing else planned today.','لا شيء آخر مخطط اليوم.')}</p>`}</div>`}
 else if(why==='behind')mid=`<div class="co-g one"><button class="co-t row" data-sh="30">${IC('clock-clockwise',19)}<b>${X('Push the rest of today 30 min later','أخّر بقية اليوم ٣٠ دقيقة')}</b></button><button class="co-t row" data-sh="60">${IC('clock-clockwise',19)}<b>${X('Push the rest of today 1 hour later','أخّر بقية اليوم ساعة')}</b></button></div>`;
 const stepBox=step&&why!=='much'?`<div class="pl-step"><small>${X('Then just this:','ثم هذا فقط:')}</small><b dir="auto">${E(step)}</b></div>`:'';
 openSheet(`<div class="co"><div class="hd sub co-hd"><button class="ib" id="plBk" aria-label="${X('Back','رجوع')}">${IC(L==='ar'?'caret-right':'caret-left',20)}</button><h1>${X('Your coach','مدرّبك')}</h1>${XB}</div><div class="co-q">
 <h2>${H}</h2>${mid}
 ${why!=='much'?`<div class="pl-idea"><span class="pl-wi">${IC(d.ic,22)}</span><span><small>${X('First, something you like:','أولًا، شيء تحبه:')}</small><b dir="auto">${E(d.tx)}</b></span>${d.u||d.c==='quran'||d.c==='nasheed'?`<button class="pl-play" id="plPlay">${IC('play',15)}${X(d.u?'Play it':'Open','افتح')}</button>`:''}</div>`:''}
 ${stepBox}${lineHTML(ln)}
 ${!m.c.length?`<button class="pl-lk2" id="plMot">${IC('heart',15)}${X('Tell me what lifts you up','أخبرني بما يرفع همّتك')}</button>`:''}</div>
 <div class="co-ft"><button class="co-lk" id="plAn">${IC('shuffle',15)}${X('Another idea','فكرة أخرى')}</button><button class="co-go" id="plOk">${X('Done, I’m back','تم، عدت')}${IC('check',17)}</button></div></div>`);
 $('plBk').onclick=stuck;$('plAn').onclick=()=>{SALT++;vib(6);help(why)};
 if($('plPlay'))$('plPlay').onclick=()=>ideaAct(d);if($('plMot'))$('plMot').onclick=motOpen;
 $('plOk').onclick=()=>{vib([12,30,12]);try{if(window.ciBurst)ciBurst($('plOk'))}catch(e){}setTimeout(()=>{closeSheet();rer()},380)};
 $$('#sh [data-one]').forEach(b=>b.onclick=()=>{closeSheet();try{FQWK.blockSheet(b.dataset.one,today())}catch(e){}});
 $$('#sh [data-sh]').forEach(b=>b.onclick=()=>shiftRest(+b.dataset.sh))}
function shiftRest(min){const k=today(),w=WK(),n=nowM(),before=JSON.stringify(w.ov[k]||null);const ov=(w.ov[k]=w.ov[k]||{});let c=0;
 todayRows().forEach(r=>{if(r.done||r.k==='fix'||r.b<=n)return;const a=Math.max(r.a,n)+min,len=r.b-r.a;if(a>=1440)return;ov[r.sid]={s:a,e:Math.min(1439,a+len)};c++});
 save();closeSheet();rer();vib(10);undoToast(c?X('Moved. Your later items stay in order.','نُقلت، وبقي الترتيب كما هو.'):X('Nothing to move today.','لا شيء لنقله اليوم.'),()=>{const p=JSON.parse(before);if(p)w.ov[k]=p;else delete w.ov[k];save();rer()})}
function lift(){SALT=(SALT+1)%50;const d=idea(SALT),ln=line(null,SALT);
 openSheet(`<div class="co"><div class="hd sub co-hd"><span style="width:44px"></span><h1>${X('Your coach','مدرّبك')}</h1>${XB}</div><div class="co-q">
 <div class="pl-idea big"><span class="pl-wi">${IC(d.ic,24)}</span><span><b dir="auto">${E(d.tx)}</b></span></div>${d.u||d.c==='quran'||d.c==='nasheed'?`<button class="pl-play wide" id="plPlay">${IC('play',16)}${X(d.u?'Play it':'Open','افتح')}</button>`:''}${lineHTML(ln)}</div>
 <div class="co-ft"><button class="co-lk" id="plAn">${IC('shuffle',15)}${X('Another idea','فكرة أخرى')}</button><button class="co-go" id="plOk">${X('Done, I’m back','تم، عدت')}${IC('check',17)}</button></div></div>`);
 if($('plPlay'))$('plPlay').onclick=()=>ideaAct(d);$('plAn').onclick=lift;$('plOk').onclick=()=>{vib([12,30,12]);closeSheet()}}

/* ---------------- ready templates (built around salah) ---------------- */
/* row: [title en, title ar, when (salah key | 'HH:MM'), offset or 0, minutes, days 'all'|'wd'|'we', sec, kind, steps?] */
function TPL(){const WIND='21:45',AFTW=(()=>{const m=toM((((WK().coach)||{}).work||{}).e||'17:00')+60;return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')})();const w=(((WK().coach)||{}).work)||{},ws=w.s||'09:00',we=w.e||'17:00',wdu=((toM(we)-toM(ws))+1440)%1440||480,en=M().en||'am';
 const focus=en==='pm'?['dhuhr',30]:en==='eve'?['maghrib',25]:en==='late'?['isha',30]:['fajr',40];
 return [
 {id:'work',ic:'briefcase',n:X('Work day','يوم عمل'),s:X('Your work hours, salah anchors, a walk and family time.','ساعات عملك، مع الصلاة، ومشي، ووقت للعائلة.'),r:[
  ['Qur’an: one page','القرآن: صفحة واحدة','fajr',20,15,'all','hz'],['Get ready + breakfast','الاستعداد + الفطور','fajr',60,30,'wd','am'],['Work','العمل',ws,0,wdu,'wd','work','fix'],
  ['Walk outside','المشي في الخارج',AFTW,0,20,'all','eve'],['Time with family','وقت مع العائلة','maghrib',15,45,'all','eve'],['Review what I memorised','مراجعة ما حفظت','isha',20,20,'all','hz'],['Wind down + sleep adhkar','الاستعداد للنوم + أذكار النوم',WIND,0,20,'all','eve']]},
 {id:'study',ic:'graduation-cap',n:X('Student','طالب'),s:X('Classes, homework after Asr, revision after Isha.','دروس، واجبات بعد العصر، مراجعة بعد العشاء.'),r:[
  ['Qur’an: one page','القرآن: صفحة واحدة','fajr',20,15,'all','hz'],['Classes','الدروس','08:00',0,420,'wd','work','fix'],['Rest + snack','راحة + وجبة خفيفة','15:10',0,20,'wd','eve'],
  ['Homework (focus)','الواجبات (تركيز)','15:40',0,60,'wd','cls'],['Time with family','وقت مع العائلة','maghrib',15,40,'all','eve'],['Revise today’s lessons','مراجعة دروس اليوم','isha',20,30,'wd','cls'],['Wind down + sleep adhkar','الاستعداد للنوم + أذكار النوم',WIND,0,20,'all','eve']]},
 {id:'home',ic:'house-line',n:X('Day at home','يوم في البيت'),s:X('Your focus block at your best-energy time, chores, learning.','وقت تركيز في أفضل أوقات طاقتك، أعمال البيت، تعلم.'),r:[
  ['Qur’an: one page','القرآن: صفحة واحدة','fajr',20,15,'all','hz'],['Gentle 10-min home workout','تمرين منزلي خفيف ١٠ دقائق','fajr',45,10,'all','am','flex','workout'],['Focus block: my main task','وقت التركيز: مهمتي الأساسية',focus[0],focus[1],90,'all','am'],
  ['Short rest (qailulah)','راحة قصيرة (قيلولة)','dhuhr',20,20,'all','am'],['Home jobs','أعمال البيت','asr',15,45,'all','eve'],['Time with family','وقت مع العائلة','maghrib',15,45,'all','eve'],['Learn something (lecture or book)','تعلّم شيئًا (محاضرة أو كتاب)','isha',20,30,'all','cls'],['Wind down + sleep adhkar','الاستعداد للنوم + أذكار النوم',WIND,0,20,'all','eve']]},
 {id:'hifz',ic:'book-open-text',n:X('Hifz focus','تركيز على الحفظ'),s:X('New memorising after Fajr, review spread through the day.','حفظ جديد بعد الفجر، ومراجعة موزعة على اليوم.'),r:[
  ['Hifz: new portion','الحفظ: مقدار جديد','fajr',20,30,'all','hz'],['Review: yesterday’s portion','مراجعة: مقدار الأمس','dhuhr',15,15,'all','hz'],['Listen to today’s portion','استماع لمقدار اليوم','asr',10,15,'all','hz'],
  ['Muraja’a: older portions','المراجعة: المحفوظ القديم','maghrib',15,20,'all','hz'],['Test myself on today’s portion','اختبار نفسي في مقدار اليوم','isha',20,15,'all','hz'],['Wind down + sleep adhkar','الاستعداد للنوم + أذكار النوم',WIND,0,20,'all','eve']]},
 {id:'gentle',ic:'leaf',n:X('Gentle restart','بداية خفيفة'),s:X('Few anchors for low-energy days.','نقاط ثابتة قليلة للأيام قليلة الطاقة.'),r:[
  ['Qur’an: a few ayat','القرآن: آيات قليلة','fajr',15,10,'all','hz'],['One small task','مهمة صغيرة واحدة','dhuhr',20,25,'all','am'],['Short walk or fresh air','مشي قصير أو هواء نقي','asr',15,15,'all','eve'],
  ['Call or message family','اتصال أو رسالة للأهل','maghrib',15,10,'all','eve'],['Wind down + sleep adhkar','الاستعداد للنوم + أذكار النوم',WIND,0,20,'all','eve']]}]}
const SK=['fajr','dhuhr','asr','maghrib','isha'];
function tplRows(t){const s=sal();return t.r.map(([en,ar,wh,off,du,dd,sec,k,st])=>{const an=SK.includes(wh),a=an?s[wh]+off:toM(wh);return{t:X(en,ar),en,a:a%1440,du,dd,sec,k:k||'flex',an:an?wh:null,off:an?off:0,st}}).sort((p,q)=>p.a-q.a)}
function templates(){const T_=TPL();
 openSheet(`<div class="pl"><div class="hd sub"><button class="ib" id="plBk" aria-label="${X('Back','رجوع')}">${IC(L==='ar'?'caret-right':'caret-left',20)}</button><h1>${X('Ready templates','قوالب جاهزة')}</h1>${XB}</div><div class="pl-b">
 ${T_.map(t=>{const rows=tplRows(t);return `<button class="pl-tp" data-tp="${t.id}"><span class="pl-wi">${IC(t.ic,22)}</span><span class="pl-tpb"><b>${t.n}</b><small>${t.s}</small><span class="pl-mini" aria-hidden="true">${rows.map(r=>`<i style="left:${(r.a/1440*100).toFixed(1)}%;width:${Math.max(2.2,r.du/1440*100).toFixed(1)}%" class="${r.sec==='work'||r.sec==='cls'?'w':r.sec==='hz'?'q':''}"></i>`).join('')}</span></span>${IC(L==='ar'?'caret-left':'caret-right',16)}</button>`}).join('')}</div></div>`);
 $('plBk').onclick=hub;$$('#sh [data-tp]').forEach(b=>b.onclick=()=>{vib(6);tplPreview(b.dataset.tp)})}
function tplPreview(id){const t=TPL().find(x=>x.id===id);if(!t)return;const rows=tplRows(t),dTx=d=>d==='wd'?X('Weekdays','أيام الأسبوع'):d==='we'?X('Weekend','نهاية الأسبوع'):X('Every day','كل يوم');
 openSheet(`<div class="co"><div class="hd sub co-hd"><button class="ib" id="plBk" aria-label="${X('Back','رجوع')}">${IC(L==='ar'?'caret-right':'caret-left',20)}</button><h1>${t.n}</h1>${XB}</div><div class="co-q">
 <p class="co-sub">${t.s}</p><div class="co-sl">${rows.map(r=>`<div class="co-r"><span class="co-rt">${fm(r.a)}</span><span class="co-rb"><b dir="auto">${E(r.t)}</b><small>${dTx(r.dd)} · ${r.du<60?r.du+' '+X('min','د'):(r.du/60).toFixed(r.du%60?1:0)+' '+X('h','س')}${r.an?' · '+X('moves with salah time','يتبع وقت الصلاة'):''}</small></span></div>`).join('')}</div>
 <p class="pl-note">${IC('info',14)}${X('Replaces the plan the coach made before. Things you added yourself stay.','يستبدل الخطة التي صنعها المدرّب من قبل، وما أضفته بنفسك يبقى.')}</p></div>
 <div class="co-ft"><span></span><button class="co-go" id="plUse">${X('Use this template','استخدم هذا القالب')}${IC('check',17)}</button></div></div>`);
 $('plBk').onclick=templates;$('plUse').onclick=()=>{const before=JSON.stringify(LFs());const keep=LFs().filter(x=>!x.co);
  const out=rows.map(r=>{const b={id:'co-'+uid(),t:r.t,s:hm(r.a),e:hm(r.a+r.du),d:r.dd==='wd'?[1,2,3,4,5]:r.dd==='we'?[0,6]:[0,1,2,3,4,5,6],who:['me'],k:r.k,co:1,tpl:id,sec:r.sec,st:[]};
   if(r.an){b.an=r.an;b.off=r.off}if(r.st){try{b.st=FQWK.suggest(r.st)}catch(e){}}if(/sleep adhkar|أذكار النوم/.test(r.t))b.st=[X('Wudu','الوضوء'),X('Phone away','إبعاد الهاتف'),X('Sleep adhkar','أذكار النوم')].map(t=>({id:uid(),t}));return b});
  S.life.sch=keep.concat(out);WK().coach=WK().coach||{};WK().coach.tpl=id;save();closeSheet();rer();vib([16,40,16,40,24]);
  try{if(typeof go==='function')go('home');setTimeout(()=>{const c=$('dayP');if(c){c.scrollIntoView({behavior:'smooth',block:'start'});if(window.ciBurst)ciBurst(c)}},250)}catch(e){}
  undoToast(X('Template added to your week','أُضيف القالب إلى أسبوعك'),()=>{S.life.sch=JSON.parse(before);save();rer()})}}

/* ---------------- reminders: each planned time + timed to-dos, with a half-line ---------------- */
try{const g=NG.find(x=>x[0]==='tk');if(g&&!g[4].some(i=>i[0]==='blk'))g[4].push(['blk',X('Each planned time','عند كل وقت مخطط','Yeroo karoorfame hundatti','Waqti kasta oo la qorsheeyey'),X('With a short line from the Qur’an or Sunnah','مع عبارة قصيرة من القرآن أو السنة')])}catch(e){}
function pushLine(i,h){const l=lnAt(h),x=l[(i+dayN())%l.length];return L==='ar'||LI>=0?x.ar+' · '+(L==='ar'?x.ra:x.r):'“'+x.en+'” '+x.r}
function extraPush(){const n=S.notif||(typeof nDef==='function'?nDef():{all:1}),out=[],now=Date.now(),url=location.pathname.replace(/index\.html$/,'');if(!n.all)return out;
 const onB=n['tk.blk']!==0,onT=n['tk.due']!==0;let c=0;const salRx=/^(fajr|dhuhr|asr|maghrib|isha|الفجر|الظهر|العصر|المغرب|العشاء)\b/i;
 if(onB&&window.FQWK)for(let i=0;i<14;i++){const d=new Date(NOW());d.setHours(0,0,0,0);d.setDate(d.getDate()+i);const k=dkey(d),sd=(WK().sd[k]||{});let l=[];try{l=FQWK.blocksOn(k)}catch(e){}
  l.forEach(x=>{if(x.lay||salRx.test(x.t||'')||(sd[x.sid]||[]).includes('_d'))return;const at=d.getTime()+(x.a%1440)*60000;if(x.a>=1440)return;
   out.push({at,title:String(x.t||'').slice(0,90)+' · '+fm(x.a%1440),body:pushLine(c++,Math.floor(x.a%1440/60)),tag:'blk-'+String(x.sid).slice(-10)})})}
 if(onT&&typeof tTime==='function')(S.tasks||[]).forEach(t=>{let m,d;if(t.dt&&t.s!=null){m=t.s;d=new Date(t.dt+'T00:00')}else{m=tTime(t);if(m==null)return;d=new Date(NOW());d.setHours(0,0,0,0);if(/Tomorrow|غد|Boru|Berri/i.test(t.due||''))d.setDate(d.getDate()+1)}
  out.push({at:d.getTime()+m*60000,title:String(t.t||'').slice(0,90)+' · '+fm(m),body:pushLine(c++,Math.floor(m/60)),tag:'td-'+t.id})});
 return out.filter(x=>x.at>now+30000).map(x=>Object.assign(x,{url}))}
if(typeof window.pushItems==='function'&&!window.pushItems._pl){const _pi=window.pushItems;window.pushItems=function(){const base=_pi.apply(this,arguments)||[];let ex=[];try{ex=extraPush()}catch(e){console.warn('plan push',e)}
 return base.concat(ex).sort((a,b)=>a.at-b.at).slice(0,600)};window.pushItems._pl=1}

/* ---------------- wiring ---------------- */
if(typeof R==='object'&&R.home){const _h=R.home;R.home=function(){const r=_h.apply(this,arguments);try{mount()}catch(e){console.error(e)}return r}}
if(window.FQWK&&FQWK.rer){const _r=FQWK.rer;FQWK.rer=function(){const r=_r.apply(this,arguments);try{mount()}catch(e){}return r}}
setInterval(()=>{try{if(document.visibilityState==='visible'&&$('s-home').classList.contains('on')&&!$('sh').classList.contains('on'))mount()}catch(e){}},60000);
document.addEventListener('visibilitychange',()=>{try{if(document.visibilityState==='visible')mount()}catch(e){}});
try{mount()}catch(e){console.error(e)}
window.FQPL={hub,stuck,lift,templates,motOpen,mount,line,pushLine,LN,extraPush,setWork};
})();
