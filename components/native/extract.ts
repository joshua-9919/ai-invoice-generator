import type {Item} from './amounts';
function text(value:unknown):string{
 if(value==null)return '';
 if(typeof value!=='string'||/[<>]/.test(value))throw Error();
 return value.trim();
}
function numeric(value:unknown):string{
 if(value==null)return '';
 if(typeof value!=='number'||!Number.isFinite(value))throw Error();
 return String(value);
}
export function extracted(data:Record<string,unknown>){
 if(!Array.isArray(data.line_items)||!data.seller||!data.buyer)throw Error();
 const seller=data.seller as Record<string,unknown>, buyer=data.buyer as Record<string,unknown>;
 const items:Item[]=data.line_items.map(row=>({description:text(row.description),quantity:numeric(row.quantity),price:numeric(row.unit_price),amount:numeric(row.amount)}));
 return {seller:text(seller.name),buyer:text(buyer.name),sellerAddress:text(seller.address),buyerAddress:text(buyer.address),sellerEmail:text(seller.email),buyerEmail:text(buyer.email),number:text(data.invoice_number),issued:text(data.issue_date),due:text(data.due_date),currency:text(data.currency),taxAmount:numeric(data.tax_amount),taxLabel:text(data.tax_label),notes:text(data.notes),items,proforma:data.document_type==='proforma',uncertain:Array.isArray(data.uncertain_fields)?data.uncertain_fields.map(text):[],sourceTotal:numeric(data.total),sourceSubtotal:numeric(data.subtotal)};
}
