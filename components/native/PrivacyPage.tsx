import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import type {NativeRouteProps} from './registry';
import {Section,inline} from '@/components/Layout';
import {uiStringsFor} from '@/lib/ui-strings';
export default function PrivacyPage({content,config,route}:NativeRouteProps){
 const u=uiStringsFor('en');
 return <><SiteHeader config={config} route={route}/><main id="main" className="info privacy">
 <Section level={1} title={content.h1} lead={content.heroText} band/>
 {content.sections.map((s,i)=><Section key={s.id} id={s.id} title={s.title} band={s.id==="cookies"}><p>{inline(s.body)}</p></Section>)}
 </main><SiteFooter config={config}/></>
}
