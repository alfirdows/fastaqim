/* Fastaqim "Muslim guide" (8 Dec 2026)  (c) Fastaqim, all rights reserved.
   A small, sourced guide: how to pray step by step, conditions (shurut), pillars (arkan), required acts (wajibat),
   what breaks salah, what to avoid, forgetting (sujud as-sahw), rak'at and sunnah prayers, wudu, ghusl and tayammum.
   Every rule has its proof: Qur'an -> quran.com, hadith (sahih or hasan) -> sunnah.com. Where a rule rests
   on the agreement of the scholars rather than one hadith, it says so. Text only, works offline (no network needed).
   Counts follow the well-known teaching order (Shurut as-Salah); a note says other schools count some items differently.
   Uses page globals: S, save, L, LI, openSheet, closeSheet, $, $$, XB, vib, toast, go. */
(function(){'use strict';
if(typeof S!=='object'||window.FQGD)return;
const X=(en,ar,om,so)=>L==='ar'?ar:(LI===0&&om)?om:(LI===1&&so)?so:en;
const AR_=L==='ar';
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SAW=h=>h.replace(/ﷺ/g,'<span class="saw">ﷺ</span>');
const AN=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
/* source: 'q:2:144' -> Qur'an, 'bukhari:135' -> hadith, 'ijma' -> agreement of the scholars */
const BOOK={bukhari:['Sahih al-Bukhari','صحيح البخاري'],muslim:['Sahih Muslim','صحيح مسلم'],abudawud:['Sunan Abi Dawud','سنن أبي داود'],tirmidhi:['Jamiʿ at-Tirmidhi','جامع الترمذي'],ibnmajah:['Sunan Ibn Majah','سنن ابن ماجه']};
function src(r){if(!r)return'';
 if(r==='ijma')return `<span class="gd-src gd-ij"><i class="ph ph-books"></i>${E(X('Agreed by the scholars (ijmaʿ)','بإجماع العلماء'))}</span>`;
 if(r==='most')return `<span class="gd-src gd-ij"><i class="ph ph-stack"></i>${E(X('The view of most scholars','قول جمهور العلماء'))}</span>`;
 if(r.startsWith('q:')){const a=r.slice(2);return `<a class="gd-src" href="https://quran.com/${a.replace(':','/')}" target="_blank" rel="noopener"><i class="ph ph-book-open"></i>${E(X("Qur'an "+a,'القرآن '+AN(a)))} ↗</a>`}
 const [b,n]=r.split(':'),bk=BOOK[b]||[b,b],h='';
 return `<a class="gd-src" href="https://sunnah.com/${r}" target="_blank" rel="noopener"><i class="ph ph-scroll"></i>${E(X(bk[0]+' '+n+h,bk[1]+' '+AN(n)+h))} ↗</a>`}
/* a said phrase: Arabic, how to say it, what it means */
const DH=(ar,tr,en)=>({ar,tr,en});
function dh(d){return `<div class="gd-dh"><p lang="ar" dir="rtl">${d.ar}</p>${AR_?'':`<em>${E(d.tr)}</em><small>${E(d.en)}</small>`}</div>`}

/* ============ content ============ */
/* each item: [arabic term, english name, english text, arabic text, sources[], said phrase?] */
const STEPS=[
 ['النِّيَّة','Intend in your heart','Know which salah you are praying (for example Dhuhr). The intention is in the heart; it is not said out loud.','اعزم بقلبك على الصلاة التي تصليها (كالظهر مثلًا). النية محلها القلب، ولا يُتلفظ بها.',['bukhari:1']],
 ['تَكْبِيرَةُ الإِحْرَام','Say Allahu akbar','Stand facing the qiblah, raise your hands to your shoulders and say Allahu akbar. Now the salah has begun.','قف مستقبلًا القبلة، وارفع يديك حذو منكبيك وقل: الله أكبر. وبها تدخل في الصلاة.',['bukhari:735','abudawud:61'],DH('اللَّهُ أَكْبَرُ','Allāhu akbar','Allah is the Greatest.')],
 ['وَضْعُ اليَدَيْن','Right hand over left','Place your right hand over your left forearm, on your chest.','ضع يدك اليمنى على ذراعك اليسرى على صدرك.',['bukhari:740']],
 ['دُعَاءُ الاسْتِفْتَاح','Opening duʿa','Say an opening duʿa quietly. This is one the Prophet ﷺ said:','قل دعاء الاستفتاح سرًّا، ومنه ما كان يقوله النبي ﷺ:',['bukhari:744'],DH('اللَّهُمَّ بَاعِدْ بَيْنِي وَبَيْنَ خَطَايَايَ كَمَا بَاعَدْتَ بَيْنَ الْمَشْرِقِ وَالْمَغْرِبِ، اللَّهُمَّ نَقِّنِي مِنَ الْخَطَايَا كَمَا يُنَقَّى الثَّوْبُ الْأَبْيَضُ مِنَ الدَّنَسِ، اللَّهُمَّ اغْسِلْ خَطَايَايَ بِالْمَاءِ وَالثَّلْجِ وَالْبَرَدِ','Allāhumma bāʿid baynī wa bayna khaṭāyāya kamā bāʿadta baynal-mashriqi wal-maghrib. Allāhumma naqqinī minal-khaṭāyā kamā yunaqqath-thawbul-abyaḍu minad-danas. Allāhummaghsil khaṭāyāya bil-māʾi wath-thalji wal-barad.','O Allah, put a distance between me and my sins as You have put a distance between the east and the west. O Allah, cleanse me of sins as a white garment is cleansed of dirt. O Allah, wash away my sins with water, snow and hail.')],
 ['الفَاتِحَة','Recite al-Fatihah','Seek refuge in Allah, say Bismillah, then recite Surah al-Fatihah in every rakʿah. After it, say Amin.','استعذ بالله، ثم بسمل، ثم اقرأ سورة الفاتحة في كل ركعة، ثم قل: آمين.',['q:16:98','bukhari:756','bukhari:780']],
 ['قِرَاءَةُ سُورَة','Recite more Qurʾan','In the first two rakʿahs, recite any surah or ayat after al-Fatihah.','في الركعتين الأوليين اقرأ ما تيسر من القرآن بعد الفاتحة.',['bukhari:776']],
 ['الرُّكُوع','Bow (rukuʿ)','Say Allahu akbar and bow, hands on your knees, back straight. Stay still and say:','كبّر واركع، وضع يديك على ركبتيك، واجعل ظهرك مستويًا، واطمئن وقل:',['bukhari:828','muslim:772'],DH('سُبْحَانَ رَبِّيَ الْعَظِيمِ','Subḥāna rabbiyal-ʿaẓīm','Glory be to my Lord, the Most Great.')],
 ['الرَّفْعُ مِنَ الرُّكُوع','Rise and stand straight','Rise from bowing and stand fully straight, saying:','ارفع من الركوع حتى تعتدل قائمًا وقل:',['bukhari:789'],DH('سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ، رَبَّنَا وَلَكَ الْحَمْدُ','Samiʿallāhu liman ḥamidah. Rabbanā wa lakal-ḥamd.','Allah hears the one who praises Him. Our Lord, and to You belongs all praise.')],
 ['السُّجُود','Prostrate (sujud)','Say Allahu akbar and go down. Your forehead with nose, both hands, both knees and the toes of both feet touch the ground. Stay still and say:','كبّر واسجد على الأعضاء السبعة: الجبهة مع الأنف، واليدين، والركبتين، وأطراف القدمين. واطمئن وقل:',['bukhari:812','muslim:772'],DH('سُبْحَانَ رَبِّيَ الْأَعْلَى','Subḥāna rabbiyal-aʿlā','Glory be to my Lord, the Most High.')],
 ['الجُلُوسُ بَيْنَ السَّجْدَتَيْن','Sit between the two sujud','Say Allahu akbar and sit up, calmly, and say:','كبّر واجلس مطمئنًا وقل:',['ibnmajah:897'],DH('رَبِّ اغْفِرْ لِي، رَبِّ اغْفِرْ لِي','Rabbighfir lī, rabbighfir lī','My Lord, forgive me. My Lord, forgive me.')],
 ['السَّجْدَةُ الثَّانِيَة','Second sujud','Prostrate again, exactly like the first. Then stand up for the next rakʿah, saying Allahu akbar. That is one rakʿah.','اسجد السجدة الثانية كالأولى، ثم قم للركعة التالية مكبرًا. وهذه ركعة كاملة.',['bukhari:757']],
 ['التَّشَهُّد','Sit for the tashahhud','After every two rakʿahs, sit and say the tashahhud. In a 3 or 4 rakʿah salah, stand up after the first tashahhud.','بعد كل ركعتين اجلس للتشهد. وفي الصلاة الثلاثية والرباعية قم بعد التشهد الأول.',['bukhari:831'],DH('التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ','At-taḥiyyātu lillāhi waṣ-ṣalawātu waṭ-ṭayyibāt. As-salāmu ʿalayka ayyuhan-nabiyyu wa raḥmatullāhi wa barakātuh. As-salāmu ʿalaynā wa ʿalā ʿibādillāhiṣ-ṣāliḥīn. Ashhadu an lā ilāha illallāh, wa ashhadu anna Muḥammadan ʿabduhu wa rasūluh.','All greetings, prayers and good things are for Allah. Peace be upon you, O Prophet, and the mercy of Allah and His blessings. Peace be upon us and upon the righteous servants of Allah. I bear witness that there is no god but Allah, and I bear witness that Muhammad is His servant and Messenger.')],
 ['الصَّلَاةُ عَلَى النَّبِيِّ ﷺ','Salawat in the last tashahhud','In the last sitting, after the tashahhud, send salawat on the Prophet ﷺ:','في الجلسة الأخيرة بعد التشهد صلِّ على النبي ﷺ:',['bukhari:3370'],DH('اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ','Allāhumma ṣalli ʿalā Muḥammadin wa ʿalā āli Muḥammad, kamā ṣallayta ʿalā Ibrāhīma wa ʿalā āli Ibrāhīm, innaka ḥamīdun majīd. Allāhumma bārik ʿalā Muḥammadin wa ʿalā āli Muḥammad, kamā bārakta ʿalā Ibrāhīma wa ʿalā āli Ibrāhīm, innaka ḥamīdun majīd.','O Allah, send prayers upon Muhammad and the family of Muhammad, as You sent prayers upon Ibrahim and the family of Ibrahim; You are Praiseworthy, Glorious. O Allah, bless Muhammad and the family of Muhammad, as You blessed Ibrahim and the family of Ibrahim; You are Praiseworthy, Glorious.')],
 ['الدُّعَاءُ قَبْلَ السَّلَام','Duʿa before salam','Then seek refuge from four things, and ask Allah for anything you wish.','ثم استعذ بالله من أربع، وادعُ بما شئت.',['muslim:588'],DH('اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ جَهَنَّمَ، وَمِنْ عَذَابِ الْقَبْرِ، وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ، وَمِنْ شَرِّ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ','Allāhumma innī aʿūdhu bika min ʿadhābi jahannam, wa min ʿadhābil-qabr, wa min fitnatil-maḥyā wal-mamāt, wa min sharri fitnatil-masīḥid-dajjāl.','O Allah, I seek refuge in You from the punishment of Hell, from the punishment of the grave, from the trials of life and death, and from the evil of the trial of the False Messiah.')],
 ['التَّسْلِيم','End with salam','Turn your face to the right, then to the left, saying:','التفت عن يمينك ثم عن يسارك قائلًا:',['muslim:582','abudawud:61'],DH('السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ','As-salāmu ʿalaykum wa raḥmatullāh','Peace be upon you and the mercy of Allah.')],
 ['أَذْكَارُ بَعْدَ الصَّلَاة','After the salah','Say Astaghfirullah three times, then this. Then SubhanAllah 33, Alhamdulillah 33, Allahu akbar 33, and complete 100 with La ilaha illallah wahdahu la sharika lah… (all in Adhkar).','قل: أستغفر الله ثلاثًا، ثم هذا الذكر. ثم سبحان الله ٣٣، والحمد لله ٣٣، والله أكبر ٣٣، وتمام المئة: لا إله إلا الله وحده لا شريك له… (كلها في قسم الأذكار).',['muslim:591','muslim:597'],DH('أَسْتَغْفِرُ اللَّهَ (٣) · اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ ذَا الْجَلَالِ وَالْإِكْرَامِ','Astaghfirullāh (3×). Allāhumma antas-salāmu wa minkas-salām, tabārakta dhal-jalāli wal-ikrām.','I seek Allah\'s forgiveness (3 times). O Allah, You are Peace and from You is peace. Blessed are You, Possessor of majesty and honour.')]];

const SHURUT=[
 ['الإِسْلَام','Being Muslim','Salah is accepted from a Muslim.','تصح الصلاة من المسلم.',['ijma']],
 ['العَقْل','Being of sound mind','Someone who has lost their mind does not have to pray while that lasts.','لا تجب على من زال عقله ما دام كذلك.',['ijma']],
 ['التَّمْيِيز','Old enough to understand','A child who understands (usually from 7) is taught to pray.','الطفل المميز (غالبًا من سبع سنين) يُعلَّم الصلاة ويؤمر بها.',['abudawud:495']],
 ['رَفْعُ الحَدَث','Having wudu (or ghusl when needed)','Without wudu the salah is not accepted.','لا تُقبل الصلاة بغير وضوء.',['bukhari:135','q:5:6']],
 ['إِزَالَةُ النَّجَاسَة','Clean body, clothes and place','Remove any impurity (like urine) from your body, clothes and the place you pray on.','إزالة النجاسة (كالبول) عن البدن والثوب والمكان.',['q:74:4','bukhari:216']],
 ['سَتْرُ العَوْرَة','Covering the ʿawrah','Wear clothes that cover what must be covered.','لبس ما يستر العورة.',['q:7:31']],
 ['دُخُولُ الوَقْت','The time has come in','Each salah is prayed in its own time; not before it.','لكل صلاة وقتها، ولا تصح قبله.',['q:4:103']],
 ['اسْتِقْبَالُ القِبْلَة','Facing the qiblah','Face the Kaʿbah. If you truly cannot find it, do your best.','استقبال الكعبة، ومن عجز عنها اجتهد.',['q:2:144']],
 ['النِّيَّة','Intention','Intending this salah, in the heart.','نية الصلاة بالقلب.',['bukhari:1']]];

const ARKAN=[
 ['القِيَامُ مَعَ القُدْرَة','Standing, if you can','In the fard salah. If you cannot stand, pray sitting; if not, on your side.','في الفريضة. فإن لم تستطع فقاعدًا، فإن لم تستطع فعلى جنب.',['bukhari:1117']],
 ['تَكْبِيرَةُ الإِحْرَام','The opening Allahu akbar','The salah begins with it.','بها الدخول في الصلاة.',['abudawud:61']],
 ['قِرَاءَةُ الفَاتِحَة','Al-Fatihah in every rakʿah','There is no salah without it.','لا صلاة لمن لم يقرأ بها.',['bukhari:756']],
 ['الرُّكُوع','Bowing','','',['q:22:77','bukhari:757']],
 ['الاعْتِدَالُ مِنَ الرُّكُوع','Rising and standing straight','','',['bukhari:757']],
 ['السُّجُودُ عَلَى الأَعْضَاءِ السَّبْعَة','Sujud on the seven parts','Forehead with nose, both hands, both knees, toes of both feet.','الجبهة مع الأنف، واليدان، والركبتان، وأطراف القدمين.',['bukhari:812']],
 ['الرَّفْعُ مِنَ السُّجُود','Rising from sujud','','',['bukhari:757']],
 ['الجُلُوسُ بَيْنَ السَّجْدَتَيْن','Sitting between the two sujud','','',['bukhari:757']],
 ['الطُّمَأْنِينَة','Being still in each position','Stay calm in each position until every bone settles. Rushing breaks this pillar.','السكون في كل ركن حتى يستقر كل عظم. والعجلة تخلّ بهذا الركن.',['bukhari:757']],
 ['التَّشَهُّدُ الأَخِير','The last tashahhud','','',['bukhari:831']],
 ['الجُلُوسُ لَهُ','Sitting for it','','',['bukhari:831']],
 ['الصَّلَاةُ عَلَى النَّبِيِّ ﷺ','Salawat in the last tashahhud','','',['bukhari:3370']],
 ['التَّسْلِيم','The salam','The salah ends with it.','بها الخروج من الصلاة.',['abudawud:61']],
 ['التَّرْتِيب','Doing them in order','As the Prophet ﷺ prayed.','كما صلى النبي ﷺ.',['bukhari:631']]];

const WAJIBAT=[
 ['التَّكْبِيرَاتُ غَيْرُ الأُولَى','Every Allahu akbar after the first','When going down and rising.','عند كل خفض ورفع.',['bukhari:789']],
 ['قَوْلُ: سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ','Samiʿallahu liman hamidah','Said by the imam and someone praying alone.','للإمام والمنفرد.',['bukhari:789']],
 ['قَوْلُ: رَبَّنَا وَلَكَ الْحَمْد','Rabbana wa lakal-hamd','Said by everyone.','للجميع.',['bukhari:789']],
 ['سُبْحَانَ رَبِّيَ الْعَظِيم','Subhana rabbiyal-ʿazim in rukuʿ','At least once.','مرة واحدة على الأقل.',['muslim:772']],
 ['سُبْحَانَ رَبِّيَ الْأَعْلَى','Subhana rabbiyal-aʿla in sujud','At least once.','مرة واحدة على الأقل.',['muslim:772']],
 ['رَبِّ اغْفِرْ لِي','Rabbighfir li between the sujud','At least once.','مرة واحدة على الأقل.',['ibnmajah:897']],
 ['التَّشَهُّدُ الأَوَّل','The first tashahhud','In a 3 or 4 rakʿah salah.','في الصلاة الثلاثية والرباعية.',['bukhari:1224']],
 ['الجُلُوسُ لَهُ','Sitting for it','','',['bukhari:1224']]];

const BREAK=[
 ['انْتِقَاضُ الوُضُوء','Losing your wudu','','',['bukhari:135']],
 ['الكَلَامُ عَمْدًا','Speaking on purpose','Talking to people is not part of salah.','الكلام مع الناس ليس من الصلاة.',['muslim:537','bukhari:1200']],
 ['تَرْكُ رُكْنٍ أَوْ شَرْطٍ عَمْدًا','Leaving out a pillar or condition on purpose','If it was by mistake, see "Forgot or unsure?".','وإن كان سهوًا فانظر «السهو».',['bukhari:757']],
 ['الأَكْلُ وَالشُّرْبُ عَمْدًا','Eating or drinking on purpose','','',['ijma']],
 ['القَهْقَهَة','Laughing out loud','A smile does not break it.','أما التبسم فلا يبطلها.',['ijma']],
 ['الانْحِرَافُ عَنِ القِبْلَة','Turning your chest away from the qiblah','','',['q:2:144']],
 ['كَشْفُ العَوْرَةِ عَمْدًا','Uncovering the ʿawrah on purpose','','',['q:7:31']],
 ['الحَرَكَةُ الكَثِيرَةُ المُتَوَالِيَة','A lot of moving with no need','Many movements one after another, not part of salah. A small movement for a need is fine.','كثرة الحركة المتوالية لغير حاجة. أما الحركة اليسيرة للحاجة فلا بأس.',['most']]];

const AVOID=[
 ['الالْتِفَات','Looking around','"It is something Shaytan snatches from the salah."','«هو اختلاس يختلسه الشيطان من صلاة العبد».',['bukhari:751']],
 ['رَفْعُ البَصَرِ إِلَى السَّمَاء','Looking up to the sky','','',['bukhari:750']],
 ['الصَّلَاةُ بِحَضْرَةِ طَعَام','Praying with food served, or needing the toilet','Eat or use the toilet first, if the time allows.','كُل أو اقضِ حاجتك أولًا إن كان في الوقت سعة.',['muslim:560']],
 ['الاخْتِصَار','Hands on the hips','','',['bukhari:1219']],
 ['افْتِرَاشُ الذِّرَاعَيْن','Laying your forearms flat in sujud','Keep your forearms off the ground.','ارفع ذراعيك عن الأرض.',['bukhari:822']],
 ['التَّثَاؤُب','Yawning openly','Hold it back as much as you can, and cover your mouth.','اكظمه ما استطعت، وضع يدك على فمك.',['muslim:2995']],
 ['مُسَابَقَةُ الإِمَام','Moving before the imam','Follow the imam, never go ahead of him.','تابع الإمام ولا تسبقه.',['bukhari:691']],
 ['المُرُورُ بَيْنَ يَدَيِ المُصَلِّي','Walking in front of someone praying','','',['bukhari:510']]];

const SAHW=[
 ['نِسْيَانُ وَاجِب','Forgot a required act','Like the first tashahhud: carry on, and make two sujud before the salam.','كالتشهد الأول: أكمل صلاتك، واسجد سجدتين قبل السلام.',['bukhari:1224']],
 ['الزِّيَادَة','Added something by mistake','Like an extra rakʿah: make two sujud after the salam.','كركعة زائدة: اسجد سجدتين بعد السلام.',['bukhari:1226']],
 ['النَّقْص','Ended the salah too early','Like salam after two rakʿahs of Dhuhr: if you remember soon, stand, complete what is left, then make two sujud.','كمن سلّم من ركعتين في الظهر: إن تذكّر قريبًا قام فأتمّ ما بقي، ثم سجد سجدتين.',['muslim:573']],
 ['الشَّكّ','Not sure how many rakʿahs','Go with the smaller number you are sure of, finish, and make two sujud before the salam.','ابنِ على الأقل وهو اليقين، وأتمّ، ثم اسجد سجدتين قبل السلام.',['muslim:571']],
 ['نِسْيَانُ رُكْن','Forgot a pillar','Like a rukuʿ: go back and do it (or repeat that rakʿah if you already reached the same pillar in the next one), then make two sujud.','كالركوع: ارجع فأتِ به (أو أعد تلك الركعة إن وصلت إلى مثله في الركعة التالية)، ثم اسجد سجدتين.',['most']]];

const WUDU=[
 ['النِّيَّة وَالتَّسْمِيَة','Intend, and say Bismillah','','',['bukhari:1','abudawud:101']],
 ['غَسْلُ الكَفَّيْن','Wash your hands 3 times','','',['bukhari:159']],
 ['المَضْمَضَةُ وَالاسْتِنْشَاق','Rinse mouth and nose 3 times','','',['bukhari:159']],
 ['غَسْلُ الوَجْه','Wash your face 3 times','From the hairline to the chin, ear to ear.','من منابت الشعر إلى الذقن، ومن الأذن إلى الأذن.',['bukhari:159','q:5:6']],
 ['غَسْلُ اليَدَيْن','Wash your arms to the elbows, 3 times','Right first, then left.','اليمنى ثم اليسرى.',['bukhari:159']],
 ['مَسْحُ الرَّأْس','Wipe your head once','With wet hands, front to back and back again, then the ears.','بيدين مبلولتين من المقدّم إلى القفا ثم ردّهما، ثم الأذنين.',['bukhari:185']],
 ['غَسْلُ الرِّجْلَيْن','Wash your feet to the ankles, 3 times','Right first, then left.','اليمنى ثم اليسرى.',['bukhari:159']],
 ['الذِّكْرُ بَعْدَ الوُضُوء','Say this after wudu','','',['muslim:234'],DH('أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ','Ashhadu an lā ilāha illallāhu waḥdahu lā sharīka lah, wa ashhadu anna Muḥammadan ʿabduhu wa rasūluh.','I bear witness that there is no god but Allah alone, with no partner, and I bear witness that Muhammad is His servant and Messenger.')]];

const WBREAK=[
 ['الخَارِجُ مِنَ السَّبِيلَيْن','Using the toilet, or passing wind','','',['q:5:6','bukhari:135']],
 ['النَّوْمُ المُسْتَغْرِق','Deep sleep','','',['tirmidhi:96']],
 ['أَكْلُ لَحْمِ الإِبِل','Eating camel meat','','',['muslim:360']],
 ['مَسُّ الفَرْجِ بِاليَد','Touching your private part directly with the hand','','',['abudawud:181']],
 ['الشَّكُّ لَا يَنْقُض','A doubt does not break it','If you are unsure whether you lost wudu, you still have it, until you are certain.','من شكّ في الحدث فهو على طهارته حتى يتيقن.',['bukhari:137']]];

const GHUSL=[
 ['مَتَى يَجِب','When it is needed','After janabah, and when a woman\'s monthly or after-birth bleeding ends.','بعد الجنابة، وعند انقطاع الحيض والنفاس.',['q:5:6','q:2:222']],
 ['صِفَةُ الغُسْلِ الكَامِل','The full way','Intend, wash your hands, wash the private parts, make wudu, pour water over your head 3 times so it reaches the roots, then wash the whole body, starting with the right side.','انوِ، واغسل يديك، ثم فرجك، ثم توضأ، ثم أفض الماء على رأسك ثلاثًا حتى يبلغ أصول الشعر، ثم اغسل سائر جسدك مبتدئًا باليمين.',['bukhari:248']],
 ['أَقَلُّ مَا يُجْزِئ','The least that counts','Intention, and water reaching the whole body.','النية، وتعميم البدن بالماء.',['most']]];

const TAYAM=[
 ['مَتَى','When','When there is no water, or using it would harm you (like an illness).','عند فقد الماء، أو التضرر باستعماله (كالمرض).',['q:5:6','q:4:43']],
 ['كَيْف','How','Intend, say Bismillah, strike clean earth once with your palms, then wipe your face and the backs of your hands.','انوِ، وسمِّ، واضرب الصعيد الطيب ضربة واحدة بكفيك، ثم امسح وجهك وظاهر كفيك.',['bukhari:338']],
 ['يَبْطُلُ بِـ','It ends when','Anything that breaks wudu, and when water is found.','بكل ما ينقض الوضوء، وبوجود الماء.',['most']]];

/* chapters */
const CH=[
 {id:'how',ic:'ph-list-numbers',g:'s',t:['How to pray, step by step','صفة الصلاة خطوة بخطوة'],i:['Pray the way the Prophet ﷺ prayed. Tap a step to open it.','كما كان يصلي ﷺ. اضغط على الخطوة لفتحها.'],L:STEPS},
 {id:'shurut',ic:'ph-check-square-offset',g:'s',t:['Conditions (shurut)','شروط الصلاة'],i:['9 things needed before salah starts. Without one, it is not valid.','تسعة أمور قبل الدخول في الصلاة، لا تصح بدون أحدها.'],L:SHURUT,school:1},
 {id:'arkan',ic:'ph-columns',g:'s',t:['Pillars (arkan)','أركان الصلاة'],i:['14 parts of salah. Missing one, even by mistake, must be made up.','أربعة عشر ركنًا، لا تسقط عمدًا ولا سهوًا.'],L:ARKAN,school:1},
 {id:'wajibat',ic:'ph-list-checks',g:'s',t:['Required acts (wajibat)','واجبات الصلاة'],i:['8 acts. Left on purpose, the salah breaks. Forgotten, two sujud as-sahw cover it.','ثمانية واجبات، تبطل الصلاة بتركها عمدًا، ويجبرها سجود السهو إن تُركت سهوًا.'],L:WAJIBAT,school:1},
 {id:'break',ic:'ph-prohibit',g:'s',t:['What breaks salah','مبطلات الصلاة'],i:['If one of these happens, start the salah again.','إذا وقع أحدها فأعد الصلاة.'],L:BREAK},
 {id:'avoid',ic:'ph-minus-circle',g:'s',t:['What to avoid in salah','مكروهات الصلاة'],i:['These do not break salah, but they take from it.','لا تبطل الصلاة، لكنها تنقص منها.'],L:AVOID},
 {id:'sahw',ic:'ph-arrow-counter-clockwise',g:'s',t:['Forgot or unsure? (sujud as-sahw)','سجود السهو'],i:['Two sujud, like the sujud of salah, fix a mistake.','سجدتان كسجود الصلاة تجبران السهو.'],L:SAHW},
 {id:'rakat',ic:'ph-clock',g:'s',t:['Rakʿahs and sunnah prayers','عدد الركعات والسنن الرواتب'],i:['The 5 fard prayers and the 12 sunnah rakʿahs around them.','الصلوات الخمس، والسنن الرواتب الاثنتا عشرة.'],rakat:1},
 {id:'wudu',ic:'ph-drop',g:'p',t:['Wudu, step by step','صفة الوضوء'],i:['As ʿUthman showed the wudu of the Prophet ﷺ.','كما وصف عثمان رضي الله عنه وضوء النبي ﷺ.'],L:WUDU},
 {id:'wbreak',ic:'ph-drop-slash',g:'p',t:['What breaks wudu','نواقض الوضوء'],i:['After one of these, make wudu again before salah.','بعد أحدها توضأ قبل الصلاة.'],L:WBREAK,school:2},
 {id:'ghusl',ic:'ph-shower',g:'p',t:['Ghusl','الغسل'],i:['The full bath that purifies.','صفة الغسل.'],L:GHUSL},
 {id:'tayam',ic:'ph-mountains',g:'p',t:['Tayammum','التيمم'],i:['When water cannot be used.','عند تعذر استعمال الماء.'],L:TAYAM}];
/* the five prayers (Bukhari 350 + agreed); rawatib (Tirmidhi 414) */
const FIVE=[['الفجر','Fajr',2,['2 before','ركعتان قبلها']],['الظهر','Dhuhr',4,['4 before · 2 after','أربع قبلها · ركعتان بعدها']],['العصر','ʿAsr',4,null],['المغرب','Maghrib',3,['2 after','ركعتان بعدها']],['العشاء','ʿIsha',4,['2 after','ركعتان بعدها']]];

/* ============ view ============ */
const T=a=>X(a[0],a[1]);
const RD=()=>(S.gd=S.gd||{},S.gd);
let CUR=null;
function item(it,i){const [ar,en,te,ta,ss,d]=it;const txt=AR_?ta:te;
 return `<details class="gd-i"><summary><span class="gd-n">${AR_?AN(i+1):String(i+1).padStart(2,'0')}</span><span class="gd-t"><b ${AR_?'lang="ar"':''}>${E(AR_?ar:en)}</b>${AR_?'':`<small lang="ar" dir="rtl">${E(ar)}</small>`}</span><i class="ph ph-caret-down gd-cv"></i></summary>
 <div class="gd-b">${txt?`<p>${E(txt)}</p>`:''}${d?dh(d):''}<div class="gd-ss">${(ss||[]).map(src).join('')}</div></div></details>`}
function rakat(){return `<div class="gd-tbl"><div class="gd-tr gd-th"><span>${E(X('Salah','الصلاة'))}</span><span>${E(X('Fard','الفريضة'))}</span><span>${E(X('Sunnah','السنة الراتبة'))}</span></div>
 ${FIVE.map(([a,e,n,su])=>`<div class="gd-tr"><span><b>${E(AR_?a:e)}</b>${AR_?'':`<small lang="ar">${a}</small>`}</span><span class="gd-num">${AR_?AN(n):n}</span><span>${su?E(T(su)):'—'}</span></div>`).join('')}</div>
 <div class="gd-ss">${src('bukhari:350')}${src('tirmidhi:414')}${src('muslim:728')}</div>
 <details class="gd-i" open><summary><span class="gd-n">${AR_?'٭':'+'}</span><span class="gd-t"><b>${E(X('Witr','الوتر'))}</b>${AR_?'':'<small lang="ar">الوتر</small>'}</span><i class="ph ph-caret-down gd-cv"></i></summary>
 <div class="gd-b"><p>${E(X('After ʿIsha, before Fajr. Pray two by two, and end with one (or 3, 5…). It is the last salah of the night.','بعد العشاء وقبل الفجر: مثنى مثنى، ثم أوتر بواحدة (أو ثلاث أو خمس…). واجعلها آخر صلاتك بالليل.'))}</p><div class="gd-ss">${src('bukhari:990')}</div></div></details>
 <details class="gd-i"><summary><span class="gd-n">${AR_?'٭':'+'}</span><span class="gd-t"><b>${E(X('Sick or travelling','المريض والمسافر'))}</b>${AR_?'':'<small lang="ar">المريض والمسافر</small>'}</span><i class="ph ph-caret-down gd-cv"></i></summary>
 <div class="gd-b"><p>${E(X('Sick: pray standing; if you cannot, sitting; if you cannot, on your side. Travelling: the 4 rakʿah prayers become 2.','المريض: يصلي قائمًا، فإن لم يستطع فقاعدًا، فإن لم يستطع فعلى جنب. والمسافر يقصر الرباعية ركعتين.'))}</p><div class="gd-ss">${src('bukhari:1117')}${src('bukhari:350')}</div></div></details>`}
function schoolNote(k){return k===2?`<p class="gd-sch"><i class="ph ph-info"></i>${E(X('Scholars differ on camel meat and touching. This follows one well-known view. If your teacher teaches another, follow your teacher.','اختلف العلماء في لحم الإبل ومسّ الفرج، وهذا قول معروف. إن كان شيخك يعلّم غيره فاتّبع شيخك.'))}</p>`
 :`<p class="gd-sch"><i class="ph ph-info"></i>${E(X('These counts follow a well-known teaching book (Shurut as-Salah). Other schools group a few items differently; the salah itself is almost the same. If your teacher counts them another way, follow your teacher.','هذا العدّ على ما في متن «شروط الصلاة وأركانها وواجباتها». وبعض المذاهب تعدّ بعضها بطريقة أخرى، والصلاة نفسها تكاد تكون واحدة. إن كان شيخك يعدّها بغير ذلك فاتّبع شيخك.'))}</p>`}
function chapter(id){const c=CH.find(x=>x.id===id);if(!c)return;CUR=id;const done=RD()[id];
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${E(X('Muslim guide','دليل المسلم','Qajeelfama Muslimaa','Hagaha Muslimka'))}</h1>${XB}</div>
 <button class="gd-bk" id="gdBk"><i class="ph ph-caret-left flip"></i>${E(X('All topics','كل المواضيع'))}</button>
 <div class="gd-ch"><span class="gd-ci"><i class="ph ${c.ic}"></i></span><h2>${E(T(c.t))}</h2><p>${E(T(c.i))}</p></div>
 ${c.rakat?rakat():`<div class="gd-l">${c.L.map(item).join('')}</div>`}
 ${c.school?schoolNote(c.school):''}
 <button class="big ${done?'ghost2':''} gd-done" id="gdDn"><i class="ph ${done?'ph-check-circle':'ph-check'}"></i>${E(done?X('Read · tap to read again later','قرأته · اضغط لإلغاء العلامة'):X('I read this','قرأت هذا'))}</button>
 ${nextBtn(id)}`.replace(/ﷺ/g,'<span class="saw">ﷺ</span>'));
 $('gdBk').onclick=()=>{vib(6);home()};
 $('gdDn').onclick=()=>{const r=RD();if(r[id])delete r[id];else{r[id]=new Date().toISOString().slice(0,10);celebrate()}save();vib(10);chapter(id);};
 const n=$('gdNx');if(n)n.onclick=()=>{vib(6);chapter(n.dataset.id);const sh=$('sh');if(sh)sh.scrollTop=0};
 const sh=$('sh');if(sh)sh.scrollTop=0}
function nextBtn(id){const i=CH.findIndex(x=>x.id===id),n=CH[i+1];if(!n)return '';
 return `<button class="gd-nx" id="gdNx" data-id="${n.id}"><span><small>${E(X('Next','التالي'))}</small><b>${E(T(n.t))}</b></span><i class="ph ph-caret-right flip"></i></button>`}
function celebrate(){try{const b=$('gdDn');if(!b)return;b.classList.add('gd-pop');for(let k=0;k<10;k++){const s=document.createElement('i');s.className='gd-sp';s.style.setProperty('--a',(k*36)+'deg');b.appendChild(s)}}catch(e){}}
function row(c){const d=RD()[c.id];return `<button class="gd-r" data-gd="${c.id}"><span class="gd-ri"><i class="ph ${c.ic}"></i></span><span class="gd-rt"><b>${E(T(c.t))}</b><small>${E(T(c.i))}</small></span>${d?'<i class="ph ph-check-circle gd-ok"></i>':'<i class="ph ph-caret-right flip gd-cv"></i>'}</button>`}
function home(){CUR=null;const r=RD(),n=CH.filter(c=>r[c.id]).length;
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${E(X('Muslim guide','دليل المسلم','Qajeelfama Muslimaa','Hagaha Muslimka'))}</h1>${XB}</div>
 <div class="gd-hero"><p lang="ar" dir="rtl">صَلُّوا كَمَا رَأَيْتُمُونِي أُصَلِّي</p><small>${E(X('"Pray as you have seen me pray."',''))}</small>${src('bukhari:631')}</div>
 <div class="gd-pg"><span style="--p:${n/CH.length}"></span><small>${E(X(n+' of '+CH.length+' read','قرأت '+AN(n)+' من '+AN(CH.length)))}</small></div>
 <h3 class="gd-gh">${E(X('Salah','الصلاة'))}</h3><div class="gd-g">${CH.filter(c=>c.g==='s').map(row).join('')}</div>
 <h3 class="gd-gh">${E(X('Purity','الطهارة'))}</h3><div class="gd-g">${CH.filter(c=>c.g==='p').map(row).join('')}</div>
 <h3 class="gd-gh">${E(X('Learn','تعلّم'))}</h3><div class="gd-g">
  <button class="gd-r" id="gdLn"><span class="gd-ri"><i class="ph ph-graduation-cap"></i></span><span class="gd-rt"><b>${E(X('Names, prophets and his family ﷺ','الأسماء والأنبياء وآله ﷺ'))}</b><small>${E(X('Names of Allah, his names ﷺ, the 25 prophets','أسماء الله، أسماؤه ﷺ، الأنبياء الخمسة والعشرون'))}</small></span><i class="ph ph-caret-right flip gd-cv"></i></button>
  <button class="gd-r" id="gdAd"><span class="gd-ri"><i class="ph ph-sun-horizon"></i></span><span class="gd-rt"><b>${E(X('Adhkar after salah','أذكار بعد الصلاة'))}</b><small>${E(X('With audio and counter','مع الصوت والعدّاد'))}</small></span><i class="ph ph-caret-right flip gd-cv"></i></button></div>
 <p class="stnote">${E(X('Every rule here links to its proof. Works without internet.','كل حكم هنا مربوط بدليله، ويعمل دون إنترنت.'))}</p>`.replace(/ﷺ/g,'<span class="saw">ﷺ</span>'));
 $$('#sh [data-gd]').forEach(b=>b.onclick=()=>{vib(6);chapter(b.dataset.gd)});
 $('gdLn').onclick=()=>{vib(6);if(window.FQLRN)FQLRN.open('names')};
 $('gdAd').onclick=()=>{vib(6);closeSheet();setTimeout(()=>{try{go('dhikr')}catch(e){}},260)}}
function open(id){if(id&&CH.some(c=>c.id===id))chapter(id);else home()}
/* deep links: #muslim-guide, #prayer-guide */
const fromHash=()=>{const h=location.hash;if(h==='#muslim-guide')open();else if(h==='#prayer-guide')open('how')};
setTimeout(fromHash,1300);addEventListener('hashchange',fromHash);
window.FQGD={open,CH};
})();
