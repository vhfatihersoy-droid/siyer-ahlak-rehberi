import React from 'react';
import { Headphones, BookOpen, Sparkles, Heart, Sunrise, Library, Globe, Flower2 } from 'lucide-react';
import { useLanguage } from '../services/i18n';
import { readerRoute } from '../data/readingCatalog';
import heroImage from '../assets/portal-hero-banner.jpg';
import { KidsGardenScene } from './KidsArtwork';
import { CollectionArtwork } from './CollectionArtwork';

export function EditorialMotif({ variant = 'life', Icon = BookOpen }) {
  return <span className={`editorial-motif motif-${variant}`} aria-hidden="true"><CollectionArtwork variant={variant}/></span>;
}

export function PortalHome({ onNavigate, sunnah, lastVisited, onResume, now, catalog }) {
  const { isEn, t } = useLanguage();
  const resumeTitle = catalog.flatMap(c=>c.items).find(x=>x.id===lastVisited?.item)?.title || lastVisited?.title;
  const total = catalog.reduce((sum,c)=>sum+c.items.length,0);
  const paths = [
    { id:'kronoloji', title:t('Bir hayatın izinde','An extraordinary life'), description:t('Mekke’den Medine’ye; bir ömrün dönüm noktalarını keşfet.','From Mecca to Medina, discover the milestones of a remarkable life.'), label:t('SİYER YOLCULUĞU','THE SEERAH JOURNEY'), variant:'history', Icon:BookOpen },
    { id:'ahlak', title:t('İyiliği hayata taşı','Live with kindness'), description:t('Ailede, dostlukta ve gündelik hayatta güzel ahlakın izleri.','Good character in family, friendship and everyday life.'), label:t('GÜZEL AHLAK','EVERYDAY ETHICS'), variant:'life', Icon:Heart },
    { id:'dualar', title:t('Kalbe eşlik eden dualar','Prayers for the heart'), description:t('Şükürle başlamak, huzur bulmak ve yeniden yönelmek için.','For moments of gratitude, reassurance and reflection.'), label:t('DUA VE TEFEKKÜR','PRAYER & REFLECTION'), variant:'faith', Icon:Sunrise },
  ];
  return <div className="editorial-home">
    <div className="edition-line"><span><Flower2 size={15}/>{t('BİLGİDEN HAYATA, GÜZEL BİR YOLCULUK','A JOURNEY FROM KNOWLEDGE TO EVERYDAY LIFE')}</span><time dateTime={now.toISOString()}>{now.toLocaleDateString(isEn?'en-GB':'tr-TR',{day:'numeric',month:'long',year:'numeric'})}</time></div>
    <section className="editorial-hero">
      <div className="editorial-hero-copy"><span className="eyebrow"><span/>{t('SİYER VE AHLAK REHBERİ','SEERAH & ETHICS GUIDE')}</span><h1>{t('Bir hayatı tanı.','Discover a life.')}<em>{t('Hayatına anlam kat.','Find meaning in yours.')}</em></h1><p>{t('Hz. Peygamber’in hayatından bugüne uzanan bir rehber. Oku, dinle; öğrendiklerini hayatınla buluştur.','A guide from the life of the Prophet to the world we live in. Read, listen and bring what you learn into your day.')}</p><button className="editorial-primary" onClick={()=>onNavigate({tab:'kutuphane'})}><BookOpen size={18}/>{t('Keşfetmeye başla','Begin exploring')}</button><div className="hero-signature"><span/>{t('Oku. Düşün. Hayata taşı.','Read. Reflect. Live.')}</div></div>
      <div className="editorial-hero-art"><img src={heroImage} alt="" fetchpriority="high"/><div className="hero-art-label"><Flower2 size={20}/><span>{t('GÜZEL BİR HAYATIN İZİNDE','IN PURSUIT OF A MEANINGFUL LIFE')}</span></div></div>
    </section>
    <div className="editorial-index" aria-label={t('Kütüphane hakkında','About the library')}><span><Library size={18}/><strong>{catalog.length}</strong>{t('tematik koleksiyon','themed collections')}</span><span><BookOpen size={18}/><strong>{total}</strong>{t('okuma metni','readings')}</span><span><Headphones size={18}/>{t('Sesli anlatım','Audio narration')}</span><span><Globe size={18}/>{t('Türkçe & English','English & Türkçe')}</span></div>
    {lastVisited&&<button className="resume-line editorial-resume" onClick={onResume}><span className="resume-symbol"><BookOpen size={21}/></span><span><small>{t('YOLCULUĞUNA DEVAM ET','CONTINUE YOUR JOURNEY')}</small><strong>{resumeTitle}</strong></span><span className="text-link">{t('Kaldığın yerden','Pick up where you left off')}</span></button>}
    <section className="editorial-daily-grid" aria-label={t('Bugünün seçkisi','Today’s selection')}>
      <article className="editorial-daily"><div className="editorial-card-label"><span><Sunrise size={18}/>{t('GÜNÜN OKUMASI','TODAY’S READING')}</span><span>{t('Günlük sünnetler','Everyday Sunnah')}</span></div><h2>{sunnah.title}</h2><blockquote>“{sunnah.translation}”</blockquote><div className="editorial-card-foot"><button className="text-link" onClick={()=>onNavigate(readerRoute('sunnet',sunnah.id))}>{t('Okumayı aç','Open this reading')}</button><span><Headphones size={16}/>{t('Sesli dinleyebilirsin','Available to listen')}</span></div></article>
      <button className="editorial-reflection" onClick={()=>onNavigate(readerRoute('duygular'))}><span className="reflection-flower" aria-hidden="true"><Flower2 size={65} strokeWidth={.8}/></span><span className="eyebrow">{t('KENDİNE BİR AN AYIR','A MOMENT FOR YOURSELF')}</span><h2>{t('Bugün kalbin nasıl?','How is your heart today?')}</h2><p>{t('Bazen bir öğüt, bir bakış açısı, içimizi ferahlatan bir başlangıç olur.','Sometimes a little wisdom opens the door to a calmer, kinder day.')}</p><span className="reflection-link">{t('Duygularıma rehber','Guidance for my feelings')}</span></button>
    </section>
    <section className="editorial-paths"><div className="editorial-section-heading"><div><span className="eyebrow">{t('KEŞİF KOLEKSİYONLARI','CURATED COLLECTIONS')}</span><h2>{t('Her merak, yeni bir kapı.','Every question opens a door.')}</h2></div><button className="text-link" onClick={()=>onNavigate({tab:'kutuphane'})}>{t('Tüm koleksiyonlar','All collections')}</button></div><div className="editorial-path-grid">{paths.map(({id,title,description,label,variant,Icon})=><button className={`editorial-path path-${variant}`} key={id} onClick={()=>onNavigate(readerRoute(id))}><EditorialMotif variant={variant} Icon={Icon}/><span className="path-copy"><small>{label}</small><h3>{title}</h3><p>{description}</p><span className="path-meta"><BookOpen size={15}/>{catalog.find(c=>c.id===id)?.items.length} {t('okuma','readings')}</span></span></button>)}</div></section>
    <section className="editorial-audio"><div className="audio-emblem" aria-hidden="true"><Headphones size={31} strokeWidth={1.3}/></div><div><span className="eyebrow">{t('DİNLEMEYE BİR MOLA','A MOMENT TO LISTEN')}</span><h2>{t('Bir güzel söz de kulağına değsin.','Let a little wisdom reach you.')}</h2><p>{t('Türkçe ve İngilizce sesli anlatımlarla, okumalar gününe eşlik etsin.','Let readings accompany your day with natural narration in Turkish and English.')}</p></div><button className="editorial-outline" onClick={()=>onNavigate(readerRoute('sunnet'))}>{t('Sesli okumaları keşfet','Explore audio readings')}</button></section>
    <section className="editorial-kids"><div><span className="eyebrow"><Sparkles size={16}/>{t('ÇOCUK DÜNYASI','KIDS’ WORLD')}</span><h2>{t('Küçük kalplerde','Little hearts,')}<em>{t('büyük iyilikler.','wonderful kindness.')}</em></h2><p>{t('Birlikte dinlenen kıssalar, merakla öğrenilen bilgiler ve iyilikle büyüten oyunlar.','Stories to listen to together, discoveries to spark curiosity and games that nurture kindness.')}</p><div className="kids-preview-tags"><span>{t('Kıssalar','Stories')}</span><span>{t('Öğren','Learn')}</span><span>{t('Oyna','Play')}</span></div><button className="button-solid" onClick={()=>onNavigate({mode:'kids'})}>{t('Çocuk dünyasına gir','Enter Kids’ World')}</button></div><div className="home-kids-art"><KidsGardenScene/></div></section>
  </div>;
}
