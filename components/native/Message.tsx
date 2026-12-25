'use client';
import {useState} from 'react';
import {Field,PrimaryAction} from '@/components/Layout';
import {track} from '@/lib/shipsite-events';
import type {Labels} from './pdf';
export function Message({u,contact=false}:{u:Labels;contact?:boolean}){
 const [open,toggle]=useState(contact),[busy,pending]=useState(false),[status,say]=useState('');
 return <div className="messageBox">{!contact&&<><strong>{u.batch}</strong><p>{u.noCharge}</p>{!open&&<button className="quiet" onClick={()=>{track('paywall_click');toggle(true)}}>{u.join}</button>}</>}
 {open&&<form data-shipsite-contact={contact?'':undefined} onSubmit={async e=>{
 e.preventDefault();if(busy)return;const form=e.currentTarget,data=Object.fromEntries(new FormData(form));pending(true);say(u.sending);
 try{const res=await fetch(contact?'/api/_site/contact':'/api/waitlist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(contact?data:{...data,tier:'batch'})});if(!res.ok)throw Error();say(contact?u.sent:u.joined);form.reset();if(!contact)track('waitlist_submit')}catch{say(u.sendError)}finally{pending(false)}
 }}><Field label={u.email} htmlFor="email"><input id="email" type="email" name="email" autoComplete="email" maxLength={254} required/></Field>
 {contact&&<Field label={u.message} htmlFor="message"><textarea id="message" rows={6} name="message" maxLength={4000} required/></Field>}
 <PrimaryAction type="submit" disabled={busy}>{busy?u.sending:contact?u.send:u.join}</PrimaryAction><p data-shipsite-status role="status" aria-live="polite">{status}</p></form>}</div>
}
