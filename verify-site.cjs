const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=__dirname,nodes=new Map();function element(id){if(!nodes.has(id))nodes.set(id,{innerHTML:'',value:'',hidden:false,focused:false,selected:false,focus(){this.focused=true},select(){this.selected=true}});return nodes.get(id)}
const context={document:{getElementById:element},app:element('app'),head(){element('app').innerHTML=''},location:{protocol:'file:',hostname:'',pathname:'/D:/private-folder/index.html',origin:'null'},navigator:{userAgent:'Test Browser'},URL,Date,console};vm.createContext(context);
for(const f of ['site-config.js','site.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),context);
vm.runInContext(`
if(siteConfig.author!=='JANNY-BOT'||siteConfig.version!=='2.5'||siteConfig.updatedAt!=='2026-12-01')throw Error('Site identity');
if(repositoryUrl()!=='')throw Error('Local repo should not be fabricated');
if(repositoryUrl({hostname:'janny-bot.github.io',pathname:'/runner-strength/index.html'})!=='https://github.com/JANNY-BOT/runner-strength')throw Error('Project repo');
if(repositoryUrl({hostname:'JANNY-BOT.github.io',pathname:'/'})!=='https://github.com/JANNY-BOT/janny-bot.github.io')throw Error('Account repo');
for(const loc of [{hostname:'example.com',pathname:'/runner/'},{hostname:'evil-janny-bot.github.io',pathname:'/runner/'},{hostname:'janny-bot.github.io',pathname:'/%2Fbad/'},{hostname:'janny-bot.github.io',pathname:'/%zz/'}])if(repositoryUrl(loc))throw Error('Unsafe inference');
for(const value of ['javascript:alert(1)','http://github.com/a/b','https://github.com.evil.test/a/b','https://user:pass@github.com/a/b','https://github.com/a/b/issues','https://github.com/a/b?token=x'])if(normalizeRepository(value))throw Error('Unsafe URL accepted');
if(normalizeRepository('https://github.com/JANNY-BOT/example.git/')!=='https://github.com/JANNY-BOT/example')throw Error('Repository normalization');
renderSiteFooter();if(!document.getElementById('site-footer').innerHTML.includes('JANNY-BOT')||!document.getElementById('site-footer').innerHTML.includes('2026-12-01'))throw Error('Footer');
aboutPage();if(!app.innerHTML.includes('版权与素材')||!app.innerHTML.includes('V2.5')||!app.innerHTML.includes('MAINTENANCE.md'))throw Error('About page');
feedbackPage();if(!app.innerHTML.includes('项目仓库尚未配置'))throw Error('Local feedback fallback');
const ev={preventDefault(){}};prepareFeedback(ev);if(!document.getElementById('feedback-status').textContent.includes('请填写'))throw Error('Empty validation');
document.getElementById('feedback-type').value='动作或素材问题';document.getElementById('feedback-title').value='<img src=x onerror=alert(1)> 标题 & 中文';document.getElementById('feedback-description').value='第一步\\n第二步';document.getElementById('feedback-expected').value='正常显示';prepareFeedback(ev);
const draft=document.getElementById('feedback-draft').value;if(!draft.includes('V2.5')||draft.includes('private-folder')||!draft.includes('本地文件打开'))throw Error('Draft privacy');
if(document.getElementById('feedback-submit-link').innerHTML)throw Error('No repo should yield no link');
if(document.getElementById('feedback-output').hidden)throw Error('Draft not shown');
location={protocol:'https:',hostname:'janny-bot.github.io',origin:'https://janny-bot.github.io',pathname:'/runner-strength/index.html',search:'?secret=value',hash:'#private'};
const ctx=feedbackContext();if(ctx.page.includes('secret')||ctx.page.includes('private'))throw Error('URL secrets');
prepareFeedback(ev);const link=feedbackIssueLink('中文 & <test>',document.getElementById('feedback-draft').value);const parsed=new URL(link.url);if(parsed.pathname!=='/JANNY-BOT/runner-strength/issues/new'||parsed.searchParams.get('title')!=='[反馈] 中文 & <test>'||!link.prefilled)throw Error('Prefilled issue');
if(document.getElementById('feedback-submit-link').innerHTML.includes('<img'))throw Error('Draft HTML injection');
const long=feedbackIssueLink('长草稿','汉'.repeat(4000));if(long.prefilled||new URL(long.url).search)throw Error('Long URL fallback');
document.getElementById('feedback-form').oninput();if(!document.getElementById('feedback-output').hidden||document.getElementById('feedback-draft').value)throw Error('Stale draft');
console.log('Passed: author/footer/about, repo inference/validation, local feedback, privacy, HTML encoding, GitHub prefill and long-draft fallback.');
`,context);
(async()=>{
await vm.runInContext(`(async()=>{document.getElementById('feedback-draft').value='测试反馈';let copied='';navigator.clipboard={writeText:async text=>{copied=text}};await copyFeedback();if(copied!=='测试反馈'||!document.getElementById('feedback-status').textContent.includes('已复制'))throw Error('Clipboard success');navigator.clipboard={writeText:async()=>{throw Error('Permission denied')}};await copyFeedback();if(!document.getElementById('feedback-draft').selected||!document.getElementById('feedback-status').textContent.includes('手动复制'))throw Error('Clipboard fallback')})()`,context);
const required=['.nojekyll','.github/ISSUE_TEMPLATE/bug_report.md','.github/ISSUE_TEMPLATE/feature_request.md','.github/ISSUE_TEMPLATE/config.yml','README.md','CHANGELOG.md','MAINTENANCE.md','COPYRIGHT.md','CONTRIBUTING.md','site-config.js','site.js'];for(const f of required)assert(fs.existsSync(path.join(root,f)),f+' missing');
for(const f of ['index.html','credits.html']){const html=fs.readFileSync(path.join(root,f),'utf8');for(const match of html.matchAll(/(?:src|href)="([^"]+)"/g)){const ref=match[1];if(/^(?:https?:|data:|#|mailto:)/i.test(ref))continue;assert(!ref.startsWith('/'),'Root-relative path breaks project Pages: '+ref);const target=path.resolve(root,ref.split(/[?#]/)[0]);assert(target.startsWith(root+path.sep),'Out-of-root reference');assert(fs.existsSync(target),f+' missing '+ref)}}
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');assert(index.indexOf('site-config.js')<index.indexOf('site.js'));assert(index.indexOf('app.js')<index.indexOf('site.js'));assert(index.includes('name="author" content="JANNY-BOT"'));assert(index.includes('id="site-footer"'));assert(!/https?:[^"']+\.js/.test(index),'Unexpected remote script');
const configCode=fs.readFileSync(path.join(root,'site-config.js'),'utf8');const custom={URL,location:{protocol:'file:',hostname:'',pathname:'/'},document:{getElementById:element}};vm.createContext(custom);vm.runInContext(configCode.replace('"repositoryUrl": ""','"repositoryUrl": "https://github.com/JANNY-BOT/configured-repo"'),custom);vm.runInContext(fs.readFileSync(path.join(root,'site.js'),'utf8'),custom);assert.equal(vm.runInContext('repositoryUrl()',custom),'https://github.com/JANNY-BOT/configured-repo');
console.log('Passed: clipboard success/fallback, configured repository, publication files, script order and relative paths.');
})().catch(error=>{console.error(error);process.exitCode=1});
