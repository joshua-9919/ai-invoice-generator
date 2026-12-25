'use client';
import {usePathname} from 'next/navigation';
import type { SiteConfig, Route } from '@/lib/site-config';
import { uiStringsFor } from '@/lib/ui-strings';
import { Header, Footer } from '@/components/Layout';
const u=uiStringsFor('en');
type Props={config:SiteConfig; route?:Route; currentPath?: string};
function Brand({config}:{config:SiteConfig}){
 return <a href="/" className="brand">{config.brandLogo&&<img width="36" height="36" src={config.brandLogo} alt=""/>}{config.brandName}</a>
}
export function SiteHeader({config,currentPath}:Props){
 const pathname=usePathname();
 const active=(currentPath??pathname??'/').replace(/\/$/,'');
 const links=config.nav.map(link=><a key={link.href} href={link.href} aria-current={link.href.replace(/\/$/,'')===active?'page':undefined}>{link.label}</a>);
 return <><a className="jump" href="#main">{u.skip}</a><Header brand={<Brand config={config}/>} links={links} menuLabel={u.menu}/></>
}
export function SiteFooter({config}:{config:SiteConfig}){
 return <Footer smallprint={<><p>{config.footerNote}</p><a href="https://shipsite.ai">{u.credit}</a></>}><div><Brand config={config}/><a href={'mailto:'+u.address}>{u.address}</a></div>{(config.footerGroups??[]).map(group=><div key={group.title}><strong>{group.title}</strong>{group.links.map(link=><a key={link.href} href={link.href}>{link.label}</a>)}</div>)}</Footer>
}
