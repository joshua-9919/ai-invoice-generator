import { Message } from './Message';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import type { NativeRouteProps } from './registry';
import { HeroTool, Section, Closing, Points, Faq, inline } from '@/components/Layout';
import { uiStringsFor } from '@/lib/ui-strings';
import { Invoice } from './Invoice';
export default function HomePage({content,config,route}:NativeRouteProps){
 const u=uiStringsFor('en');
 const sections=content.sections.map((s,i)=>s.id==='finish'?<div key={s.id}>
 <Section title={u.faq}><Faq items={content.faq||[]}/></Section>
 <Closing id={s.id} title={s.title} action={<a href="#tool" className="returnTool">{content.ctas[0].label}</a>}/></div>:
 <Section key={s.id} id={s.id} title={s.title} lead={inline(s.body)} band={i%2===1} aside={s.id==='limits'?<Message u={u}/>:undefined}>
 {s.steps&&<Points ordered items={s.steps}/>}{s.items&&<Points items={s.items}/>}
 </Section>);
 return <><SiteHeader config={config} route={route}/><main id="main" className="draft"><HeroTool title={content.h1} intro={content.heroText}><Invoice mode="draft" u={u}/></HeroTool>
 {sections}
 </main><SiteFooter config={config}/></>
}
