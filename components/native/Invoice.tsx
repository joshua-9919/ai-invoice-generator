'use client';
import {useState,useEffect,useRef} from 'react';
import {Field,PrimaryAction,ToolFrame} from '@/components/Layout';
import {track} from '@/lib/shipsite-events';
import {decimal,emptyDraft,emptyItem,totals,type Draft,type Item} from './amounts';
import {extracted} from './extract';
import {download,type Labels,type Printable} from './pdf';
type Placement = 'sidebar'|'pdf';
const partners:Partial<Record<Placement,{href:string;label:string}>>={};
function Affiliate({where,u}:{where:Placement;u:Labels}){
 const partner=partners[where];
 if(!partner?.href.startsWith('https://')||!partner.label)return null;
 return <aside><p>{u.affiliateDisclosure}</p><a href={partner.href} rel="sponsored nofollow noreferrer" onClick={()=>track('affiliate_click',{where})}>{partner.label}</a></aside>
}
export type Mode='manual'|'draft'|'project'|'proposal';
type Sheet=Draft & {proforma:boolean;uncertain:string[];sourceTotal:string;sourceSubtotal:string};
function fresh(mode:Mode,u:Labels):Sheet{
 const d={...emptyDraft(),proforma:mode==='proposal',uncertain:[] as string[],sourceTotal:'',sourceSubtotal:'',currency:mode==='draft'?'':'USD'};
 if(mode==='project')d.items=[{...emptyItem(),description:u.projectName},{...emptyItem(),description:u.fixedName}];
 if(mode==='proposal')d.items[0].description=u.proposalName;
 return d;
}
export function example(mode:Mode,u:Labels){const d=fresh(mode,u);d.seller='Pine Studio';d.buyer='Oak Cafe';d.currency='USD';
 if(mode==='project'){Object.assign(d.items[0],{quantity:'4',price:'65'});d.items[1].amount='35'}
 else if(mode==='proposal'){d.items[0].amount='630';d.notes='Net 15'}
 else Object.assign(d.items[0],{description:'Website copy edits',quantity:'2',price:'50'});
 return d;
}
export function makePrint(d:Sheet,u:Labels):Printable{
 const t=totals(d),f=t.format;
 const pairs:[string,string][]=[];
 if(t.discount.gt(0)||d.tax||d.taxAmount)pairs.push([u.subtotal,f(t.subtotal)]);
 if(t.discount.gt(0))pairs.push([u.discount,'−'+f(t.discount)]);
 if(d.tax||d.taxAmount)pairs.push([d.tax?`${u.taxAmount} (${d.tax}%)`:d.taxLabel||u.taxAmount,f(t.tax)]);
 pairs.push([u.total,f(t.total)]);
 if(d.deposit){pairs.push([u.deposit,f(t.deposit)],[u.balance,f(t.balance)])}
 const label=(k:string,v:string)=>v?k+': '+v:'';
 return {title:d.proforma?u.proforma:u.invoice,number:d.number,meta:[label(u.issue,d.issued),label(u.due,d.due)].filter(Boolean),parties:[label(u.seller,[d.seller,d.sellerAddress,d.sellerEmail].filter(Boolean).join(', ')),label(u.buyer,[d.buyer,d.buyerAddress,d.buyerEmail].filter(Boolean).join(', '))].filter(Boolean),lines:d.items.map((i,n)=>({name:i.description,basis:i.quantity&&i.price?`${i.quantity} × ${i.price}`:'',amount:f(t.rows[n])})).filter(i=>i.amount||i.basis),totals:pairs,notes:[d.notes].filter(Boolean)};
}
export function Paper({p}:{p:Printable}){return <article className="paper"><header><strong>{p.title}</strong><span>{p.number}</span></header>{p.meta.concat(p.parties).map((v,i)=><div key={i}>{v}</div>)}{p.lines.map((x,i)=><div className="billRow" key={i}><span>{x.name}<small>{x.basis}</small></span><b>{x.amount}</b></div>)}<div className="sums">{p.totals.map(([a,b],i)=><div key={i}><span>{a}</span><strong>{b}</strong></div>)}</div>{p.notes.map((n,i)=><div key={i}>{n}</div>)}</article>}
export function Invoice({mode,u}:{mode:Mode;u:Labels}){
 const ai=mode==='draft',project=mode==='project',proposal=mode==='proposal';
 const key='invoice-v1-'+mode;
 const [d,set]=useState(()=>fresh(mode,u)),[hydrated,init]=useState(false),[editing,edit]=useState(!ai),[source,write]=useState(''),[reviewed,review]=useState(false),[error,fail]=useState(''),[status,say]=useState(''),[notice,tell]=useState(''),[busy,work]=useState(false),[saving,save]=useState(false),[prior,keep]=useState<{d:Sheet;source:string;editing:boolean}|null>(null);
 const request=useRef<AbortController|null>(null);
 useEffect(()=>{try{const v=localStorage.getItem(key);if(v){const data=JSON.parse(v);if(data.items?.length&&Object.keys(fresh(mode,u)).every(k=>k in data)){makePrint(data,u);set(data);edit(true)}}}catch{tell(u.storageError)}init(true)},[key,mode,u]);
 useEffect(()=>{
   if(mode!=='manual')return;
   const number=new URLSearchParams(window.location.hash.slice(1)).get('number');
   if(!number||number.length>200||/[\r\n]/.test(number))return;
   set(current=>({...current,number}));
   const control=document.getElementById('number');
   const options=control?.closest('details');
   if(options)options.open=true;
   control?.focus({preventScroll:true});
   history.replaceState(history.state,'',location.pathname+location.search);
 },[mode]);
 useEffect(()=>{if(hydrated&&!prior)try{if(JSON.stringify(d)===JSON.stringify(fresh(mode,u)))localStorage.removeItem(key);else localStorage.setItem(key,JSON.stringify(d))}catch{tell(u.storageError)}},[d,hydrated,key,mode,prior,u]);
 function change(p:Partial<Sheet>){set({...d,...p});review(false);say('');tell('')}
 function reset(){set(fresh(mode,u));review(false);write('');edit(!ai);fail('');say('');tell('')}
 function sample(){if(prior){set(prior.d);write(prior.source);edit(prior.editing);keep(null)}else{keep({d,source,editing});if(ai){write(u.hint);edit(false)}else set(example(mode,u))}review(false);fail('');say('');tell('');document.getElementById('tool')?.scrollIntoView()}
 async function parse(){if(busy)return;if(!source.trim()){fail(u.invalidNotes);document.getElementById('invoice-source')?.focus();return}
 const ctrl=new AbortController();request.current=ctrl;work(true);fail('');if(!prior)track('ai_parse_submit');const timer=setTimeout(()=>ctrl.abort('timeout'),60000);
 try{const r=await fetch('/api/parse-invoice',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({text:source}),signal:ctrl.signal});const data=await r.json();if(!r.ok){fail(data.error==='daily_limit'?u.limit:r.status===429?u.rateLimit:u.unavailable);return}
 const result=extracted(data);if(!result.items.length)result.items=[emptyItem()];set({...fresh(mode,u),...result});review(false);edit(true);say('');if(!prior)track('ai_parse_success');
 }catch{if(ctrl.signal.reason!=='cancel')fail(u.unavailable)}finally{clearTimeout(timer);work(false);request.current=null}}
 const t=totals(d),has=t.rows.some(Boolean),p=makePrint(d,u);
 const invalid=d.items.some((i,n)=>{if(project&&n<2&&!i.quantity&&!i.price&&!i.amount)return false;return !i.description.trim()||!t.rows[n]||Boolean((i.quantity||i.price)&&(!decimal(i.quantity)?.gt(0)||!decimal(i.price)))})||[d.tax,d.taxAmount,d.deposit,d.discount].some(v=>v&&!decimal(v))||t.net.lt(0)||t.balance.lt(0)||!!(d.currency&&!/^[A-Za-z]{3}$/.test(d.currency));
 const ready=has&&!invalid&&reviewed;
 async function exportFile(){if(saving)return;if(!ready){say(!has?u.missing:invalid?u.incorrect:u.review);document.querySelector<HTMLElement>(!has?'#invoiceEditor input':invalid?'#invoiceEditor input:invalid':'[data-reviewed]')?.focus();return}save(true);say('');try{await download(p,u);say(u.created);if(!prior)track('pdf_download')}catch(e){say(e instanceof Error&&e.message===u.loadError?u.loadError:u.exportError)}finally{save(false)}}
 function input(id:string,label:string,v:string,update:(v:string)=>void,num=false){return <Field label={label} htmlFor={id} key={id}><input id={id} name={id} data-tool-input={id} value={v} inputMode={num?'decimal':undefined} pattern={num?'[0-9]{1,12}([.][0-9]{1,6})?':undefined} onChange={e=>update(e.target.value)}/></Field>}
 function field(k:Exclude<keyof Draft,'items'>,label:string,id:string=k,num=false){return input(id,label,d[k],v=>change({[k]:v,...(k==='tax'?{taxAmount:''}:k==='taxAmount'?{tax:''}:{})}),num)}
 const names=<div className="pair">{field('seller',u.seller)}{field('buyer',u.buyer)}</div>;
 function cell(n:number,k:keyof Item,label:string,id=k as string){return input(id,label,d.items[n][k],v=>change({items:d.items.map((x,j)=>n===j?{...x,[k]:v,...(k==='price'||k==='quantity'?{amount:''}:k==='amount'?{quantity:'',price:''}:{})}:x)}),k!=='description')}
 function header(load:boolean){try{const {seller,sellerAddress,sellerEmail}=d;if(load){const v=localStorage.getItem('invoice-business');if(v)change(JSON.parse(v));else tell(u.missing)}else{localStorage.setItem('invoice-business',JSON.stringify({seller,sellerAddress,sellerEmail}));tell(u.saved)}}catch{tell(u.storageError)}}
 const items=d.items.map((x,n)=>{
 if(project&&n<2)return null;
 if(proposal&&!n)return <div className="pair" key={n}>{cell(n,'amount',u.charge,'charge')}{field('notes',u.terms,'terms')}</div>;
 const suffix=n?String(n+1):'';
 return <div key={n} className="entry">{cell(n,'description',u.item,'item'+suffix)}{x.amount&&!x.quantity&&!x.price?cell(n,'amount',u.amount,'amount'+suffix):<div className="pair">{cell(n,'quantity',u.qty,'qty'+suffix)}{cell(n,'price',u.rate,'rate'+suffix)}</div>}{n>0&&<button className="quiet" onClick={()=>change({items:d.items.filter((_,j)=>j!==n)})}>{u.remove}</button>}</div>});
 const editor=<div id="invoiceEditor" className="stack">
 {ai&&<div><button className="quiet" onClick={()=>edit(false)}>{u.back}</button><small>{u.check} {d.uncertain.join(', ')}</small></div>}
 {project?<div className="trio">{cell(0,'quantity',u.hours,'hours')}{cell(0,'price',u.hourly,'rate')}{cell(1,'amount',u.fee,'fee')}</div>:names}
 {items}<div className="actions"><button className="quiet" onClick={()=>change({items:[...d.items,emptyItem()]})}>{u.add}</button></div>
 <details><summary>{u.more}</summary><div className="stack">{project&&<>{names}<div className="pair">{cell(0,'description',u.projectName,'work')}{cell(1,'description',u.fixedName,'fixed')}</div></>}{proposal&&cell(0,'description',u.item,'item')}
 <div className="pair">{field('number',u.number)}{field('currency',u.currency)}{field('issued',u.issue)}{field('due',u.due)}{field('sellerAddress',u.fromAddress)}{field('buyerAddress',u.toAddress)}{field('sellerEmail',u.sellerEmail)}{field('buyerEmail',u.buyerEmail)}</div>
 <div className="actions"><button className="quiet" onClick={()=>header(false)}>{u.saveHeader}</button><button className="quiet" onClick={()=>header(true)}>{u.useHeader}</button></div>{notice&&<small role="status">{notice}</small>}
 <div className="pair">{field('tax',u.tax,'tax',true)}{field('taxAmount',u.taxAmount,'taxAmount',true)}{field('discount',u.discount,'discount',true)}{field('deposit',u.deposit,'deposit',true)}</div>
 {!proposal&&field('notes',u.notes)}<label><input type="checkbox" checked={d.proforma} onChange={e=>change({proforma:e.target.checked})}/> {u.proforma}</label><button className="quiet" onClick={reset}>{u.clear}</button></div></details></div>;
 const output=<div data-tool-output data-state={ai||has?'success':'idle'} className="stack">{(has||ai)&&<Paper p={p}/>}
 {has&&<label className="review"><input type="checkbox" data-reviewed checked={reviewed} onChange={e=>{review(e.target.checked);say('')}}/>{u.checked}</label>}
 <PrimaryAction data-tool-primary aria-disabled={!ready||saving} aria-busy={saving} onClick={exportFile}>{saving?u.creating:ready?u.export:has&&!invalid?u.review:u.addDetails}</PrimaryAction>{status&&<small role="status">{status}</small>}{!prior&&<Affiliate where={status===u.created?'pdf':'sidebar'} u={u}/>}</div>;
 const notes=<div className="stack notes"><Field htmlFor="invoice-source" label={u.source}><textarea id="invoice-source" name="source" data-tool-input="source" placeholder={u.hint} value={source} readOnly={busy} onChange={e=>{write(e.target.value);fail('')}}/></Field><small>{u.privacy}</small>
 {busy&&<progress role="progressbar" aria-label={u.working} max="3" value="2"/>}
 <div className="start"><PrimaryAction aria-busy={busy} aria-disabled={busy||!source.trim()} data-tool-primary onClick={parse}>{busy?u.working:!source.trim()?u.addNotes:error?u.retry:u.generate}</PrimaryAction>
 {busy?<button className="quiet" onClick={()=>request.current?.abort('cancel')}>{u.cancel}</button>:<><button className="quiet" data-shipsite-example data-shipsite-sample onClick={sample}>{prior?u.restore:u.trySample}</button><button className="quiet" onClick={()=>edit(true)}>{d.items.some(i=>i.description)?u.edit:u.manual}</button></>}</div>{error&&<p role="alert">{error}</p>}</div>;
 return <><div data-capability={mode} data-operation={mode} data-state={busy?'working':error&&!editing?'error':editing&&has?'success':'idle'}><ToolFrame id="tool" label={editing?u.preview:u.source} className={editing?'invoiceFrame':'noteFrame'} input={editing?editor:notes} result={editing?output:undefined} state={busy?'working':error&&!editing?'error':editing&&has?'success':'idle'} /></div>
 {(!ai||editing)&&<div className="sampleLine" data-shipsite-sample><b>{u.sample}</b><span>{project?'4 × 65 + 35':proposal?'630, Net 15':u.hint}</span><strong>{makePrint(example(mode,u),u).totals.at(-1)?.[1]}</strong><button className="quiet" data-shipsite-example onClick={sample}>{prior?u.restore:u.trySample}</button></div>}</>
}
