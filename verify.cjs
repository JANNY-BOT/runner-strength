const fs=require('fs'),vm=require('vm'),assert=require('assert');
const nodes=new Map();const node=()=>({innerHTML:'',value:'',close(){},showModal(){}});const sandbox={document:{getElementById(id){if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)}},localStorage:{getItem(){return null},setItem(){}},clearInterval(){},setInterval(){},alert(){},console};vm.createContext(sandbox);for(const file of ['coaching.js','media-catalog.js','supplement-media.js','v23-media.js','v24-media.js','media-player.js','actions-v23.js','actions-v24.js','static-issues.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+file,'utf8'),sandbox);vm.runInContext(fs.readFileSync(__dirname+'/app.js','utf8'),sandbox);
vm.runInContext(`
showPlan=()=>{};save=()=>{};
const seen=new Set();
for(const m of ['regular','correct'])for(const level of [1,2])for(const excludeJump of [true,false])for(const equipment of ['无器械','哑铃','弹力带','健身房器械'])for(const duration of [15,20,30,40])for(let iteration=0;iteration<10;iteration++){
mode=m;settings={level,excludeJump,nordicReady:true,duration,equipment,issues:[7,8,9],weights:[40,25,20,10,5]};plan=[];locked.clear();generate();
if(new Set(plan.map(a=>a.id)).size!==plan.length)throw Error('duplicate');
if(plan.some(a=>a.level>level))throw Error('difficulty exceeded');
if(plan.some(a=>a.equipment!=='无器械'&&a.equipment!==equipment))throw Error('equipment missing');
if((level===1||excludeJump)&&plan.some(isJump))throw Error('unsafe jump');
if(plan.filter(isJump).length>1)throw Error('jump quota exceeded');
if(plan.filter(a=>[45,46].includes(a.id)).length>1)throw Error('duplicate Nordic pattern');
if(![0,1,2,3,4].every(s=>plan.some(a=>a.stage===s)))throw Error('incomplete stages');
if(plan.length!==({15:5,20:6,30:8,40:10}[duration]))throw Error('target count');
const order=[0,1,5,2,3,4];if(plan.some((a,i)=>i&&order.indexOf(a.stage)<order.indexOf(plan[i-1].stage)))throw Error('stage order');
plan.forEach(a=>seen.add(a.kind));
}
for(const kind of ['iso','elastic','power'])if(!seen.has(kind))throw Error('Functional training not sampled: '+kind);
settings={level:2,excludeJump:false,equipment:'健身房器械'};if(![45,46].every(id=>pool().some(a=>a.id===id)))throw Error('Nordic should need no extra readiness');
settings.equipment='无器械';if(pool().some(a=>[45,46].includes(a.id)))throw Error('Nordic equipment');
settings.level=1;if(!pool().some(a=>a.id===43)||pool().some(a=>a.id===44))throw Error('Hinge progression');
feedback[43]='太难';if(pool().some(a=>a.id===43))throw Error('Difficulty feedback');delete feedback[43];
settings={level:2,excludeJump:false,equipment:'无器械',duration:30,weights:[1,1,1,1,1]};plan=[actions[38]];locked=new Set([38]);generate();if(!plan.some(a=>a.id===38)||plan.filter(isJump).length>1)throw Error('Locked jump');settings.excludeJump=true;generate();if(plan.some(isJump))throw Error('Unsafe lock retained');locked.clear();
setup('correct');if(app.innerHTML.includes('name="w0"'))throw Error('correct mode weights');if(!app.innerHTML.includes('<animate'))throw Error('missing atlas');
if(app.innerHTML.includes('可选功能性训练')||app.innerHTML.includes('name="function"'))throw Error('Old functional form');
setup('regular');if(!app.innerHTML.includes('name="w0"'))throw Error('regular mode weights missing');
console.log('Passed: 1280 generated plans, automatic functional sampling, difficulty/equipment/readiness/lock safety, complete stages and forms.');
`,sandbox);

vm.runInContext(`
let available=0,missing=0;
for(const a of actions){const html=actionDemo(a);const item=exerciseMedia[a.id];
 if(/undefined|NaN|detailed-human/.test(html.replace(/data:image[^"]+/g,'')))throw Error('Invalid media markup '+a.id+' '+html.slice(Math.max(0,html.indexOf('undefined')-80),html.indexOf('undefined')+100));
 if(!html.includes('关注活动部位')||!html.includes('保持稳定 / 接触'))throw Error('Missing cues');
 if(item){available++;if(!html.includes(item.source))throw Error('Missing source');
 if(item.type==='video'){if(!html.includes('需联网')||!html.includes(item.watchUrl)||html.includes('<iframe'))throw Error('Video must be opt-in with fallback');if(!videoEmbedUrl(item))throw Error('Invalid video URL');if(createMediaSession({dataset:{action:a.id}})!==null)throw Error('Video entered frame loop');}
 else if(item.status==='custom'){if(!html.includes('项目原创')||html.includes('CC BY-SA 4.0')||!html.includes('尚待专业审校'))throw Error('Custom attribution incorrect');}
 else{if(!html.includes('CC BY-SA 4.0'))throw Error('Missing license');if(item.status!=='matched'&&!html.includes('素材与本动作的区别'))throw Error('Missing variant disclosure');}}
 else{missing++;if(!html.includes('尚未找到匹配的免费演示')||html.includes('source-frame'))throw Error('Unmarked missing media');}
 detail(a.id);
}
if(available!==67||missing!==0)throw Error('Coverage mismatch');
console.log('Passed: 43 licensed demos, 23 public videos, 1 original demo, all 67 detail views, attribution and variant notices.');
`,sandbox);
const media={...JSON.parse(fs.readFileSync(__dirname+'/media-map.json','utf8')),...JSON.parse(fs.readFileSync(__dirname+'/supplement-media.json','utf8')),...JSON.parse(fs.readFileSync(__dirname+'/v23-media.json','utf8')),...JSON.parse(fs.readFileSync(__dirname+'/v24-media.json','utf8'))};const crypto=require('crypto');const hashes=JSON.parse(fs.readFileSync(__dirname+'/licenses/asset-sha256.json'));
for(const [file,hash] of Object.entries(hashes)){assert.equal(crypto.createHash('sha256').update(fs.readFileSync(__dirname+'/'+file)).digest('hex'),hash)}
for(const item of Object.values(media)){if(item.type==='video')continue;for(const file of item.frames){const svg=fs.readFileSync(__dirname+'/'+file,'utf8');assert(!/<script|onload=|<foreignObject|href="https?:/i.test(svg),'Unsafe asset');assert(svg.includes('<svg'))}assert(fs.readFileSync(__dirname+'/'+item.gif).subarray(0,6).toString().startsWith('GIF'));}
vm.runInContext(`
const elements={'.source-frame':{},'.marker-layer':{},'input[type=range]':{},'.demo-play':{},'.play-state':{}};
const section={dataset:{action:'0'},isConnected:true,querySelector:s=>elements[s],closest:()=>null};
const button={closest:()=>section};const range=elements['input[type=range]'];range.closest=()=>section;
let state=createMediaSession(section);if(!state.playing)throw Error('Matched demo should play');
toggleDemo(button);if(state.playing||elements['.demo-play'].textContent!=='播放演示')throw Error('Pause failed');
range.value=2;seekMedia(range);if(state.index!==2||state.playing||elements['.source-frame'].src!==mediaFrameSrc(exerciseMedia[0].frames[0]))throw Error('Seek failed');
restartDemo(button);if(!state.playing||state.index!==0)throw Error('Replay failed');
section.querySelectorAll=()=>[{disabled:false}];mediaLoadError({closest:()=>section,dataset:{localRetry:'1'}});if(!state.failed||state.playing)throw Error('Missing-file fallback failed');
console.log('Passed: local assets and hashes, offline frame assets, pause/seek/replay and load-error behavior.');
`,sandbox);

vm.runInContext(`
location={protocol:'file:'};
for(const a of actions.filter(a=>exerciseMedia[a.id]?.type==='video')){const m=exerciseMedia[a.id],html=actionDemo(a);if(m.provider==='youtube'&&html.includes('onclick="loadPublicVideo'))throw Error('file page should link to YouTube');if(!html.includes('打开原视频'))throw Error('Missing external link');}
location.protocol='http:';if(!actionDemo(actions[2]).includes('onclick="loadPublicVideo'))throw Error('HTTP video player missing');
if(videoEmbedUrl({provider:'youtube',videoId:'bad<script>'})!==null||videoEmbedUrl({provider:'vimeo',videoId:'1/../../'})!==null)throw Error('Invalid embed accepted');
let iframe;document.createElement=tag=>{if(tag!=='iframe')throw Error('Unexpected node');return {}};
const slot={replaceChildren(f){iframe=f}};const videoSection={dataset:{action:12},querySelector:()=>slot};
loadPublicVideo({closest:()=>videoSection});if(iframe.src!=='https://player.vimeo.com/video/419849004?dnt=1'||!iframe.title||iframe.src.includes('autoplay'))throw Error('Video opt-in failed');
let removed=0;document.querySelectorAll=()=>[{remove(){removed++}}];stopPublicVideos();if(removed!==1)throw Error('Close cleanup failed');delete document.querySelectorAll;
for(const filter of ['all','local','reference','public-video','custom','missing'])renderMediaCoverage(filter);
console.log('Passed: file-open video fallback, opt-in player, URL allowlist, close cleanup and all coverage filters.');
`,sandbox);
const supplemental=JSON.parse(fs.readFileSync(__dirname+'/supplement-media.json','utf8'));
assert.equal(Object.values(supplemental).filter(m=>m.type==='video').length,21);
for(const m of Object.values(supplemental)){if(m.type==='video'){assert(m.embedVerified);assert(m.author&&m.license&&m.checkedAt)}else for(const f of m.frames){const data=vm.runInContext('embeddedMediaFrames['+JSON.stringify(f)+']',sandbox);assert(Buffer.from(data.split(',')[1],'base64').equals(fs.readFileSync(__dirname+'/'+f.replace('.svg','.png'))));}}
console.log('Passed: 21 platform oEmbed records and embedded original PNGs match local files.');

vm.runInContext(`
library();if(document.getElementById('results').innerHTML.includes('动作指导'))throw Error('Library must start with parts');
if((document.getElementById('results').innerHTML.match(/class="part-card"/g)||[]).length!==5)throw Error('Five parts expected');
selectLibraryPart(0);const hipMarkup=document.getElementById('results').innerHTML;if(!hipMarkup.includes('扶物单腿髋铰链')||!hipMarkup.includes('单腿罗马尼亚硬拉')||hipMarkup.includes('北欧腿弯举'))throw Error('Part drill-down');
document.getElementById('library-level').value='1';renderLibrary();if(document.getElementById('results').innerHTML.includes('单腿罗马尼亚硬拉'))throw Error('Beginner filter');
selectLibraryPart(null);document.getElementById('library-level').value='';document.getElementById('search').value='北欧';renderLibrary();if((document.getElementById('results').innerHTML.match(/class="part-card"/g)||[]).length!==1)throw Error('Search category counts');selectLibraryPart(1);if(!document.getElementById('results').innerHTML.includes('辅助离心'))throw Error('Nordic search');
document.getElementById('search').value='not-present';renderLibrary();if(!document.getElementById('results').innerHTML.includes('没有匹配'))throw Error('Empty state');
document.getElementById('search').value='';favorites=[43];library(true);selectLibraryPart(0);if(!document.getElementById('results').innerHTML.includes('扶物单腿髋铰链')||document.getElementById('results').innerHTML.includes('单腿罗马尼亚硬拉'))throw Error('Favorites filter');
for(const a of additionalActions){for(const key of ['muscles','regression','progression','errors','risk','prescription'])if(!a[key])throw Error('Incomplete new guide '+a.id);}
console.log('Passed: category-first library, part drill-down, beginner/advanced filters, search/empty/favorites and 13 complete guides.');
`,sandbox);


vm.runInContext(`
if(actions.length!==67||issues.length!==16||maps.length!==16||targeted.length!==16||observations.length!==16)throw Error('V2.4 data counts');
for(const m of ['correct','regular']){setup(m);if(/nordicReady|nordic-readiness|北欧固定装置|已能稳定完成北欧辅助离心/.test(app.innerHTML))throw Error('Removed UI remains');if(!app.innerHTML.includes('<option>健身房器械</option>'))throw Error('Gym option missing');}
setup('correct');if(!app.innerHTML.includes('静态站姿观察')||!app.innerHTML.includes('胫骨外翻')||!app.innerHTML.includes('骨盆前倾'))throw Error('Static UI absent');if((app.innerHTML.match(/name="issue"/g)||[]).length!==16)throw Error('Issue inputs');
const seenGym=new Set();
for(const issue of [12,13,14,15])for(const level of [1,2])for(const equipment of ['无器械','健身房器械'])for(const duration of [15,20,30,40])for(let n=0;n<10;n++){
 mode='correct';settings={issues:[issue],level,equipment,duration,excludeJump:true};plan=[];locked.clear();generate();
 if(![0,1,2,3,4].every(stage=>plan.some(a=>a.stage===stage)))throw Error('Incomplete static plan');
 if(!plan.some(a=>targeted[issue].includes(a.id)))throw Error('No related exercise in static plan');
 if(plan.some(a=>a.level>level||isJump(a)||(a.equipment!=='无器械'&&a.equipment!==equipment)))throw Error('Static eligibility');
 if(plan.length!==({15:5,20:6,30:8,40:10}[duration]))throw Error('Static action count');
 if(!planSummary().includes('静态表现的练习目标'))throw Error('Missing static boundaries');
 plan.filter(a=>a.id>=56&&a.equipment==='健身房器械').forEach(a=>seenGym.add(a.id));
}
settings={level:1,equipment:'健身房器械',excludeJump:true};if(![56,57,58,59,60,61,62,63].every(id=>pool().some(a=>a.id===id))||pool().some(a=>a.id===64))throw Error('Gym beginner/advanced classification');settings.level=2;if(!pool().some(a=>a.id===64))throw Error('Gym advanced missing');
for(const equipment of ['无器械','弹力带','哑铃']){settings.equipment=equipment;if(pool().some(a=>a.equipment==='健身房器械'))throw Error('Gym leaks into home');}
for(const a of v24Actions){for(const key of ['apparatus','muscles','regression','progression','errors','risk','prescription'])if(!a[key])throw Error('Incomplete v24 guide');}
for(let i=12;i<16;i++){if(!targeted[i].every(id=>actions[id]))throw Error('Unknown target');const svg=diagram(i);if(!svg.includes('不作角度测量或诊断')||svg.includes('undefined')||svg.includes('<animate'))throw Error('Invalid static atlas');}
favorites=[];library();document.getElementById('search').value='健身房器械';renderLibrary();selectLibraryPart(1);const html=document.getElementById('results').innerHTML;if(!html.includes('器械腿举')||html.includes('徒手深蹲'))throw Error('Gym library search');
console.log('Passed: 640 static-profile plans, 4 new observations, gym equipment filtering/search, removed Nordic gate and 11 complete guides.');
`,sandbox);
