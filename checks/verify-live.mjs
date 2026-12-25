import {chromium, webkit} from 'playwright';
import {inflateSync} from 'node:zlib';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const base=process.env.SHIPSITE_URL, engine=process.env.SHIPSITE_BROWSER||'chromium';
const report={controls:[],downloads:[],overflow:[],consoleErrors:[],failedRequests:[],realInput:[]};
const browser=await ({chromium,webkit})[engine].launch();
function check(name,ok,detail=''){report.controls.push({name,ok:!!ok,detail});assert.ok(ok,name+': '+detail)}
async function run(mobile){
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,acceptDownloads:true});
 if(mobile)await page.addInitScript(()=>{delete Navigator.prototype.gpu});
 page.setDefaultTimeout(8500);
 const loc=s=>page.locator(s), click=s=>loc(s).first().click(),fill=(s,v)=>loc(s).fill(v);
 const calls=[];
 page.on('console',m=>{if(m.type()==='error'&&!/report.only/i.test(m.text()))report.consoleErrors.push(m.text())});
 page.on('pageerror',e=>report.consoleErrors.push(e.message));
 page.on('request',r=>{if(r.url().endsWith('/api/parse-invoice'))calls.push(r.url())});
 page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)report.failedRequests.push(`${r.status()} ${r.url()}`)});
 page.on('requestfailed',r=>{if(r.url().startsWith(base))report.failedRequests.push(r.url()+' '+r.failure()?.errorText)});
 async function width(){const w=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(w>0)report.overflow.push({url:page.url(),w})}
 async function visit(route){const res=await page.goto(new URL(route,base).href);assert.equal(res.status(),200);await page.waitForTimeout(450);await width()}
 async function download(name){await loc('[data-reviewed]').check();const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:/export watermark-free pdf/i}).click()]);const data=await readFile(await file.path());const type=data.subarray(0,5).toString();const ok=type==='%PDF-'&&data.length>1000&&data.subarray(-40).includes('%%EOF');report.downloads.push({name,ok,type,bytes:data.length});assert.ok(ok);
 const raw=data.toString('latin1');const streams=[...raw.matchAll(/stream\r?\n([\s\S]*?)\r?\nendstream/g)].map(m=>inflateSync(Buffer.from(m[1],'latin1')).toString('latin1')).join(' ');
 check('PDF heading and no watermark',streams.includes(name.includes('proforma')?'(PROFORMA INVOICE)':'(Invoice)')&&!/watermark|aiinvoicegenerator/i.test(streams),name)}
 await visit('/');
 if(!mobile&&engine==='chromium'&&process.env.SHIPSITE_FIXTURES){
 const m=JSON.parse(await readFile(process.env.SHIPSITE_FIXTURES,'utf8'));
 for(const a of m.assignments.filter(x=>x.tool==='draft')){
 const file=m.fixtures[a.fixture];const text=await readFile(path.join(process.cwd(),m.dir,file.file),'utf8');const start=Date.now();const row={tool:a.tool,fixtures:[a.fixture],ok:false,finished:false,seconds:0,detail:'Submitting original text'};report.realInput.push(row);
 await fill('#invoice-source',text);const [res]=await Promise.all([page.waitForResponse(r=>r.url().endsWith('/api/parse-invoice'),{timeout:480000}),click('[data-tool-primary]')]);row.seconds=(Date.now()-start)/1000;row.detail=`${text.length} chars, HTTP ${res.status()}`;assert.ok(res.ok(),row.detail);const draft=await res.json();await loc('#invoiceEditor').waitFor();assert.equal(draft.invoice_number,null);assert.equal(draft.total,null);assert.ok(Array.isArray(draft.missing_fields));row.finished=true;row.ok=true;row.detail+=', no invoice number or total in literary prose; editable review';
 }
 }
 await visit('/');
 if(await loc('#invoice-source').isVisible())await click('button:has-text("Manual invoice")');
 await fill('#seller','Fox Studio');await fill('#buyer','Town Library');await fill('#item','Print layout');await fill('#qty','2.5');await fill('#rate','80');
 await click('#invoiceEditor summary');
 for(const [key,value] of Object.entries({currency:'USD',number:'FOX-45',issued:'2026-05-01',due:'2026-06-01',sellerAddress:'17 Hill St',buyerAddress:'12 Main St',sellerEmail:'studio@example.org',buyerEmail:'library@example.org',taxAmount:'10',tax:'8',discount:'25',deposit:'19',notes:'Thank you'}))await fill('#'+key,value);
 await click('button:has-text("Save business details")');await fill('#seller','New');await click('button:has-text("Use saved business details")');check('stored business header',await loc('#seller').inputValue()==='Fox Studio');
 await click('#invoiceEditor details input[type=checkbox]');await click('#invoiceEditor details input[type=checkbox]');await click('#invoiceEditor summary');
 await click('button:has-text("Add line item")');await fill('#item2','Printing');await fill('#qty2','2');await fill('#rate2','5');await click('button:has-text("Remove item")');
 check('discount, tax and deposit', (await loc('.paper').innerText()).includes('170.00'));await width();
 await page.reload();await loc('.paper').waitFor();check('saved draft restored',await loc('#buyer').inputValue()==='Town Library');
 await click('#invoiceEditor summary');await click('button:has-text("Clear draft")');await loc('#invoice-source').waitFor();
 await visit('/invoice-number-generator/');const before=calls.length;
 await fill('#prefix','LAB-');await fill('#padding','4');await fill('#start','42');await click('[data-tool-primary]');check('start',await loc('#number-result').innerText()==='LAB-0042');
 await fill('#previous','LAB-0098');await click('[data-tool-primary]');await loc('#number-result').waitFor();check('increment',(await loc('#number-result').innerText()).includes('0099'));await width();await click('#tool button:has-text("Copy")');check('local numbering',calls.length===before);
 const issued=await loc('#number-result').innerText();await click('#tool a[href*="#number="]');
 await loc('#number').waitFor();check('editor adopts issued number',(await loc('#number').inputValue())===issued,issued);await width();
 for(const route of ['/online-invoice-generator-free/','/freelance-invoice-generator/','/proforma-invoice-generator/']){
 await visit(route);await click('[data-shipsite-sample] button');await width();await download(route);
 }
 await visit('/contact/');await fill('[name=email]','qa@example.org');await fill('[name=message]','QA form check only. No reply requested.');
 if(!mobile && engine==='chromium' && new URL(base).hostname.endsWith('.workers.dev')){
 await click('[data-shipsite-contact] button');await page.getByText('Your message was saved.',{exact:false}).waitFor();check('contact saved',true);
 await visit('/');await click('.messageBox button');await fill('.messageBox input','qa@example.org');await click('.messageBox form button');await page.getByText('You’re on the waitlist.').waitFor();check('waitlist saved',true);
 }
 await page.close();
}
try{await run(false);if(engine==='chromium')await run(true)}catch(e){report.controls.push({name:'workflow',ok:false,detail:e.message.slice(0,300)});console.error(e);process.exitCode=1}finally{await browser.close();console.log('VERIFY_LIVE '+JSON.stringify(report));if(report.consoleErrors.length||report.failedRequests.length||report.overflow.length)process.exitCode=1}
