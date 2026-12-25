'use client';
import {useState} from 'react';
import {ToolFrame,Field,PrimaryAction} from '@/components/Layout';
import {track} from '@/lib/shipsite-events';
import type {Labels} from './pdf';
const blank={prefix:'',previous:'',start:'',padding:'4'};
const sample={...blank,prefix:'INV-',previous:'INV-0042'};
function next(v:typeof blank){
 const m=v.previous.trim().match(/^(.*?)(\d+)$/);
 if(!/^(?:[1-9]|1\d|20)$/.test(v.padding))return '';
 const n=m?String(BigInt(m[2])+BigInt(1)):/^\d+$/.test(v.start.trim())?String(BigInt(v.start.trim())):'';
 return n?(v.prefix||m?.[1]||'')+n.padStart(+v.padding,'0'):'';
}
export function Sequence({u}:{u:Labels}){
 const [v,set]=useState(blank),[prior,keep]=useState<typeof blank>(),[result,show]=useState(''),[error,warn]=useState(''),[copied,status]=useState(''),[collision,flag]=useState(false);
 function edit(data:typeof blank){set(data);show('');warn('');status('')}
 const number=next(v);
 function run(){
 if(!number){const bad=!/^(?:[1-9]|1\d|20)$/.test(v.padding);warn(bad?u.invalidPadding:u.invalidNumber);document.getElementById(bad?'padding':v.start?'start':'previous')?.focus();return}
 if(!prior)track('task_start');
 try{const used=JSON.parse(localStorage.getItem('known-invoices')||'[]');flag(used.includes(number)||['draft','project','manual','proposal'].some(m=>JSON.parse(localStorage.getItem('invoice-v1-'+m)||'{}').number===number));if(!prior&&!used.includes(number))localStorage.setItem('known-invoices',JSON.stringify([...used,number]))}catch{warn(u.historyError)}
 show(number);status('');if(!prior)track('task_complete');
 }
 function field(id:keyof typeof blank){return <Field key={id} label={u[id]} htmlFor={id}><input id={id} data-tool-input={id} inputMode={id==='start'||id==='padding'?'numeric':'text'} maxLength={80} value={v[id]} onChange={e=>edit({...v,...(id==='start'?{previous:''}:id==='previous'?{start:''}:{}),[id]:e.target.value})}/></Field>}
 return <><div data-capability="sequence" data-operation="sequence" data-state={result?'result':error?'error':'idle'}><ToolFrame id="tool" state={result?'success':error?'error':'idle'}>
 <div className="pair">{field('prefix')}{field('padding')}{field('previous')}{field('start')}</div>
 {error&&<p role="alert">{error}</p>}
 <PrimaryAction data-tool-primary aria-disabled={!number} onClick={run}>{number?u.next:u.addNumber}</PrimaryAction>
 {result&&<div className="ticket" data-tool-output role="status"><span>{u.number}</span><strong id="number-result">{result}</strong>{collision&&<p>{u.duplicateNumber}</p>}<div className="ss-repel"><button className="quiet" onClick={async()=>{try{await navigator.clipboard.writeText(result);status(u.copied)}catch{
 const range=document.createRange(),selection=window.getSelection();
 range.selectNodeContents(document.getElementById('number-result')!);
 selection?.removeAllRanges();selection?.addRange(range);
 try{status(document.execCommand('copy')?u.copied:u.copyError)}catch{status(u.copyError)}
 }}}>{u.copy}</button><a href={'/online-invoice-generator-free/#number='+encodeURIComponent(result)}>{u.useNumber}</a></div>{copied}</div>}
 </ToolFrame></div><figure data-shipsite-sample className="example"><figcaption>{u.sample}: {sample.previous} → {next(sample)}</figcaption><button className="quiet" data-shipsite-example onClick={()=>{edit(prior||sample);keep(prior?undefined:v);document.getElementById('previous')?.focus()}}>{prior?u.restore:u.trySample}</button></figure></>
}
