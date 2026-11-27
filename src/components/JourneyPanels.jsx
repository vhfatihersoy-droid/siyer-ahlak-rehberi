import React, { useState } from 'react';
import { BookOpen, Check, Leaf, NotebookPen } from 'lucide-react';
import { useLanguage } from '../services/i18n';
import { readingPlans, resolvePlan, readingMinutes, recentDays } from '../data/dailyJourney';
import { readerRoute } from '../data/readingCatalog';
import { CollectionArtwork } from './CollectionArtwork';

export function ReadingPlans({ catalog, completed, activePlanId, onSelect, onNavigate }) {
  const { isEn, t } = useLanguage();
  const plan = resolvePlan(catalog, activePlanId, completed);
  return <section className="journey-plans" aria-labelledby="journey-plans-title">
    <div className="journey-section-heading"><div><span className="journey-kicker">{t('KENDİ RİTMİNDE','AT YOUR OWN PACE')}</span><h2 id="journey-plans-title">{t('Bir yol seç. Küçük adımlarla ilerle.','Choose a path. Take small steps.')}</h2></div><span>{t('Yetişmen gereken bir tarih yok.','There is no deadline.')}</span></div>
    <div className="journey-plan-options" role="group" aria-label={t('Okuma planı seç','Choose a reading plan')}>
      {readingPlans.map(definition => {
        const resolved = resolvePlan(catalog, definition.id, completed);
        return <button key={definition.id} className="journey-plan-option" aria-pressed={plan.id === definition.id} onClick={() => onSelect(definition.id)}>
          <div className="journey-plan-art" aria-hidden="true"><CollectionArtwork variant={definition.variant}/></div>
          <div className="journey-plan-copy"><span className="journey-plan-topline"><span>{resolved.items.length} {t('okuma','readings')} · {resolved.minutes} {t('dk','min')}</span>{plan.id === definition.id && <Check size={18}/>}</span><h3>{definition.title[isEn ? 1 : 0]}</h3><p>{definition.description[isEn ? 1 : 0]}</p><span className="journey-plan-count">{resolved.count ? `${resolved.count} / ${resolved.items.length} ${t('tamamlandı','completed')}` : t('Planı keşfet','Explore this plan')}</span></div>
        </button>;
      })}
    </div>
    <div className="journey-active-plan">
      <div className="journey-plan-summary"><div><span className="journey-kicker">{t('SEÇTİĞİN YOL','YOUR CHOSEN PATH')}</span><h3>{plan.title[isEn ? 1 : 0]}</h3><p>{plan.next ? t('Her okuma yeni bir başlangıç. Dilediğin adımı açabilirsin.','Each reading is a fresh start. Open any step you like.') : t('Bu yolun bütün okumalarını tamamladın. Yeni bir yol seçebilir veya yeniden okuyabilirsin.','You have finished every reading on this path. Choose another or revisit your favourites.')}</p></div><span className="journey-progress-ring" style={{ '--progress': `${plan.items.length ? plan.count / plan.items.length * 100 : 0}%` }} aria-label={`${plan.count} / ${plan.items.length} ${t('okuma tamamlandı','readings complete')}`}><span><strong>{plan.count}<small>/{plan.items.length}</small></strong><BookOpen size={17}/></span></span></div>
      <ol className="journey-steps">{plan.items.map((item, index) => <li key={item.id}><button onClick={() => onNavigate(readerRoute(item.collection, item.id))} className={completed.includes(item.id) ? 'is-done' : ''}><span className="journey-step-marker">{completed.includes(item.id) ? <Check size={17}/> : index + 1}</span><span><strong>{item.title}</strong><small>{completed.includes(item.id) ? t('Okundu','Read') : `${readingMinutes(item)} ${t('dk okuma','min read')}`}</small></span></button></li>)}</ol>
      {plan.next && <button className="journey-button" onClick={() => onNavigate(readerRoute(plan.next.collection, plan.next.id))}><BookOpen size={18}/>{plan.count ? t('Planıma devam et','Continue my plan') : t('İlk okumaya başla','Start the first reading')}</button>}
    </div>
  </section>;
}

export function DailyPractice({ dayKey, practice, journal, now, onUpdateDay, storageAvailable }) {
  const { isEn, t } = useLanguage();
  const today = journal[dayKey] || {};
  const [draft, setDraft] = useState(today.reflection || '');
  const [saved, setSaved] = useState(false);
  const days = recentDays(now);
  const activeDays = days.filter(day => journal[day.key]?.goodActionDone).length;
  return <section className="journey-practice" aria-labelledby="practice-title">
    <div className="journey-practice-heading"><span className="journey-symbol"><Leaf size={23}/></span><span className="journey-kicker">{t('BUGÜN HAYATINDA','IN YOUR LIFE TODAY')}</span></div>
    <h2 id="practice-title">{t('Bir küçük iyilik.','One small kindness.')}</h2><p className="journey-practice-prompt">{practice[isEn ? 1 : 0]}</p>
    <button className="journey-check" aria-pressed={!!today.goodActionDone} onClick={() => onUpdateDay(dayKey, { goodActionDone: !today.goodActionDone })}><span>{today.goodActionDone && <Check size={17}/>}</span>{today.goodActionDone ? t('Bugün bu iyiliği yaptım','I did this kindness today') : t('Yaptım olarak işaretle','Mark as done')}</button>
    <div className="journey-week" aria-label={t('Son yedi gündeki iyilik işaretlerin','Your kindness marks over the last seven days')}>{days.map(day => <div key={day.key} className={`${journal[day.key]?.goodActionDone ? 'is-done' : ''} ${day.key === dayKey ? 'is-today' : ''}`} aria-label={`${day.date.toLocaleDateString(isEn ? 'en-GB' : 'tr-TR', { day:'numeric', month:'long' })}: ${journal[day.key]?.goodActionDone ? t('işaretlendi','marked') : t('işaretlenmedi','not marked')}`}><span>{journal[day.key]?.goodActionDone ? <Check size={17}/> : <i/>}</span><small>{day.date.toLocaleDateString(isEn ? 'en-GB' : 'tr-TR', { weekday:'short' })}</small></div>)}</div>
    <p className="journey-week-caption">{activeDays ? t(`Son 7 günün ${activeDays} gününde bir iyilik işaretledin.`, `You marked a kindness on ${activeDays} of the last 7 days.`) : t('Her gün yeniden başlayabilirsin.','Every day is a fresh start.')}</p>
    <form className="journey-reflection" onSubmit={event => { event.preventDefault(); onUpdateDay(dayKey, { reflection: draft.trim() }); setSaved(true); }}><label htmlFor="daily-reflection"><NotebookPen size={17}/>{t('Bugünden kendine bir not','A note to yourself today')}</label><textarea id="daily-reflection" maxLength={1000} rows={3} placeholder={t('Bugün fark ettiğim güzel bir şey…','Something good I noticed today…')} value={draft} onChange={event => { setDraft(event.target.value); setSaved(false); }}/><div><span role="status">{!storageAvailable ? t('Cihaza kaydedilemedi. Notunu kopyalayarak sakla.','Could not save to this device. Keep a copy of your note.') : saved ? t('Bu cihazda kaydedildi.','Saved on this device.') : t('Notların yalnızca bu cihazda tutulur.','Your notes stay on this device.')}</span><button type="submit" className="text-link">{t('Kaydet','Save')}</button></div></form>
  </section>;
}

export function DailyJournal({ journal }) {
  const { isEn, t } = useLanguage();
  const entries = Object.entries(journal).filter(([, value]) => value.reflection).sort(([a], [b]) => b.localeCompare(a));
  if (!entries.length) return null;
  return <section className="journey-journal"><div className="journey-section-heading"><div><span className="journey-kicker">{t('KENDİNE BIRAKTIĞIN İZLER','NOTES TO YOURSELF')}</span><h2>{t('Günlük notların','Your daily reflections')}</h2></div><NotebookPen size={24}/></div><p>{t('Bu cihazda saklanan kişisel notların. Yedekleme alanından dışa aktarabilirsin.','Personal notes stored on this device. You can export them from the backup area.')}</p><div>{entries.map(([day, entry]) => <article key={day}><time dateTime={day}>{new Date(`${day}T12:00:00`).toLocaleDateString(isEn ? 'en-GB' : 'tr-TR', { day:'numeric',month:'long',year:'numeric' })}</time><p>{entry.reflection}</p></article>)}</div></section>;
}
