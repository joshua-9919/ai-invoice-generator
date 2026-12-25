import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import type {NativeRouteProps} from './registry';
import {Section,inline} from '@/components/Layout';
import {uiStringsFor} from '@/lib/ui-strings';
import {Message} from './Message';
export default function ContactPage({content,config,route}:NativeRouteProps){
 const u=uiStringsFor('en');
 return <><SiteHeader config={config} route={route}/><main id="main" className="info contact">
 <Section level={1} title={content.h1} lead={content.heroText} band aside={<Message contact u={u}/>}><a className="reply" href={'mailto:'+u.operatorEmail}>{u.operatorEmail}</a></Section>
 {content.sections.map((s,i)=><Section key={s.id} id={s.id} title={s.title} band={false}><p>{inline(s.body)}</p></Section>)}
 </main><SiteFooter config={config}/></>
}
