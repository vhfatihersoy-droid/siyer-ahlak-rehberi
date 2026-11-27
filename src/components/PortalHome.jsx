import React from 'react';
import { BookOpen, Headphones, Heart, Sunrise, Flower2, Clock, Search, Bookmark, MoonStar, Sparkles, Leaf, Library, Globe } from 'lucide-react';
import { useLanguage } from '../services/i18n';
import { readerRoute } from '../data/readingCatalog';
import { dailySelection, localDayKey, readingMinutes } from '../data/dailyJourney';
import heroImage from '../assets/home-hero-v2.jpg';
import { KidsGardenScene } from './KidsArtwork';
import { CollectionArtwork } from './CollectionArtwork';
import { ReadingPlans, DailyPractice } from './JourneyPanels';
import { AudioControl } from './SharedUI';
import historyImage from '../assets/home-history.jpg';
import kindnessImage from '../assets/home-kindness.jpg';
import reflectionImage from '../assets/home-reflection.jpg';
import '../home-modern.css';

export function EditorialMotif({ variant = 'life' }) {
  return <span className={`editorial-motif motif-${variant}`} aria-hidden="true"><CollectionArtwork variant={variant}/></span>;
}

const moods = [
  ['sukur', 'Şükür doluyum', 'Grateful', Sunrise],
  ['kaygili', 'Kaygılıyım', 'Worried', Flower2],
  ['huzunlu', 'Hüzünlüyüm', 'Sad', Heart],
  ['yorgun', 'Yorgunum', 'Tired', MoonStar],
  ['ofkeli', 'Öfkeliyim', 'Angry', Leaf],
  ['kararsiz', 'Kararsızım', 'Unsure', Sparkles],
];

export function PortalHome({ onNavigate, lastVisited, onResume, now, catalog, completed, favorites, onFavorite, onSearch, journey }) {
  const { isEn, t } = useLanguage();
  const { reading, practice } = dailySelection(catalog, now);
  const dayKey = localDayKey(now);
  const resumeTitle = catalog.flatMap(c => c.items).find(item => item.id === lastVisited?.item)?.title || lastVisited?.title;
  const greeting = now.getHours() < 12 ? t('Hayırlı sabahlar', 'Good morning') : now.getHours() < 18 ? t('Hayırlı günler', 'Good afternoon') : t('Huzurlu akşamlar', 'A peaceful evening');
  const paths = [
    { id:'kronoloji', title:t('Bir hayatın izinde','An extraordinary life'), description:t('Mekke’den Medine’ye, bir ömrün dönüm noktaları.','From Mecca to Medina, the milestones of a remarkable life.'), variant:'history', image:historyImage, Icon:BookOpen, label:t('SİYER YOLCULUĞU','THE SEERAH JOURNEY') },
    { id:'ahlak', title:t('İyiliği hayata taşı','Live with kindness'), description:t('Ailede, dostlukta ve gündelik hayatta güzel ahlak.','Good character in family, friendship and everyday life.'), variant:'life', image:kindnessImage, Icon:Leaf, label:t('GÜZEL AHLAK','EVERYDAY KINDNESS') },
    { id:'dualar', title:t('Kalbe eşlik eden dualar','Prayers for the heart'), description:t('Şükürle başlamak, düşünmek ve yeniden yönelmek için.','For gratitude, reflection and a fresh beginning.'), variant:'faith', image:reflectionImage, Icon:MoonStar, label:t('DUA VE TEFEKKÜR','PRAYER & REFLECTION') },
  ];
  return <div className="journey-home modern-home">
    <div className="journey-welcome"><div><Sunrise size={20}/><span>{greeting}<small>{t('Bugün kendine güzel bir başlangıç hediye et.','Give yourself a meaningful start today.')}</small></span></div><time dateTime={dayKey}>{now.toLocaleDateString(isEn ? 'en-GB' : 'tr-TR', { day:'numeric', month:'long', weekday:'long' })}</time></div>
    <section className="journey-hero modern-hero" aria-labelledby="journey-title">
      <div className="journey-hero-copy"><span className="journey-kicker"><span/>{t('SİYER & AHLAK','SEERAH & ETHICS')}</span><h1 id="journey-title">{t('Her güne','Every day,')}<em>{t('bir iyilik.','a little kindness.')}</em></h1><p>{t('Bir hayatı tanı. Bir sözü düşün. Küçük bir iyilikle öğrendiğini hayata taşı. Bu yolculukta sana eşlik edelim.','Discover a life. Reflect on a thought. Bring what you learn into your day with one small kindness. Let us accompany you.')}</p><div className="journey-hero-actions"><button className="journey-button" onClick={() => reading && onNavigate(readerRoute(reading.collection, reading.id))}><BookOpen size={18}/>{t('Bugünün okumasına başla','Start today’s reading')}</button><span><Clock size={16}/>{readingMinutes(reading)} {t('dakikalık bir mola','minute pause')}</span></div><span className="journey-hero-note"><Headphones size={16}/>{t('Türkçe ve İngilizce sesli anlatımlarla','With Turkish and English audio narration')}</span></div>
      <div className="journey-hero-art"><img src={heroImage} alt="" fetchpriority="high" width="1536" height="1024"/></div>
      <div className="home-hero-footer"><span><Flower2 size={20}/>{t('Oku. Düşün. Hayata taşı.','Read. Reflect. Live.')}</span><div><span><Library size={17}/>{catalog.length} {t('koleksiyon','collections')}</span><span><BookOpen size={17}/>{catalog.reduce((sum,c)=>sum+c.items.length,0)} {t('okuma','readings')}</span><span><Globe size={17}/>{t('Türkçe & English','English & Türkçe')}</span></div></div>
    </section>
    <nav className="journey-shortcuts" aria-label={t('Hızlı erişim','Quick access')}>
      {[[MoonStar,t('Namaz vakitleri','Prayer times'),{tab:'gunun-sunneti',view:'vakitler'}],[BookOpen,t('Dua rehberi','Prayer guide'),readerRoute('dualar')],[Headphones,t('Sesli okumalar','Audio readings'),readerRoute('sunnet')],[Sparkles,t('Çocuk dünyası','Kids’ World'),{mode:'kids'}]].map(([Icon, title, route]) => <button key={title} onClick={() => onNavigate(route)}><span className="home-shortcut-icon"><Icon size={21} strokeWidth={1.6}/></span><span>{title}</span></button>)}
      <button onClick={onSearch} className="journey-search-shortcut"><span className="home-shortcut-icon"><Search size={21}/></span><span>{t('Bir konu ara','Find a topic')}</span></button>
    </nav>
    {lastVisited && <button className="journey-resume" onClick={onResume}><span className="journey-symbol"><Bookmark size={21}/></span><span><small>{t('KALDIĞIN YERDEN','PICK UP WHERE YOU LEFT OFF')}</small><strong>{resumeTitle}</strong></span><span className="journey-resume-action">{t('Devam et','Continue')}</span></button>}
    <section className="journey-collections"><div className="journey-section-heading"><div><span className="journey-kicker">{t('MERAKININ PEŞİNDEN','FOLLOW YOUR CURIOSITY')}</span><h2>{t('Her okuma, yeni bir pencere.','Every reading, a new perspective.')}</h2></div><button className="text-link" onClick={() => onNavigate({tab:'kutuphane'})}>{t('Tüm koleksiyonlar','All collections')}</button></div><div className="journey-collection-grid">{paths.map(path => <button className="journey-collection" key={path.id} onClick={() => onNavigate(readerRoute(path.id))}><span className="home-collection-cover"><img src={path.image} alt="" width="960" height="640" loading="lazy" decoding="async"/><span className="home-collection-icon"><path.Icon size={22}/></span><span className="home-collection-count">{catalog.find(c=>c.id===path.id)?.items.length} {t('okuma','readings')}</span></span><div><span className="home-collection-label">{path.label}</span><h3>{path.title}</h3><p>{path.description}</p><span className="home-collection-link">{t('Koleksiyonu keşfet','Explore collection')}</span></div></button>)}</div></section>
    <div className="journey-section-heading"><div><span className="journey-kicker">{t('BUGÜNE ÖZEL','A LITTLE SOMETHING FOR TODAY')}</span><h2>{t('Oku, düşün, bir iyilik yap.','Read, reflect, do a little good.')}</h2></div><span>{t('Küçük adımlar, anlamlı bir gün.','Small steps for a meaningful day.')}</span></div>
    <div className="journey-today-grid">
      {reading && <article className="journey-daily-reading"><div className="journey-daily-top"><span className="journey-kicker"><BookOpen size={17}/>{t('GÜNÜN OKUMASI','TODAY’S READING')}</span><button className="icon-button" onClick={() => onFavorite(reading.id)} aria-pressed={favorites.includes(reading.id)} aria-label={favorites.includes(reading.id) ? t('Kaydı kaldır','Remove bookmark') : t('Okumayı kaydet','Save this reading')}><Bookmark size={20} fill={favorites.includes(reading.id) ? 'currentColor' : 'none'}/></button></div><div className="home-reading-art" aria-hidden="true"><img src={reflectionImage} alt="" width="960" height="640" loading="lazy" decoding="async"/><span><Flower2 size={26}/>{t('Güne anlam katan bir satır.','A little meaning for your day.')}</span></div><div className="journey-daily-body"><span className="journey-daily-category">{t('Günlük sünnetler','Everyday Sunnah')}<span>·</span>{readingMinutes(reading)} {t('dk okuma','min read')}</span><h2>{reading.title}</h2><blockquote>{reading.quote}</blockquote><p className="journey-daily-source">{reading.source}</p></div><div className="journey-daily-actions"><button className="journey-button" onClick={() => onNavigate(readerRoute(reading.collection, reading.id))}><BookOpen size={17}/>{t('Oku ve düşün','Read and reflect')}</button><AudioControl speakText={reading.speech}/></div><div className="journey-daily-foot"><Flower2 size={19}/><span>{t('Bir güzel söz, günün geri kalanını değiştirebilir.','A little wisdom can change the rest of your day.')}</span></div></article>}
      <DailyPractice key={dayKey} dayKey={dayKey} practice={practice} now={now} journal={journey.journal} onUpdateDay={journey.updateDay} storageAvailable={journey.storageAvailable}/>
    </div>
    <section className="journey-moods" aria-labelledby="mood-title"><div className="home-mood-intro"><span className="home-mood-art" aria-hidden="true"><img src={kindnessImage} alt="" width="960" height="640" loading="lazy" decoding="async"/></span><div><span className="journey-kicker">{t('KENDİNE KULAK VER','LISTEN TO YOURSELF')}</span><h2 id="mood-title">{t('Bugün kalbin nasıl?','How is your heart today?')}</h2><p>{t('Sana eşlik edecek bir okuma seç.','Choose a reading to accompany you.')}</p></div></div><div className="journey-mood-options">{moods.map(([id,tr,en,Icon]) => <button key={id} onClick={() => onNavigate(readerRoute('duygular',id))}><Icon size={20} strokeWidth={1.5}/>{isEn ? en : tr}</button>)}</div></section>
    <ReadingPlans catalog={catalog} completed={completed} activePlanId={journey.activePlanId} onSelect={journey.setActivePlanId} onNavigate={onNavigate}/>

    <section className="journey-kids"><div className="journey-kids-copy"><span className="journey-kicker"><Sparkles size={17}/>{t('BİRLİKTE BÜYÜYEN İYİLİK','KINDNESS THAT GROWS TOGETHER')}</span><h2>{t('Küçük kalpler.','Little hearts.')}<em>{t('Kocaman bir dünya.','A wonderful world.')}</em></h2><p>{t('Birlikte dinlenecek kıssalar, keşfedilecek bilgiler ve iyilikle büyüten oyunlar. Ailece güzel bir mola verin.','Stories to listen to, discoveries to make and games that nurture kindness. Take a meaningful break together.')}</p><button className="journey-button" onClick={() => onNavigate({mode:'kids'})}><Sparkles size={18}/>{t('Çocuk dünyasını keşfet','Explore Kids’ World')}</button></div><div className="journey-kids-art" aria-hidden="true"><KidsGardenScene/></div></section>
    <div className="journey-closing"><Flower2 size={27} strokeWidth={1.1}/><p>{t('Bilgiyle derinleşen, iyilikle güzelleşen bir yolculuk.','A journey enriched by knowledge and shaped by kindness.')}</p><span>{catalog.length} {t('koleksiyon','collections')} · {catalog.reduce((sum,c)=>sum+c.items.length,0)} {t('okuma','readings')} · {t('Türkçe & English','English & Türkçe')}</span></div>
  </div>;
}
