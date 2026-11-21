import React, { useEffect, useState } from 'react';
import { Check, Headphones } from 'lucide-react';
import { kidsThirtyTwoFardsCategories, kidsThirtyTwoFardsQuizData } from '../data/thirtyTwoFardsData';
import { enFardsCategoriesMap, enFardsItemsMap, enFardsQuizMap } from '../data/kidsEnglishContent';
import { safeStorage, stopSpeaking } from '../services/storageService';
import { useLanguage, localizeItem } from '../services/i18n';
import { AudioControl } from './SharedUI';
import { KidsActivityArt } from './KidsArtwork';

export function KidsThirtyTwoFards({ onAwardStars, onBack }) {
  const { lang,isEn,t }=useLanguage();
  const [categoryId,setCategoryId]=useState(''),[itemId,setItemId]=useState(''),[quiz,setQuiz]=useState(false),[questionIndex,setQuestionIndex]=useState(0);
  const [learnedIds,setLearnedIds]=useState(()=>safeStorage.get('siyer_kids_32farz_learned',[]));
  const [solvedIds,setSolvedIds]=useState(()=>safeStorage.get('siyer_kids_32farz_quiz',[]));
  const [answers,setAnswers]=useState({});
  const categories=kidsThirtyTwoFardsCategories.map(c=>({...localizeItem(c,enFardsCategoriesMap,lang),items:c.items.map(x=>localizeItem(x,enFardsItemsMap,lang))}));
  const questions=kidsThirtyTwoFardsQuizData.map(x=>localizeItem(x,enFardsQuizMap,lang));
  const category=categories.find(x=>x.id===categoryId),item=category?.items.find(x=>x.id===itemId);
  const question=questions[questionIndex];
  useEffect(()=>safeStorage.set('siyer_kids_32farz_learned',learnedIds),[learnedIds]);
  useEffect(()=>safeStorage.set('siyer_kids_32farz_quiz',solvedIds),[solvedIds]);
  useEffect(()=>{stopSpeaking();return()=>stopSpeaking();},[categoryId,itemId,quiz,lang]);
  const back=()=>{if(itemId)setItemId('');else if(categoryId)setCategoryId('');else setQuiz(false);};
  useEffect(()=>{const handler=e=>{if(!e.defaultPrevented&&(itemId||categoryId||quiz)){e.preventDefault();back();}};window.addEventListener('siyer-navigation-back',handler);return()=>window.removeEventListener('siyer-navigation-back',handler);},[itemId,categoryId,quiz]);
  const learn=()=>{if(learnedIds.includes(item.id))return;setLearnedIds(v=>[...v,item.id]);onAwardStars?.(2);};
  if(quiz){
    const chosen=answers[question.id],solved=solvedIds.includes(question.id);
    return <section className="fard-workshop"><button className="back-link" onClick={()=>setQuiz(false)}>{t('32 Farz’a dön','Back to 32 Fards')}</button><header className="calm-page-heading"><span className="eyebrow">{t('KENDİNİ DENE','TRY A QUIZ')} · {questionIndex+1} / {questions.length}</span><h1>{question.question}</h1></header><div className="quiz-options">{question.options.map((option,i)=><button key={i} disabled={solved} aria-pressed={chosen===i} className={(solved&&i===question.correctIndex?'is-correct ':'')+(chosen===i&&!solved?'is-incorrect':'')} onClick={()=>{setAnswers(v=>({...v,[question.id]:i}));if(i===question.correctIndex&&!solved){setSolvedIds(v=>[...v,question.id]);onAwardStars?.(5);}}}>{option}</button>)}</div>{solved?<p className="quiz-feedback" role="status">{question.explanation}</p>:chosen!==undefined&&<p role="status">{t('Bir daha düşün, yeniden deneyebilirsin.','Think it over and try again.')}</p>}<nav className="reader-pagination" aria-label={t('Sorular','Questions')}>{questionIndex>0?<button onClick={()=>setQuestionIndex(v=>v-1)}>{t('Önceki soru','Previous question')}</button>:<span/>}{questionIndex<questions.length-1?<button onClick={()=>setQuestionIndex(v=>v+1)}>{t('Sonraki soru','Next question')}</button>:<button onClick={()=>setQuiz(false)}>{t('Öğrenmeye dön','Back to learning')}</button>}</nav><p className="read-status">{t(`${solvedIds.length} soruyu doğru tamamladın.`,`${solvedIds.length} questions completed correctly.`)}</p></section>;
  }
  if(item){
    const speech=isEn?`Fard number ${item.no}: ${item.title}. ${item.kidDesc}`:`${item.no}. Farz: ${item.title}. ${item.kidDesc}`;
    const index=category.items.findIndex(x=>x.id===item.id);
    return <article className="focused-reader kids-fard-reader"><button className="back-link" onClick={()=>setItemId('')}>{category.title}</button><header className="reader-heading"><span className="story-reader-sticker" aria-hidden="true">{item.emoji||'🌟'}</span><span className="eyebrow">{t(`${item.no}. FARZ`,`FARD ${item.no}`)}</span><h1>{item.title}</h1><div className="reader-controls"><AudioControl speakText={speech}/></div></header><div className="reader-prose"><p>{item.kidDesc}</p>{item.tip&&<section className="story-your-turn"><h2>{t('Aklında kalsın','Remember')}</h2><p>{item.tip}</p></section>}</div><button className="text-link story-complete" disabled={learnedIds.includes(item.id)} onClick={learn}>{learnedIds.includes(item.id)?t('Öğrendim · 2 yıldız','Learned · 2 stars'):t('Öğrendim · 2 yıldız kazan','I learned this · earn 2 stars')}</button><nav className="reader-pagination" aria-label={t('Farzlar','Fards')}>{index>0?<button onClick={()=>setItemId(category.items[index-1].id)}>{t('Önceki','Previous')}</button>:<span/>}{index<category.items.length-1?<button onClick={()=>setItemId(category.items[index+1].id)}>{t('Sonraki','Next')}</button>:<button onClick={()=>{setItemId('');setCategoryId('');}}>{t('Bölümlere dön','Back to sections')}</button>}</nav></article>;
  }
  if(category){
    const titles=category.items.map((it,i)=>`${i+1}: ${it.title}.`).join(' ');
    const speech=isEn?`${category.title}. There are ${category.count} fards: ${titles}`:`${category.title}. ${category.count} farz vardır. ${titles}`;
    return <section className="fard-workshop"><button className="back-link" onClick={()=>setCategoryId('')}>{t('32 Farz bölümleri','32 Fards sections')}</button><header className="calm-page-heading"><h1>{category.title}</h1><p>{category.summary}</p><AudioControl speakText={speech}/></header><div className="reading-list">{category.items.map(x=><button className="reading-row" key={x.id} onClick={()=>setItemId(x.id)}><span><strong>{x.title}</strong></span>{learnedIds.includes(x.id)?<Check size={17}/>:<Headphones size={17}/>}</button>)}</div><details className="reader-extra"><summary>{t('Hatırlamama yardım et','Help me remember')}</summary><p>{category.memoryTip}</p></details></section>;
  }
  return <section className="fard-workshop"><button className="back-link" onClick={onBack}>{t('Öğren’e dön','Back to Learn')}</button><header className="kids-section-cover cover-ogren"><div><span className="kids-eyebrow">{t('ADIM ADIM ÖĞREN','LEARN STEP BY STEP')}</span><h1>{t('32 Farz, güzel bir başlangıç.','32 Fards, a wonderful start.')}</h1><p>{t('Bir bölüm seç. Oku, dinle ve öğrendikçe yıldız kazan.','Choose a section. Read, listen and earn stars as you learn.')}</p></div><KidsActivityArt kind="32farz"/></header><div className="fard-learning-progress"><span><strong>{learnedIds.length}</strong> / 32 {t('öğrenildi','learned')}</span><progress max="32" value={learnedIds.length} aria-label={t('Öğrenme ilerlemen','Your learning progress')}/></div><div className="fard-path-grid">{categories.map((c,i)=><button className={`fard-path-card story-color-${i%4}`} key={c.id} onClick={()=>setCategoryId(c.id)}><span className="fard-path-symbol" aria-hidden="true">{c.emoji||'🌟'}</span><span><strong>{c.title}</strong><small>{c.summary}</small></span><span className="fard-path-count">{c.count} {t('farz','fards')}</span></button>)}</div><div className="fard-quiz-invitation"><KidsActivityArt kind="bilmeceler"/><div><h2>{t('Birlikte deneyelim mi?','Ready to give it a try?')}</h2><p>{t('Öğrendiklerini 12 küçük soruyla hatırla.','Remember what you learned with 12 little questions.')}</p><button className="button-solid" onClick={()=>setQuiz(true)}>{t('Sorulara başla','Start the quiz')}</button></div></div></section>;
}
