import React, { useEffect, useRef, useState } from 'react';
import { Bookmark, Check, MoreHorizontal, Search, BookOpen, Headphones, Heart, Sunrise, Flower2, Clock } from 'lucide-react';
import { useLanguage } from '../services/i18n';
import { printTopicHandout } from '../services/storageService';
import { readerRoute, learningTools } from '../data/readingCatalog';
import { filterPortalSearch } from '../data/portalSearch';
import { AudioControl } from './SharedUI';
import { EditorialMotif } from './PortalHome';
import { ReadingPlans, DailyJournal } from './JourneyPanels';
import { CollectionArtwork, collectionVariant, toolPictures, toolDescriptions } from './CollectionArtwork';

export function ExploreLibrary({ catalog, onNavigate }) {
  const { isEn, t } = useLanguage();
  const [query, setQuery] = useState('');
  const matches = query.trim() ? filterPortalSearch(catalog.flatMap(c=>c.items.map(x=>({...x,group:c.title,sub:[x.quote,...x.body.map(b=>b.text)].flat().join(' ')}))),query) : [];
  const groups = [...new Set(catalog.map(c=>c.group))];
  const groupArt = [{variant:'life',Icon:Heart},{variant:'history',Icon:BookOpen},{variant:'faith',Icon:Sunrise}];
  return <div className="library-page">
    <header className="library-cover"><div><span className="eyebrow">{t('SİYER & AHLAK KÜTÜPHANESİ','THE SEERAH & ETHICS LIBRARY')}</span><h1>{t('Her okuma,','Every reading,')}<em>{t('yeni bir bakış.','a new perspective.')}</em></h1><p>{t('Bir hayatı yakından tanımak, bir sözü derinlemesine düşünmek, iyiliğe bir adım yaklaşmak. Merak ettiğin yerden başla.','Discover a remarkable life, reflect on timeless wisdom and take a step towards kindness. Start with your curiosity.')}</p><span className="cover-meta">{catalog.length} {t('koleksiyon','collections')}<span>·</span>{catalog.reduce((n,c)=>n+c.items.length,0)} {t('okuma','readings')}</span></div><EditorialMotif variant="history" Icon={BookOpen}/></header>
    <label className="library-search"><Search size={20}/><input aria-label={t('Kütüphanede ara','Search the library')} placeholder={t('Bir konu, isim veya kelime ara…','Search a topic, name or word…')} value={query} onChange={e=>setQuery(e.target.value)}/><span className="search-language">TR / EN</span></label>
    {query.trim()?<section className="reading-list search-reading-list"><h2>{t('Arama sonuçları','Search results')} <span>{matches.length}</span></h2>{matches.length?matches.map(item=><ReadingRow key={`${item.collection}/${item.id}`} item={item} subtitle={item.group} onNavigate={onNavigate}/>):<p className="empty-library">{t('Bu aramayla eşleşen içerik bulunamadı. Başka bir kelime deneyebilirsin.','No matching content. Try another word.')}</p>}</section>:<><div className="collection-groups">{groups.map((group,i)=><section className="collection-group" key={group}><div className="collection-group-heading"><EditorialMotif {...groupArt[i]}/><h2>{group}</h2><span>{catalog.filter(c=>c.group===group).length} {t('koleksiyon','collections')}</span></div><div className="collection-group-list">{catalog.filter(c=>c.group===group).map(c=><button className="collection-row" key={c.id} onClick={()=>onNavigate(readerRoute(c.id))}><span><strong>{c.title}</strong><small>{c.description}</small></span><span className="collection-count">{c.items.length}</span></button>)}</div></section>)}</div><section className="library-tools"><div className="tools-title"><Flower2 size={25} strokeWidth={1.2}/><div><h2>{t('Öğrendiklerini hayata taşı.','Bring your learning to life.')}</h2><p>{t('Günlük hayat ve kişisel çalışmaların için yardımcılar.','Tools for everyday life and your personal study.')}</p></div></div><div className="tool-catalog">{learningTools.map(tool=>{const Icon=toolPictures[tool.id];return <button className="tool-tile" key={tool.id} onClick={()=>onNavigate(tool.route)}><span className="tool-symbol"><Icon size={24} strokeWidth={1.5}/></span><span><strong>{tool.title[isEn?1:0]}</strong><small>{toolDescriptions[tool.id][isEn?1:0]}</small></span></button>;})}</div></section></>}
  </div>;
}

function ReadingRow({ item, subtitle, onNavigate, completed }) {
  return <button className="reading-row" onClick={()=>onNavigate(readerRoute(item.collection,item.id))}><span><strong>{item.title}</strong>{subtitle&&<small>{subtitle}</small>}</span><span className="row-indicators">{completed?<Check size={17} aria-label="✓"/>:item.speech?<Headphones size={17} aria-hidden="true"/>:null}</span></button>;
}

export function ReadingCollection({ plan, collection, itemId, onNavigate, onVisit, favorites, completed, notes, onFavorite, onComplete, onSaveNote, onOpenCard }) {
  const { t } = useLanguage();
  const [query,setQuery]=useState('');
  useEffect(()=>setQuery(''),[collection?.id]);
  if(!collection)return <ExploreLibrary catalog={[]} onNavigate={onNavigate}/>;
  const item=collection.items.find(x=>x.id===itemId);
  if(item)return <Reader key={`${collection.id}/${item.id}`} {...{item,collection,onNavigate,onVisit,favorites,completed,notes,onFavorite,onComplete,onSaveNote,onOpenCard,plan}}/>;
  const filtered=filterPortalSearch(collection.items.map(x=>({...x,sub:x.category})),query);
  return <div className="collection-page"><button className="back-link" onClick={()=>onNavigate({tab:'kutuphane'})}>{t('Keşfet’e dön','Back to Explore')}</button><header className="calm-page-heading illustrated-collection-cover"><div><span className="eyebrow">{collection.group}</span><h1>{collection.title}</h1><p>{collection.description}</p><div className="collection-detail-meta"><BookOpen size={16}/>{collection.items.length} {t('okuma','readings')}{collection.items.some(x=>x.speech)&&<span><Headphones size={16}/>{t('Sesli anlatım mevcut','Audio available')}</span>}</div><div className="collection-reading-progress"><span>{collection.items.filter(x=>completed.includes(x.id)).length} / {collection.items.length} {t('okundu','read')}</span><span><i style={{width:`${collection.items.filter(x=>completed.includes(x.id)).length/collection.items.length*100}%`}}/></span></div></div><CollectionArtwork variant={collectionVariant(collection.id)}/></header>
    {itemId&&<p role="status">{t('Bu içerik bulunamadı. Bölümdeki diğer başlıklardan devam edebilirsin.','This item could not be found. Choose another entry below.')}</p>}
    {collection.items.length>10&&<label className="library-search"><Search size={18}/><input aria-label={t('Bu bölümde ara','Search this section')} placeholder={t('Başlık ara…','Search titles…')} value={query} onChange={e=>setQuery(e.target.value)}/></label>}
    <div className="reading-list">{filtered.map(x=><ReadingRow key={x.id} item={x} subtitle={x.category} onNavigate={onNavigate} completed={completed.includes(x.id)}/>)}{!filtered.length&&<p className="empty-library">{t('Eşleşen başlık bulunamadı.','No matching titles.')}</p>}</div>
  </div>;
}

function Reader({ plan, item, collection, onNavigate, onVisit, favorites, completed, notes, onFavorite, onComplete, onSaveNote, onOpenCard }) {
  const { lang,t }=useLanguage();
  const [showNote,setShowNote]=useState(false),[draft,setDraft]=useState(notes[item.id]||'');
  const menu=useRef(null),noteInput=useRef(null),visit=useRef(onVisit);
  visit.current=onVisit;
  useEffect(()=>{visit.current(item,collection);},[item.id,collection.id]);
  useEffect(()=>{setDraft(notes[item.id]||'');},[notes,item.id]);
  useEffect(()=>{if(showNote)noteInput.current?.focus();},[showNote]);
  useEffect(()=>{
    const close=e=>{if(menu.current&&!menu.current.contains(e.target))menu.current.open=false;};
    const key=e=>{if(e.key==='Escape'){if(menu.current)menu.current.open=false;setShowNote(false);}};
    const back=e=>{if(menu.current?.open||showNote){e.preventDefault();if(menu.current)menu.current.open=false;setShowNote(false);}};
    document.addEventListener('pointerdown',close);document.addEventListener('keydown',key);window.addEventListener('siyer-navigation-back',back);
    return()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',key);window.removeEventListener('siyer-navigation-back',back);};
  },[showNote]);
  const action=fn=>{if(menu.current)menu.current.open=false;fn();};
  const index=collection.items.findIndex(x=>x.id===item.id);
  const inPlan = plan?.items.some(entry => entry.id === item.id);
  const planNext = inPlan ? plan.items.find(entry => entry.id !== item.id && !completed.includes(entry.id)) : null;
  return <article className="focused-reader" data-reader="true"><button className="back-link" onClick={()=>onNavigate(readerRoute(collection.id))}>{collection.title}</button>
    <header className="reader-heading"><span className="eyebrow">{collection.group}</span><h1>{item.title}</h1><div className="reader-meta"><span><BookOpen size={15}/>{collection.title}</span><span><Clock size={15}/>{Math.max(1,Math.ceil([item.quote,...item.body.flatMap(b=>Array.isArray(b.text)?b.text:[b.text])].join(' ').split(/\s+/).length/180))} {t('dk okuma','min read')}</span></div><div className="reader-controls"><AudioControl speakText={item.speech}/><span className="reader-secondary"><button className="icon-button reader-bookmark" aria-pressed={favorites.includes(item.id)} aria-label={favorites.includes(item.id)?t('Kaydı kaldır','Remove bookmark'):t('Kaydet','Save')} onClick={()=>onFavorite(item.id)}><Bookmark size={20} fill={favorites.includes(item.id)?'currentColor':'none'}/></button><details className="reader-more" ref={menu}><summary aria-label={t('Diğer işlemler','More actions')}><MoreHorizontal size={22}/></summary><div className="reader-more-menu"><button onClick={()=>action(()=>setShowNote(true))}>{notes[item.id]?t('Notumu düzenle','Edit my note'):t('Not ekle','Add a note')}</button><button onClick={()=>action(()=>onComplete(item.id))}>{completed.includes(item.id)?t('Okundu işaretini kaldır','Mark as unread'):t('Okudum olarak işaretle','Mark as read')}</button><button onClick={()=>action(()=>onOpenCard({title:item.title,arabic:item.arabic,quote:item.quote||String(item.body[0]?.text||''),source:item.source}))}>{t('Alıntı kartı oluştur','Create a quote card')}</button><button onClick={()=>action(()=>printTopicHandout({title:item.title,arabic:item.arabic,quote:item.quote,body:item.body.map(b=>[b.label,...(Array.isArray(b.text)?b.text:[b.text])].join('\n')).join('\n\n'),source:item.source}))}>{t('Yazdır / PDF','Print / PDF')}</button></div></details></span></div>{completed.includes(item.id)&&<p className="read-status"><Check size={14}/>{t('Okundu','Read')}</p>}</header>
    <div className="reader-prose">{item.arabic&&<p className="reader-arabic" lang="ar" dir="rtl">{item.arabic}</p>}{item.pronunciation&&<p className="reader-pronunciation">{item.pronunciation}</p>}{item.quote&&<blockquote>{item.quote}</blockquote>}{item.body.map((b,i)=><section key={i}>{b.label&&<h2>{b.label}</h2>}{Array.isArray(b.text)?<ul>{b.text.map((text,j)=><li key={j}>{text}</li>)}</ul>:<p>{b.text}</p>}</section>)}</div>
    {showNote?<section className="reader-note"><label htmlFor="reader-note-input">{t('Kişisel notun','Your reflection')}</label><textarea id="reader-note-input" ref={noteInput} rows={4} value={draft} onChange={e=>setDraft(e.target.value)}/><div><button className="text-link" onClick={()=>setShowNote(false)}>{t('Vazgeç','Cancel')}</button><button className="button-solid" onClick={()=>{onSaveNote(item.id,draft.trim());setShowNote(false);}}>{t('Notu kaydet','Save note')}</button></div></section>:notes[item.id]&&<aside className="saved-reader-note"><small>{t('KİŞİSEL NOTUN','YOUR REFLECTION')}</small><p>{notes[item.id]}</p></aside>}
    <section className="reader-finish" aria-label={t('Okumanı tamamla','Complete your reading')}><div className="reader-finish-heading"><Check size={21}/>{completed.includes(item.id) ? t('Bu okumayı tamamladın.','You have completed this reading.') : t('Bu okumadan sana ne kaldı?','What will you take from this reading?')}</div><p>{t('Aklında kalan bir düşünceyi not et. Küçük bir adımla hayatına taşı.','Save a thought that stayed with you. Bring it into your day with one small step.')}</p><div className="reader-finish-actions"><button className="journey-button" aria-pressed={completed.includes(item.id)} onClick={() => onComplete(item.id)}><Check size={18}/>{completed.includes(item.id) ? t('Okundu · geri al','Read · undo') : t('Okudum','Mark as read')}</button><button className="text-link" onClick={() => setShowNote(true)}>{notes[item.id] ? t('Notumu düzenle','Edit my note') : t('Kendime bir not','Leave myself a note')}</button></div>{planNext && <div className="reader-plan-next"><small>{t('Seçtiğin planda sıradaki okuma','Next in your chosen plan')}</small><button onClick={() => { if (!completed.includes(item.id)) onComplete(item.id); onNavigate(readerRoute(planNext.collection, planNext.id)); }}>{t('Tamamla ve devam et: ','Complete and continue: ')}{planNext.title}</button></div>}</section>
    <p className="reader-source">{t('Kaynak','Source')}: {item.source}</p><nav className="reader-pagination" aria-label={t('Diğer okumalar','Other readings')}>{index>0?<button onClick={()=>onNavigate(readerRoute(collection.id,collection.items[index-1].id))}>{t('Önceki okuma','Previous reading')}</button>:<span/>}{index<collection.items.length-1&&<button onClick={()=>onNavigate(readerRoute(collection.id,collection.items[index+1].id))}>{t('Sonraki okuma','Next reading')}</button>}</nav>
  </article>;
}

export function PersonalLibrary({ journey, catalog, favorites, notes, completed, lastVisited, onResume, onNavigate }) {
  const {t}=useLanguage();
  const items=catalog.flatMap(c=>c.items), saved=items.filter(x=>favorites.includes(x.id)), withNotes=items.filter(x=>notes[x.id]), read=items.filter(x=>completed.includes(x.id));
  const otherNotes=Object.entries(notes).filter(([id])=>!items.some(x=>x.id===id));
  return <div className="personal-library"><header className="calm-page-heading personal-cover illustrated-collection-cover"><div><span className="eyebrow">{t('KİTAPLIĞIM','MY LIBRARY')}</span><h1>{t('Yeniden dönmek istediklerin.','Worth coming back to.')}</h1><p>{t('Kaydettiğin okumalar ve sana ait düşünceler.','Saved readings and your own reflections.')}</p><div className="personal-summary"><span><Bookmark size={17}/>{saved.length} {t('kayıt','saved')}</span><span><BookOpen size={17}/>{read.length} {t('okuma','read')}</span><span>{withNotes.length+otherNotes.length} {t('not','notes')}</span></div></div><CollectionArtwork variant="history"/></header>
    {lastVisited&&<button className="resume-line" onClick={onResume}><BookOpen size={20}/><span><small>{t('Kaldığın yerden devam','Continue reading')}</small><strong>{items.find(x=>x.id===lastVisited.item)?.title || lastVisited.title}</strong></span></button>}
    <DailyJournal journal={journey.journal}/>
    <section className="reading-list"><h2>{t('Kaydettiklerim','My bookmarks')} <span>{saved.length}</span></h2>{saved.length?saved.map(item=><ReadingRow key={item.id} item={item} onNavigate={onNavigate}/>):<p className="empty-library">{t('Bir okumada yer imi simgesine dokunduğunda burada bulabilirsin.','Tap the bookmark on a reading to find it here.')}</p>}</section>
    <section className="reading-list"><h2>{t('Notlarım','My notes')} <span>{withNotes.length+otherNotes.length}</span></h2>{withNotes.map(item=><ReadingRow key={item.id} item={item} subtitle={notes[item.id]} onNavigate={onNavigate}/>)}{otherNotes.map(([id,text])=><div className="orphan-note" key={id}><strong>{id}</strong><p>{text}</p></div>)}{!withNotes.length&&!otherNotes.length&&<p className="empty-library">{t('Okurken Diğer işlemler menüsünden kendine bir not bırakabilirsin.','Leave yourself a note from the More actions menu while reading.')}</p>}</section>
    <details className="library-read-history"><summary>{t('Okuduklarım','My completed readings')} · {read.length}</summary><div className="reading-list">{read.map(item=><ReadingRow key={item.id} item={item} onNavigate={onNavigate} completed/>)}</div></details>
    <ReadingPlans catalog={catalog} completed={completed} activePlanId={journey.activePlanId} onSelect={journey.setActivePlanId} onNavigate={onNavigate}/>
    {!journey.storageAvailable && <p className="journey-storage-warning" role="alert">{t('Değişiklikler bu cihaza kaydedilemiyor. Sayfayı kapatmadan notlarını yedekle.', 'Changes cannot be saved on this device. Back up your notes before closing the page.')}</p>}
    <div className="library-tools"><button className="text-link" onClick={()=>onNavigate({tab:'muhasebe',view:'cetele'})}>{t('Alışkanlıklar ve yedekleme','Habits and backup')}</button></div>
  </div>;
}
