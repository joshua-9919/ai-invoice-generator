import type {uiStringsFor} from '@/lib/ui-strings';
export type Labels=ReturnType<typeof uiStringsFor>;
export type Printable={title:string;number:string;meta:string[];parties:string[];lines:{name:string;basis:string;amount:string}[];totals:[string,string][];notes:string[]};
export async function download(invoice:Printable,u:Labels){
 const {jsPDF}=await import('jspdf').catch(()=>{throw new Error(u.loadError)});
 const doc=new jsPDF({unit:'pt',format:'a4',compress:true});
 const title=invoice.title===u.proforma?invoice.title.toUpperCase():invoice.title;
 doc.setProperties({title});
 let y=0;
 const ink='#301522',accent='#971043';
 function page(){
  doc.setFillColor('#ffacc3');doc.rect(0,0,596,98,'F');
  doc.setTextColor(ink);doc.setFont('helvetica','bold');doc.setFontSize(25);doc.text(title,40,60);y=132;
 }
 page();
 function ensure(height:number){if(y+height>798){doc.addPage();page()}}
 function line(value:string,options:{bold?:boolean;size?:number;right?:string;accent?:boolean}={}){
  if(!value&&!options.right)return;
  const size=options.size??12;
  const set=()=>{doc.setFont('helvetica',options.bold?'bold':'normal');doc.setFontSize(size);doc.setTextColor(options.accent?accent:ink)};
  set();
  const width=options.right?300:510;
  const left=doc.splitTextToSize(value,width) as string[];
  const right=options.right?doc.splitTextToSize(options.right,205) as string[]:[];
  for(let i=0;i<Math.max(left.length,right.length);i++){
   ensure(size+6);set();
   if(left[i])doc.text(left[i],40,y);
   if(right[i])doc.text(right[i],555,y,{align:'right'});
   y+=size+6;
  }
 }
 if(invoice.number)line(invoice.number,{size:16,bold:true});
 invoice.meta.forEach(v=>line(v));y+=14;
 invoice.parties.forEach(v=>{line(v,{bold:true});y+=10});y+=14;
 line(u.item,{bold:true,right:u.amount,accent:true});y+=8;
 for(const item of invoice.lines){ensure(50);line(item.name,{right:item.amount,bold:true});line(item.basis);y+=11}
 y+=10;ensure(invoice.totals.length*23);
 invoice.totals.forEach(([key,v],i)=>{const last=i===invoice.totals.length-1;line(key,{right:v,bold:last,size:last?17:12,accent:last})});
 y+=18;invoice.notes.forEach(v=>line(v));
 const count=doc.getNumberOfPages();for(let i=1;i<=count;i++){doc.setPage(i);doc.setFontSize(10);doc.text(`${i} / ${count}`,555,818,{align:'right'})}
 await doc.save((invoice.number||invoice.title).replace(/[^a-z0-9_-]+/gi,'-')+'.pdf',{returnPromise:true});
}
