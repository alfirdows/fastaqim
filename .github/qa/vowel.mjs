// The long vowel check in fq-recite.js on real recitations, in Node. Usage: node vowel.mjs <dir with package @tilawa/core 1.0.0-rc.1 as tw/> tier wav surah a1 a2 [expected "ayah:word,..."]
import fs from 'fs';import path from 'path';import {pathToFileURL} from 'url';
const [,,dir,tier,wav,su,a1,a2,want='',swap='']=process.argv;const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'../..');
const sj=path.join(dir,'tw/dist/runtime/session.js');let c=fs.readFileSync(sj,'utf8');if(!c.includes('FQ_RC_HEARD')){const n=c.replace('recorded.push(e);\n','recorded.push(e);\n            globalThis.FQ_RC_HEARD&&globalThis.FQ_RC_HEARD(e);\n');if(n===c)throw 1;fs.writeFileSync(sj,n)}
const {createTilawa,readWav}=await import(pathToFileURL(path.resolve(dir,'tw/dist/node.js')));
const src=fs.readFileSync(path.join(root,'next/v6/fq-recite.js'),'utf8').match(/\/\*VC\*\/([\s\S]*?)\/\*VC-end\*\//)[1];const vowels=new Function(src+';return vowels')();
const ref=JSON.parse(fs.readFileSync(path.join(root,'assets/tilawa/v1/reference/ref-v2.json')));const got=[];const vc=vowels(ref,+su,(a,k,x,y)=>got.push([a,k,x,y]));
const mem=path.join(dir,'cache');for(const t of['spliced-clean','spliced-clean-lite']){const d=path.join(mem,t+'@1-int8');fs.mkdirSync(d,{recursive:true});if(!fs.existsSync(d+'/model.onnx'))fs.copyFileSync(path.join(root,'assets/tilawa/v1/models',t,'1-int8/model.onnx'),d+'/model.onnx')}
const tw=await createTilawa({tier,cacheDir:mem,threads:2});const ses=tw.startMemorization({surah:+su,fromAyah:+a1,toAyah:+a2});let own=0,txt='';
globalThis.FQ_RC_HEARD=e=>{txt+=e.phonemes.map(p=>p.p).join('');vc.heard(e)};
ses.subscribe(e=>{if(e.type==='position'&&e.state==='locked'&&e.observed?.[0]?.word.surah===+su)vc.at(e.observed[0].word.ayah,e.timeMs||0);if(e.type==='checker'&&e.state==='confirmed')own++});
const {samples,sampleRate}=await readWav(wav),q=sampleRate/5|0;for(let i=0;i<samples.length;i+=q)await ses.pushAudio(samples.subarray(i,i+q),sampleRate);await ses.end();vc.end();
const g=got.map(x=>x[0]+':'+x[1]).join(','),pass=g===want;console.log(`${pass?'PASS':'FAIL'} ${path.basename(wav)} ${tier} ${su}:${a1}-${a2} ${(samples.length/sampleRate).toFixed(0)}s flagged [${got.map(x=>x.join(' ')).join('; ')}] engine flagged ${own}`);if(!pass||process.env.V)console.log(txt.slice(0,3000));process.exit(pass?0:1);
