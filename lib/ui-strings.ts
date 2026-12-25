// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend: the starter ships it empty.

/** Every string the site's code uses, in the primary language. */
const primary = {
  affiliateDisclosure:'This is an affiliate link. We may earn a commission if you buy through it.',
  operatorEmail:'hello@aiinvoicegenerator.org',
  skip:'Skip to content', menu:'Menu', address:'hello@aiinvoicegenerator.org', credit:'Made with ShipSite.ai',
  source:'Paste work notes, email, or chat', addNotes:'Add notes to build a draft', generate:'Build draft from source', working:'Extracting invoice details', cancel:'Cancel',
  privacy:'Building a draft sends your text to this site and its AI provider.',
  hint:'From Pine Studio to Oak Cafe. Website copy edits, 2 hours at USD 50/hour.',
  manual:'Manual invoice', retry:'Retry', invalidNotes:'Add a description of the work before submitting.',
  unavailable:'Parsing unavailable. Your notes are still here. Retry or enter details manually.',
  limit:'You’ve reached the daily limit of 3 AI submissions. You can still enter items and export for free.',
  rateLimit:'Please wait a minute before submitting again.',
  email:'Email', message:'Message', send:'Send message', sent:'Your message was saved. Thank you.',
  batch:'$5 for 20 batch AI parses', join:'Join the waitlist', joined:'You’re on the waitlist.', noCharge:'Interest only. No payment or subscription.',
  sending:'Sending…', sendError:'Could not save your request. Check your details and try again.',
  seller:'From', buyer:'Bill to', item:'Description', qty:'Quantity', rate:'Unit price', hours:'Hours', hourly:'Hourly rate', fee:'Fixed fee', charge:'Proposed charge', terms:'Terms',
  duplicateNumber:'This number has appeared on this device. Check your records before using it.', historyError:'Local history unavailable. Check your records for duplicates.',useNumber:'Use in an invoice',prefix:'Prefix', previous:'Previous number', start:'Starting value', padding:'Digits', next:'Generate invoice number', copy:'Copy invoice number', copied:'Copied', copyError:'Select the number and copy it manually.',
  invalidNumber:'Use a whole number or a prefix followed by digits.', invalidPadding:'Enter a digit count from 1 to 20.', addNumber:'Add a previous number or starting value',
  invoice:'Invoice', proforma:'Proforma Invoice', number:'Invoice number', issue:'Issue date', due:'Due date', currency:'Currency', notes:'Notes',
  more:'More options', add:'Add line item', remove:'Remove item', clear:'Clear draft', restore:'Restore my work', sample:'Sample', trySample:'Try an example',
  subtotal:'Subtotal', discount:'Discount', tax:'Tax (%)', taxAmount:'Tax amount', deposit:'Deposit', total:'Total', amount:'Amount', balance:'Balance due',
  checked:'I’ve checked the details and totals', review:'Review the invoice first', export:'Export watermark-free PDF', creating:'Preparing PDF…', created:'PDF ready. Check your downloads.',
  loadError:'PDF tools could not load. Check your connection and try again.', exportError:'Could not create the PDF. Your edits are still here. Try again.',
  missing:'Complete the missing fields before exporting.', incorrect:'Enter a positive quantity and a non-negative price. Use at most two decimals for money.',
  edit:'Edit draft', addDetails:'Add invoice details', preview:'Invoice preview', saveHeader:'Save business details', useHeader:'Use saved business details', saved:'Saved on this device.', storageError:'Browser storage is unavailable. Keep this tab open while editing.',
  fromAddress:'Business address', toAddress:'Billing address', sellerEmail:'Business email', buyerEmail:'Client email',
  projectName:'Hourly work', fixedName:'Fixed project fee', proposalName:'Proposed work',
  back:'Back to notes', check:'Check any missing details against your notes.',faq:'Frequently asked questions', before:'Previous', after:'Next', startHint:'Use a starting value instead if this is your first invoice.',

  // toolStart: "Start",
  // toolErrorTooLarge: "This file is over {limit}. Trim it or pick a smaller one.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
