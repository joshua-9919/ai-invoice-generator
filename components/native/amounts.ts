import Decimal from 'decimal.js';
export type Item={ description:string; quantity:string; price:string; amount:string };
export type Draft={seller:string;buyer:string;number:string;issued:string;due:string;currency:string;items:Item[];tax:string;taxAmount:string;taxLabel:string;notes:string;sellerEmail:string;buyerEmail:string;sellerAddress:string;buyerAddress:string;discount:string;deposit:string};
export const emptyItem=():Item=>({description:'',quantity:'',price:'',amount:''});
export const emptyDraft=():Draft=>({seller:'',buyer:'',number:'',issued:'',due:'',currency:'',items:[emptyItem()],tax:'',taxAmount:'',taxLabel:'',notes:'',sellerEmail:'',buyerEmail:'',sellerAddress:'',buyerAddress:'',discount:'',deposit:''});
export const decimal=(v:string)=>/^\d{1,12}(?:\.\d{1,6})?$/.test(v.trim())?new Decimal(v.trim()):null;
const zero=new Decimal(0);
export function totals(d:Draft){
 let places=2;
 const code=d.currency.trim().toUpperCase();
 if(/^[A-Z]{3}$/.test(code)) places=new Intl.NumberFormat('en',{style:'currency',currency:code}).resolvedOptions().maximumFractionDigits??2;
 const round=(v:Decimal)=>v.toDecimalPlaces(places,Decimal.ROUND_HALF_UP);
 const rows=d.items.map(row=>{
   const q=decimal(row.quantity),r=decimal(row.price),a=decimal(row.amount);
   return q&&r?round(q.times(r)):a?round(a):null;
 });
 const subtotal=rows.reduce<Decimal>((acc,v)=>acc.plus(v??zero),zero);
 const discount=round(decimal(d.discount)??zero);
 const net=subtotal.minus(discount);
 const tax=round(d.tax.trim()?net.times(decimal(d.tax)??zero).div(100):decimal(d.taxAmount)??zero);
 const deposit=round(decimal(d.deposit)??zero);
 const total=net.plus(tax), balance=total.minus(deposit);
 const format=(v:Decimal|null)=>v?`${code?code+' ':''}${v.toFixed(places).replace(/\B(?=(\d{3})+(?!\d))(?=\d*(?:\.|$))/g,',')}`:'';
 return {rows,subtotal,discount,net,tax,deposit,total,balance,format};
}
