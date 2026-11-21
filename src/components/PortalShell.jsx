import React, { useEffect, useRef, useState } from 'react';
import { Home, Compass, Bookmark, Search, Sun, Moon, BookOpen, Globe, Flower2, PanelLeftClose } from 'lucide-react';
import { PortalLogo } from './PortalLogo';
import { useLanguage } from '../services/i18n';

export function PortalShell({ children, route, onNavigate, onSearch, readingTheme, onTheme, fontScale, onFontScale, focusMode, onFocusMode }) {
  const { isEn, t, setLang } = useLanguage();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef = useRef(null);
  const kids = route.mode === 'kids';
  const current = kids ? 'kids' : route.tab === 'ana-sayfa' && route.mode === 'adult' ? 'home' : ['kitapligim','muhasebe'].includes(route.tab) ? 'saved' : 'explore';
  const go = target => { setSettingsOpen(false); onNavigate(target); };
  const links = [
    { id:'home', title:t('Ana Sayfa','Home'), icon:Home, target:{tab:'ana-sayfa'} },
    { id:'explore', title:t('Keşfet','Explore'), icon:Compass, target:{tab:'kutuphane'} },
    { id:'kids', title:t('Çocuk','Kids'), icon:Sun, target:{mode:'kids'} },
    { id:'saved', title:t('Kitaplığım','My library'), icon:Bookmark, target:{tab:'kitapligim'} },
  ];
  useEffect(()=>{
    if(!settingsOpen)return;
    const close=e=>{if(!settingsRef.current?.contains(e.target))setSettingsOpen(false);};
    const key=e=>{if(e.key==='Escape')setSettingsOpen(false);};
    const back=e=>{e.preventDefault();setSettingsOpen(false);};
    document.addEventListener('pointerdown',close);document.addEventListener('keydown',key);window.addEventListener('siyer-navigation-back',back);
    return()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',key);window.removeEventListener('siyer-navigation-back',back);};
  },[settingsOpen]);
  const nav = className => <nav className={className} aria-label={t('Ana gezinme','Main navigation')}>{links.map(({id,title,icon:Icon,target})=><button key={id} aria-current={current===id?'page':undefined} onClick={()=>go(target)}><Icon size={19}/><span>{title}</span></button>)}</nav>;
  return <div className={`calm-layout ${kids?'is-kids':''} ${focusMode?'is-focused':''}`}>
    <a className="skip-link" href="#portal-main" onClick={e=>{e.preventDefault();document.getElementById('portal-main')?.focus();}}>{t('İçeriğe geç','Skip to content')}</a>
    <header className="calm-header">
      <button className="calm-brand" onClick={()=>{if(kids)window.dispatchEvent(new Event('siyer-kids-home'));go(kids?{mode:'kids'}:{tab:'ana-sayfa'});}}><PortalLogo className="calm-logo"/><span>{kids?t('Çocuk Dünyası','Kids’ World'):t('Siyer & Ahlak','Seerah & Ethics')}<small>{kids?t('İYİLİKLE BÜYÜ','GROW WITH KINDNESS'):t('OKU · DÜŞÜN · HAYATA TAŞI','READ · REFLECT · LIVE')}</small></span></button>
      {!kids&&nav('calm-desktop-nav')}
      <div className="calm-tools">
        {kids ? <button className="text-link leave-kids" onClick={()=>go({tab:'ana-sayfa'})}>{t('Ana siteye dön','Back to main site')}</button> : <button className="icon-button" aria-label={t('Sitede ara','Search the site')} onClick={onSearch}><Search size={20}/></button>}
        <button className="language-button" aria-label={isEn?'Türkçeye geç':'Switch to English'} onClick={()=>setLang(isEn?'tr':'en')}><Globe size={16}/>{isEn?'EN':'TR'}</button>
        <div className="reader-settings" ref={settingsRef}><button className="icon-button" aria-expanded={settingsOpen} aria-label={t('Okuma ve görünüm ayarları','Reading and appearance settings')} onClick={()=>setSettingsOpen(!settingsOpen)}>Aa</button>
          {settingsOpen&&<div className="reader-settings-panel"><h2>{t('Okuma ayarları','Reading settings')}</h2><p>{t('Görünüm','Appearance')}</p><div className="settings-options">{[['light',Sun,t('Aydınlık','Light')],['sepia',BookOpen,t('Kâğıt','Paper')],['dark',Moon,t('Gece','Night')]].map(([id,Icon,label])=><button key={id} aria-pressed={readingTheme===id} onClick={()=>onTheme(id)}><Icon size={17}/>{label}</button>)}</div><p>{t('Yazı boyutu','Text size')}</p><div className="settings-options">{[['normal','A'],['large','A+'],['xlarge','A++']].map(([id,label])=><button key={id} aria-label={`${t('Yazı boyutu','Text size')} ${label}`} aria-pressed={fontScale===id} onClick={()=>onFontScale(id)}>{label}</button>)}</div><button className="focus-toggle" aria-pressed={focusMode} onClick={()=>onFocusMode(!focusMode)}><PanelLeftClose size={17}/>{t('Odaklanarak oku','Focus reading')}<strong>{focusMode?t('Açık','On'):t('Kapalı','Off')}</strong></button></div>}
        </div>
      </div>
    </header>
    <main id="portal-main" tabIndex={-1} className={`calm-main font-scale-${fontScale}`}>{children}</main>
    <footer className="calm-footer"><div className="footer-identity"><Flower2 size={30} strokeWidth={1}/><div><strong>{t('Siyer & Ahlak','Seerah & Ethics')}</strong><p>{t('Bilgiyle derinleşen, iyilikle güzelleşen bir yolculuk.','A journey enriched by knowledge and shaped by kindness.')}</p></div></div><span>{t('Oku. Düşün. Hayata taşı.','Read. Reflect. Live.')}</span></footer>
    {!kids&&nav('calm-mobile-nav')}
  </div>;
}
