import { saveCanvas, isNative } from '../services/platform';
import React, { useState, useEffect, useRef } from 'react';
import {
  Star, X, Volume2, VolumeX, HelpCircle, BookOpen, CheckCircle2,
  Award, Sparkles, ChevronLeft, ChevronRight, Users, Download, RotateCcw, Headphones, Check, Sprout, Gamepad2, ChevronDown
} from 'lucide-react';
import {
  kidsBadgesData,
  kidsDailyTasks,
  kidsStoriesData,
  kidsYoungSahabesData,
  kidsScenariosData,
  kidsGlossaryCards,
  kidsMatchingPairsData,
  kidsThirtyDayCalendarData,
  kidsRiddlesData
} from '../data/siyerData';
import {
  enKidsBadgesMap,
  enKidsTaskCatMap,
  enKidsAgeMap,
  enKidsTasksMap,
  enKidsStoriesMap,
  enKidsYoungSahabesMap,
  enKidsGlossaryList,
  enKidsScenariosMap,
  enKidsMatchingMap,
  enKidsCalendarMap,
  enKidsRiddlesMap
} from '../data/kidsEnglishContent';
import { safeStorage, speakTurkish, stopSpeaking } from '../services/storageService';
import { PortalLogo } from './PortalLogo';
import { KidsThirtyTwoFards } from './KidsThirtyTwoFards';
import { GrowingGoodnessTree } from './GrowingGoodnessTree';
import { useLanguage, localizeItem } from '../services/i18n';
import { KidsActivityArt, KidsGardenScene } from './KidsArtwork';
import { KidsPlayLobby, ScenarioGame, MatchingGame, RiddleGame, KidsMissions } from './KidsGames';
import { awardGameProgress } from '../services/kidsGameProgress';

export function KidsModeView() {
  const { lang, isEn, t } = useLanguage();
  const [activeKidsTab, setActiveKidsTab] = useState("home");
  const [storyOpen, setStoryOpen] = useState(false);
  const [stars, setStars] = useState(() => safeStorage.get("siyer_kids_stars", 25));
  const [completedTasks, setCompletedTasks] = useState(() => safeStorage.get("siyer_kids_tasks", []));
  const [readStories, setReadStories] = useState(() => safeStorage.get("siyer_kids_stories", []));
  const [solvedScenarios, setSolvedScenarios] = useState(() => safeStorage.get("siyer_kids_scenarios", []));

  const [ageFilter, setAgeFilter] = useState("Tümü");
  const [selectedStoryId, setSelectedStoryId] = useState(kidsStoriesData[0].id);
  const [speakingId, setSpeakingId] = useState(null);
  const [isRadioMode, setIsRadioMode] = useState(false);
  const [showParentCorner, setShowParentCorner] = useState(false);

  // Eşleştirme Oyunu, 30 Günlük Takvim, Bilmeceler ve Güzel Ahlak Beratı State'leri
  const [matchedIds, setMatchedIds] = useState(() => safeStorage.get("siyer_kids_matched", []));
  const [childName, setChildName] = useState("Zeynep");
  const beratCanvasRef = useRef(null);
  const [calendarDoneDays, setCalendarDoneDays] = useState(() => safeStorage.get("siyer_kids_calendar", []));
  const [solvedRiddles, setSolvedRiddles] = useState(() => safeStorage.get("siyer_kids_riddles", []));

  useEffect(() => {
    safeStorage.set("siyer_kids_stars", stars);
  }, [stars]);

  useEffect(() => {
    safeStorage.set("siyer_kids_tasks", completedTasks);
  }, [completedTasks]);

  useEffect(() => {
    safeStorage.set("siyer_kids_stories", readStories);
  }, [readStories]);

  useEffect(() => {
    safeStorage.set("siyer_kids_scenarios", solvedScenarios);
  }, [solvedScenarios]);

  useEffect(() => {
    safeStorage.set("siyer_kids_matched", matchedIds);
  }, [matchedIds]);

  useEffect(() => {
    safeStorage.set("siyer_kids_calendar", calendarDoneDays);
  }, [calendarDoneDays]);

  useEffect(() => {
    safeStorage.set("siyer_kids_riddles", solvedRiddles);
  }, [solvedRiddles]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  useEffect(() => {
    stopSpeaking();
    setSpeakingId(null);
    setIsRadioMode(false);
  }, [lang]);

  const localizedBadges = kidsBadgesData.map((b) => localizeItem(b, enKidsBadgesMap, lang));
  const localizedStories = kidsStoriesData.map((st) => localizeItem(st, enKidsStoriesMap, lang));
  const localizedTasks = kidsDailyTasks.map((tk) => localizeItem(tk, enKidsTasksMap, lang));
  const localizedYoungSahabes = kidsYoungSahabesData.map((ys) => localizeItem(ys, enKidsYoungSahabesMap, lang));
  const localizedScenarios = kidsScenariosData.map((sc) => localizeItem(sc, enKidsScenariosMap, lang));
  const localizedMatching = kidsMatchingPairsData.map((mp) => localizeItem(mp, enKidsMatchingMap, lang));
  const localizedRiddles = kidsRiddlesData.map((rd) => localizeItem(rd, enKidsRiddlesMap, lang));
  const localizedGlossary = kidsGlossaryCards.map((c, idx) =>
    isEn && enKidsGlossaryList[idx] ? { ...c, ...enKidsGlossaryList[idx] } : c
  );
  const localizedCalendar = kidsThirtyDayCalendarData.map((d) =>
    isEn && enKidsCalendarMap[d.day] ? { ...d, task: enKidsCalendarMap[d.day] } : d
  );

  const toggleCalendarDay = (dayNo) => {
    if (calendarDoneDays.includes(dayNo)) {
      setCalendarDoneDays((prev) => prev.filter((d) => d !== dayNo));
      setStars((s) => Math.max(0, s - 5));
    } else {
      setCalendarDoneDays((prev) => [...prev, dayNo]);
      setStars((s) => s + 5);
    }
  };

  const earnedGameIds = useRef({ scenarios: solvedScenarios, matching: matchedIds, riddles: solvedRiddles });
  const awardGame = (kind, id, points, setIds) => {
    const result = awardGameProgress(earnedGameIds.current[kind], id, points);
    if (!result.points) return;
    earnedGameIds.current[kind] = result.ids;
    setIds(result.ids);
    setStars(previous => previous + result.points);
  };

  const toggleTask = (task) => {
    if (completedTasks.includes(task.id)) {
      setCompletedTasks((prev) => prev.filter((id) => id !== task.id));
      setStars((s) => Math.max(0, s - task.stars));
    } else {
      setCompletedTasks((prev) => [...prev, task.id]);
      setStars((s) => s + task.stars);
    }
  };

  const finishStory = (storyId) => {
    if (!readStories.includes(storyId)) {
      setReadStories((prev) => [...prev, storyId]);
      setStars((s) => s + 10);
    }
  };

  const handleSpeak = (story) => {
    setIsRadioMode(false);
    if (speakingId === story.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(story.id);
    speakTurkish(
      isEn
        ? `${story.title}. ${story.story} Our Sunnah lesson: ${story.lesson}`
        : `${story.title}. ${story.story} Bu kıssadan öğrendiğimiz ders: ${story.lesson}`,
      () => setSpeakingId(null),
      lang
    );
  };

  const toggleRadioMode = () => {
    if (isRadioMode) {
      stopSpeaking();
      setIsRadioMode(false);
      setSpeakingId(null);
      return;
    }
    const list = localizedStories.filter((s) => ageFilter === "Tümü" || s.ageGroup === ageFilter);
    const startIdx = Math.max(0, list.findIndex((s) => s.id === selectedStoryId));
    setIsRadioMode(true);

    const playAt = (idx) => {
      if (idx >= list.length) {
        setIsRadioMode(false);
        setSpeakingId(null);
        return;
      }
      const st = list[idx];
      setSelectedStoryId(st.id);
      setSpeakingId(st.id);
      speakTurkish(
        isEn
          ? `${st.title}. ${st.story} Our Sunnah lesson: ${st.lesson}`
          : `${st.title}. ${st.story} Bu kıssadan öğrendiğimiz ders: ${st.lesson}`,
        () => playAt(idx + 1),
        lang
      );
    };

    playAt(startIdx);
  };

  const treeStage =
    stars < 35
      ? {
          level: 1,
          name: t("Minik Fidan", "Little Sprout"),
          emoji: "🌱",
          next: 35,
          desc: t("İyilik yaptıkça fidanın kök salıyor!", "Your little tree is taking root as you do good deeds!")
        }
      : stars < 75
      ? {
          level: 2,
          name: t("Genç Ağaç", "Growing Tree"),
          emoji: "🌿",
          next: 75,
          desc: t("Harika gidiyorsun, dalların yeşerdi!", "Awesome progress—your branches are sprouting green!")
        }
      : stars < 120
      ? {
          level: 3,
          name: t("Çiçek Açan Ağaç", "Blooming Tree"),
          emoji: "🌸",
          next: 120,
          desc: t("Ağacın mis gibi iyilik çiçekleri açtı!", "Your tree is blooming with flowers of kindness!")
        }
      : stars < 170
      ? {
          level: 4,
          name: t("Meyve Veren Çınar", "Fruitful Tree"),
          emoji: "🌳",
          next: 170,
          desc: t("Kocaman bir iyilik çınarı yetiştirdin!", "You've grown a mighty tree of goodness!")
        }
      : {
          level: 5,
          name: t("Asr-ı Saâdet Bahçesi", "Garden of Goodness"),
          emoji: "🏡",
          next: 200,
          desc: t("Tebrikler! Örnek bir sünnet bahçesi kurdun!", "Congratulations! You built a shining Sunnah garden!")
        };

  const progressToNext = Math.min(100, Math.round((stars / treeStage.next) * 100));

  const visibleStories = localizedStories.filter(
    (s) => ageFilter === "Tümü" || s.ageGroup === ageFilter
  );

  const featuredStory =
    visibleStories.find((s) => s.id === selectedStoryId) || visibleStories[0] || localizedStories[0];

  const handleStepStory = (dir) => {
    const idx = visibleStories.findIndex((s) => s.id === featuredStory.id);
    const nextIdx = (idx + dir + visibleStories.length) % visibleStories.length;
    stopSpeaking();
    setSpeakingId(null);
    setSelectedStoryId(visibleStories[nextIdx].id);
  };

  useEffect(() => {
    if (activeKidsTab !== "berat") return;
    const canvas = beratCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const width = 1200;
    const height = 850;
    canvas.width = width;
    canvas.height = height;

    ctx.fillStyle = "#FAF9F6";
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = "#0B4F3F";
    ctx.lineWidth = 18;
    ctx.strokeRect(36, 36, width - 72, height - 72);

    ctx.strokeStyle = "#B4833E";
    ctx.lineWidth = 4;
    ctx.strokeRect(58, 58, width - 116, height - 116);

    ctx.fillStyle = "#0B4F3F";
    ctx.font = "bold 24px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      isEn
        ? "SEERAH & ETHICS PORTAL • GARDEN OF PROPHETIC CHARACTER"
        : "SİYER VE AHLAK PORTALI • GÜZEL AHLAK BAHÇESİ",
      width / 2,
      145
    );

    ctx.fillStyle = "#B4833E";
    ctx.font = "bold 48px Georgia, serif";
    ctx.fillText(
      isEn ? "CERTIFICATE OF GOOD CHARACTER" : "GÜZEL AHLAK VE SÜNNET BERATI",
      width / 2,
      225
    );

    ctx.fillStyle = "#475569";
    ctx.font = "23px system-ui, sans-serif";
    ctx.fillText(
      isEn
        ? "Awarded with joy for learning Prophetic stories, completing good deeds, and growing the Tree of Goodness:"
        : "Siyer kıssalarını okuyup iyilik görevlerini tamamlayarak kendi İyilik Ağacını büyüten",
      width / 2,
      300
    );

    ctx.fillStyle = "#0B4F3F";
    ctx.font = "bold 56px Georgia, serif";
    ctx.fillText(childName.trim() || (isEn ? "Our Dear Explorer" : "Sevgili Çocuğumuz"), width / 2, 405);

    ctx.strokeStyle = "#B4833E";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(350, 430);
    ctx.lineTo(850, 430);
    ctx.stroke();

    ctx.fillStyle = "#1E293B";
    ctx.font = "bold 26px system-ui, sans-serif";
    ctx.fillText(
      isEn
        ? `Tree Level: ${treeStage.name}   •   Total Score: ${stars} Stars`
        : `İyilik Ağacı Seviyesi: ${treeStage.name}   •   Toplam Puan: ${stars} Yıldız`,
      width / 2,
      515
    );

    const earnedMedals = localizedBadges
      .filter((b) => stars >= b.minStars)
      .map((b) => b.title)
      .join("  •  ");
    ctx.fillStyle = "#9A6B28";
    ctx.font = "bold 21px system-ui, sans-serif";
    ctx.fillText(
      isEn
        ? `Earned Medals: ${earnedMedals || "Al-Amin Explorer"}`
        : `Kazanılan Madalyalar: ${earnedMedals || "El-Emîn Adayı"}`,
      width / 2,
      575
    );

    ctx.fillStyle = "#0B4F3F";
    ctx.font = "italic 25px Georgia, serif";
    ctx.fillText(
      isEn
        ? '"Your smiling in the face of your brother or sister is charity." (Hadith)'
        : '"Kardeşine gülümsemen senin için bir sadakadır." (Hadis-i Şerif)',
      width / 2,
      665
    );

    ctx.fillStyle = "#64748B";
    ctx.font = "19px system-ui, sans-serif";
    ctx.fillText(
      isEn
        ? `Date: ${new Date().toLocaleDateString("en-US")} • Seerah & Ethics Kids Portal`
        : `Tarih: ${new Date().toLocaleDateString("tr-TR")} • Siyer ve Ahlak Portalı Çocuk Modülü`,
      width / 2,
      745
    );
  }, [activeKidsTab, childName, stars, treeStage.name, isEn]);

  const downloadKidBerat = async () => {
    try {
      await saveCanvas(beratCanvasRef.current, `guzel-ahlak-berati-${Date.now()}.png`);
    } catch {
      alert(t("Berat indirilirken bir hata oluştu.", "Could not download the certificate."));
    }
  };

  const openKidsTab = (tab) => {
    stopSpeaking(); setSpeakingId(null); setIsRadioMode(false); setStoryOpen(false); setActiveKidsTab(tab);
    window.scrollTo({top:0,behavior:'instant'});
  };
  useEffect(()=>{const home=()=>openKidsTab('home');window.addEventListener('siyer-kids-home',home);return()=>window.removeEventListener('siyer-kids-home',home);},[]);
  const goKidsBack = () => {
    if(storyOpen){stopSpeaking();setSpeakingId(null);setIsRadioMode(false);setStoryOpen(false);return;}
    openKidsTab(['32farz','kahramanlar'].includes(activeKidsTab)?'ogren':['gorevler','senaryolar','eslestirme','bilmeceler'].includes(activeKidsTab)?'oyna':'home');
  };
  useEffect(()=>{
    const back=e=>{if(!e.defaultPrevented&&(activeKidsTab!=='home'||storyOpen)){e.preventDefault();goKidsBack();}};
    window.addEventListener('siyer-navigation-back',back);
    return()=>window.removeEventListener('siyer-navigation-back',back);
  },[activeKidsTab,storyOpen]);
  const kidsChoices = activeKidsTab==='home'
    ? [['kissalar','📖',t('Kıssalar','Stories'),t('Bir hikâye seç, oku veya dinle.','Choose a story to read or listen to.')],['ogren','🌿',t('Öğren','Learn'),t('Küçük adımlarla yeni bilgiler keşfet.','Discover something new, one step at a time.')],['oyna','☀️',t('Oyna','Play'),t('Oyunlar ve iyilik görevleri seni bekliyor.','Games and kind deeds are waiting for you.')]]
    : activeKidsTab==='ogren'
    ? [['32farz','🌟',t('32 Farz','32 Fards'),t('Dinleyerek öğren, sorularla pekiştir.','Listen, learn and try a little quiz.')],['kahramanlar','🌱',t('Genç sahabeler ve kelimeler','Young Companions and words'),t('Örnek hayatlarla tanış.','Meet inspiring young people.')]]
    : [['senaryolar','💬',t('Sen olsaydın?','What would you do?'),t('Güzel davranışı seç.','Choose the kindest action.')],['eslestirme','🧩',t('Eşleştirme oyunu','Matching game'),t('İsimlerle anlamlarını buluştur.','Match the names and their meanings.')],['bilmeceler','💡',t('Bilmeceler','Riddles'),t('İpuçlarını takip et.','Follow the clues.')],['gorevler','💚',t('İyilik görevleri','Kindness missions'),t('Bugün küçük bir iyilik yap.','Do a little good today.')]];


  return (
    <div className={`kids-world reading-content space-y-6 kids-view-${activeKidsTab}`}>
      {!['home','32farz'].includes(activeKidsTab)&&<button className="back-link" onClick={goKidsBack}>{storyOpen?t('Kıssalara dön','Back to stories'):t('Geri dön','Go back')}</button>}
      {/* 1. ÜST KARŞILAMA, İYİLİK AĞACI VE ERDEM MADALYALARI PANELİ */}
      {activeKidsTab==='home'&&<div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="kids-adventure-hero"><div className="adventure-hero-copy"><span className="kids-eyebrow"><Sparkles size={16}/>{t('MERAK ET. KEŞFET. İYİLİK YAP.','WONDER. DISCOVER. BE KIND.')}</span><h1>{t('Küçük adımlar,','Little steps,')}<span>{t('kocaman iyilikler!','wonderful kindness!')}</span></h1><p>{t('Hikâyelerle yolculuğa çık, oyunlarla öğren. İyilikle büyüyen bu bahçede sana da yer var.','Travel through stories and learn through play. There’s a place for you in this garden of kindness.')}</p><div className="adventure-hero-tools"><span className="adventure-stars"><Star size={20} fill="currentColor"/><strong>{stars}</strong>{t('yıldızım','my stars')}</span><button className="kids-parent-link" aria-expanded={showParentCorner} onClick={()=>setShowParentCorner(!showParentCorner)}><Users size={17}/>{showParentCorner?t('Rehberi kapat','Close guide'):t('Ebeveyn rehberi','Parent guide')}</button></div></div><KidsGardenScene/></div>

        {/* Ebeveyn Pedagojik Rehberi */}
        {showParentCorner && (
          <div className="bg-amber-50/70 dark:bg-slate-800/80 border-b border-amber-200 dark:border-slate-700 px-6 py-4 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {t("👨‍👩‍👧‍👦 Ebeveyn ve Eğitimci Pedagojik Uygulama Rehberi", "👨‍👩‍👧‍👦 Parents & Educators Pedagogical Guide")}
              </h3>
              <button onClick={() => setShowParentCorner(false)} aria-label={t("Rehberi kapat","Close guide")} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {t(
                'Çocuk gelişimi ve değerler eğitimi pedagojik ilkelerine göre hazırlanan bu modülde her kıssanın altında "Ailemle Sohbet Sorusu" ve "Şimdi Sıra Sende" adımı yer alır. Çocuğunuzla kıssayı okuduktan sonra yargılamadan, açık uçlu sorularla kendi duygularını ifade etmesine alan açabilirsiniz.',
                'Designed with gentle child-development principles, every story includes a "Family Talk Question" and a "Your Turn" mini-challenge. Read together and invite your child to share their own thoughts warmly without judgment.'
              )}
            </p>
          </div>
        )}



      </div>}
      {['home','ogren','oyna'].includes(activeKidsTab)&&<>
        {activeKidsTab==='home'?<div className="kids-choice-intro"><div><span className="kids-eyebrow">{t('KEŞİF ZAMANI','TIME TO EXPLORE')}</span><h2>{t('Bugün ne keşfedelim?','What shall we discover today?')}</h2></div><p>{t('Bir kapı seç, maceraya başla.','Choose a door. Let’s begin!')}</p></div>:<header className={`kids-section-cover cover-${activeKidsTab}`}><div><span className="kids-eyebrow">{activeKidsTab==='ogren'?t('MERAKLI ZİHİNLER İÇİN','FOR CURIOUS MINDS'):t('OYUN ZAMANI','TIME TO PLAY')}</span><h1>{activeKidsTab==='ogren'?t('Her gün yeni bir keşif!','A new discovery every day!'):t('Eğlenirken iyilik büyüsün!','Play, discover and grow kinder!')}</h1><p>{activeKidsTab==='ogren'?t('Dinle, düşün, dene. Öğrendiğin her şey yoluna ışık olsun.','Listen, think and try. Let everything you learn brighten your path.'):t('Bir oyun seç. İpuçlarını bul, eşleştir, güzel davranışları keşfet.','Choose a game. Follow the clues, make matches and discover kind choices.')}</p></div><KidsActivityArt kind={activeKidsTab}/></header>}
        {activeKidsTab==='oyna'?<KidsPlayLobby onOpen={openKidsTab} scenarios={solvedScenarios.length} matches={matchedIds.length} riddles={solvedRiddles.length} tasks={completedTasks.length} totals={[localizedScenarios.length,localizedMatching.length,localizedRiddles.length,localizedTasks.length]}/>:<section className={`kids-choices kids-choice-count-${kidsChoices.length}`} aria-label={t('Çocuk etkinlikleri','Kids’ activities')}>{kidsChoices.map(([id,emoji,title,description])=><button key={id} className={`kids-choice kids-card-${id}`} onClick={()=>openKidsTab(id)}><KidsActivityArt kind={id}/><span className="kids-choice-copy"><h2>{title}</h2><p>{description}</p><span className="kids-choice-tag">{id==='kissalar'?t(`${localizedStories.length} sesli kıssa`,`${localizedStories.length} audio stories`):id==='ogren'?t('Dinle · düşün · keşfet','Listen · think · discover'):id==='oyna'?t('4 farklı etkinlik','4 playful activities'):t('Keşfetmeye başla','Start exploring')}</span></span></button>)}</section>}
      </>}
      {activeKidsTab==='home'&&<section className="kids-garden-panel">        <details className="kids-progress-details"><summary><span className="garden-summary-tree"><GrowingGoodnessTree stars={stars}/></span><span className="garden-summary-copy"><strong>{t('İyilik bahçem büyüyor','My kindness garden is growing')}</strong><small>{treeStage.name} · {stars} {t('yıldız','stars')}</small></span><span className="garden-summary-meter"><span style={{width:`${progressToNext}%`}}/></span><ChevronDown size={19}/></summary>
        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center bg-[#FAF9F6] dark:bg-slate-900/60 islamic-pattern-light">
          <div className="lg:col-span-4 bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700 flex items-center gap-4 shadow-2xs">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-b from-sky-50 to-emerald-50 dark:from-slate-900 dark:to-emerald-950/60 border-2 border-[#0B4F3F]/25 flex items-center justify-center p-1 shrink-0 overflow-hidden">
              <GrowingGoodnessTree stars={stars} className="w-full h-full" />
            </div>
            <div className="flex-1 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0B4F3F] dark:text-emerald-400">
                  {t(`Seviye ${treeStage.level}`, `Level ${treeStage.level}`)} • {treeStage.name}
                </span>
                <span className="text-xs font-semibold text-slate-500">{stars}/{treeStage.next} ⭐</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0B4F3F] dark:bg-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${progressToNext}%` }}
                />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{treeStage.desc}</p>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t("Nebevî Erdem Madalyalarım", "My Virtue Medals")} ({localizedBadges.filter((b) => stars >= b.minStars).length}/{localizedBadges.length})
              </span>
              <span className="text-xs text-slate-500">
                {t("Yıldız topladıkça yeni madalyalar açılır", "Collect stars to unlock new medals!")}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {localizedBadges.map((badge) => {
                const unlocked = stars >= badge.minStars;
                return (
                  <div
                    key={badge.id}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      unlocked
                        ? "bg-white dark:bg-slate-800 border-[#B4833E] shadow-2xs"
                        : "bg-slate-100/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 opacity-60"
                    }`}
                    title={badge.desc}
                  >
                    <div className="text-2xl mb-1">{badge.emoji}</div>
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                      {badge.title}
                    </div>
                    <div className="text-xs text-[#9A6B28] dark:text-amber-400 font-medium">
                      {unlocked ? t("✓ Kazanıldı", "✓ Earned") : `${badge.minStars} ⭐`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        </details><button className="kids-passport-link text-link" onClick={()=>openKidsTab('berat')}><Award size={18}/>{t('Pasaportum ve kazandıklarım','My passport and achievements')}</button></section>}


      {/* =================================================================
          SEKME 1: RESİMLİ SİYER KISSALARI & ODAKLI HİKAYE SAHNESİ (12 KISSA)
         ================================================================= */}
      {activeKidsTab === 'kissalar' && (!storyOpen ? <section className="kids-story-library">
        <header className="kids-section-cover cover-kissalar"><div><span className="kids-eyebrow">{t('KISSA BAHÇESİ','THE STORY GARDEN')}</span><h1>{t('Bir hikâye, bin güzel duygu.','A story full of wonderful feelings.')}</h1><p>{t('Bir kıssa seç. İstersen oku, istersen gözlerini kapatıp dinle.','Choose a story. Read along or close your eyes and listen.')}</p></div><KidsActivityArt kind="kissalar"/></header>
        <label className="quiet-filter">{t('Yaş grubu','Age group')}<select value={ageFilter} onChange={e=>setAgeFilter(e.target.value)}>{['Tümü','4-6 Yaş','7-12 Yaş'].map(age=><option key={age} value={age}>{isEn?enKidsAgeMap[age]||age:age}</option>)}</select></label>
        <div className="kids-story-list">{visibleStories.map((st,i)=><button className={`story-tile story-color-${i%4}`} key={st.id} onClick={()=>{setSelectedStoryId(st.id);setStoryOpen(true);window.scrollTo({top:0,behavior:'instant'});}}><span className="story-tile-art" aria-hidden="true"><span className="story-tile-orbit"/><span className="story-emoji">{st.emoji||'📖'}</span><Sparkles size={21}/></span><span className="story-tile-copy"><small>{st.category}</small><strong>{st.title}</strong><span className="story-tile-meta"><span>{isEn?enKidsAgeMap[st.ageGroup]||st.ageGroup:st.ageGroup}</span>{readStories.includes(st.id)?<span><Check size={15}/>{t('Okundu','Read')}</span>:<span><Headphones size={15}/>{t('Dinle','Listen')}</span>}</span></span></button>)}</div>
      </section> : <article className="focused-reader kids-story-reader">
        <header className="reader-heading"><span className="story-reader-sticker" aria-hidden="true">{featuredStory.emoji||'📖'}</span><span className="eyebrow">{featuredStory.category}</span><h1>{featuredStory.title}</h1><div className="reader-controls"><button className="audio-button" aria-pressed={speakingId===featuredStory.id} onClick={()=>handleSpeak(featuredStory)}>{speakingId===featuredStory.id?<VolumeX size={18}/>:<Volume2 size={18}/>}<span>{speakingId===featuredStory.id?t('Durdur','Stop'):t('Dinle','Listen')}</span></button><details className="reader-more"><summary aria-label={t('Diğer dinleme seçenekleri','More listening options')}>···</summary><div className="reader-more-menu"><button onClick={e=>{e.currentTarget.closest('details').open=false;toggleRadioMode();}}>{isRadioMode?t('Sıralı dinlemeyi durdur','Stop story radio'):t('Tüm kıssaları sırayla dinle','Play all stories in order')}</button></div></details></div>{isRadioMode&&<p className="read-status">{t('Kıssalar sırayla çalıyor','Playing stories in order')}</p>}</header>
        <div className="reader-prose"><p>{featuredStory.story}</p><section className="story-lesson"><h2>{t('Bu kıssadan öğrendiğim','What I learned')}</h2><p>{featuredStory.lesson}</p></section>{featuredStory.actionTip&&<section className="story-your-turn"><h2>{t('Şimdi sıra sende','Your turn')}</h2><p>{featuredStory.actionTip}</p></section>}{featuredStory.familyQuestion&&<section className="story-family-talk"><h2>{t('Ailemle konuşalım','Let’s talk together')}</h2><p>{featuredStory.familyQuestion}</p></section>}{featuredStory.didYouKnow&&<details className="reader-extra"><summary>{t('Biliyor muydun?','Did you know?')}</summary><p>{featuredStory.didYouKnow}</p></details>}</div>
        <button className="story-complete text-link" disabled={readStories.includes(featuredStory.id)} onClick={()=>finishStory(featuredStory.id)}>{readStories.includes(featuredStory.id)?t('Tamamlandı · 10 yıldız','Completed · 10 stars'):t('Okudum / dinledim · 10 yıldız kazan','I read / listened · earn 10 stars')}</button>
        <nav className="reader-pagination" aria-label={t('Diğer kıssalar','Other stories')}><button onClick={()=>handleStepStory(-1)}>{t('Önceki kıssa','Previous story')}</button><button onClick={()=>handleStepStory(1)}>{t('Sonraki kıssa','Next story')}</button></nav>
      </article>)}

      {/* =================================================================
          SEKME 2: GÜNLÜK İYİLİK GÖREVLERİM & 30 GÜNLÜK TAKVİM
         ================================================================= */}
      {activeKidsTab === 'gorevler' && <KidsMissions tasks={localizedTasks} calendar={localizedCalendar} completed={completedTasks} days={calendarDoneDays} onTask={toggleTask} onDay={toggleCalendarDay}/>}

      {/* =================================================================
          SEKME 3: GENÇ SAHABE KAHRAMANLARI & RESİMLİ KAVRAM KARTLARI
         ================================================================= */}
      {activeKidsTab === "kahramanlar" && (
        <div className="space-y-8">
          <div className="space-y-4">
            <div>
              <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {t("Peygamberimizin Yanında Yetişen Çocuk ve Genç Kahramanlar", "Young Companion Heroes Raised Beside the Prophet ﷺ")}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t("Çocuk yaşta cesaretleri, dürüstlükleri ve ilim sevgileriyle örnek olan genç sahabeler.", "Inspiring young companions famous for bravery, honesty, and love of learning.")}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {localizedYoungSahabes.map((ys) => (
                <div
                  key={ys.id}
                  className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-[#FAF9F6] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-2xl shrink-0">
                        {ys.emoji}
                      </div>
                      <div>
                        <span className="text-xs font-bold text-[#9A6B28] dark:text-amber-400 block">{ys.virtue}</span>
                        <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">{ys.name}</h4>
                        <span className="text-xs text-slate-500">{ys.ageTitle}</span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{ys.story}</p>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-800/60 border-l-4 border-[#0B4F3F] p-3 rounded-r-lg text-xs text-slate-700 dark:text-slate-200">
                    <span className="font-bold text-[#0B4F3F] dark:text-emerald-400 block mb-0.5">
                      {t("Ondan Öğrendiğim İlke:", "Lesson I Learned:")}
                    </span>
                    {ys.quote}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {t("Resimli Siyer ve Güzel Ahlak Sözlüğüm", "My Illustrated Good Character Dictionary")}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t("Kıssalarda geçen güzel kelimelerin anlamları ve günlük hayatımızdaki örnekleri.", "Beautiful words from Islamic stories and how we live them every day.")}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {localizedGlossary.map((c, idx) => (
                <div
                  key={idx}
                  className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-3xl">{c.emoji}</span>
                      <span className="text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2.5 py-0.5 rounded-full">
                        {c.subtitle || t("Kavram", "Word")}
                      </span>
                    </div>
                    <h4 className="text-base font-bold text-[#0B4F3F] dark:text-emerald-400">{c.term}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{c.meaning}</p>
                  </div>

                  {c.example && (
                    <div className="bg-[#FAF9F6] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 rounded-lg p-2.5 text-xs text-slate-700 dark:text-slate-300 italic">
                      "{c.example}"
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================
          SEKME 4: SEN OLSAYDIN NE YAPARDIN?, EŞLEŞTİRME & BİLMECELER
         ================================================================= */}
      {activeKidsTab === 'senaryolar' && <ScenarioGame scenarios={localizedScenarios} solved={solvedScenarios} onAward={id=>awardGame('scenarios',id,15,setSolvedScenarios)}/>}
      {activeKidsTab === 'eslestirme' && <MatchingGame pairs={localizedMatching} earned={matchedIds} onAward={id=>awardGame('matching',id,10,setMatchedIds)}/>}
      {activeKidsTab === 'bilmeceler' && <RiddleGame riddles={localizedRiddles} solved={solvedRiddles} onAward={id=>awardGame('riddles',id,10,setSolvedRiddles)}/>}

      {/* =================================================================
          SEKME 5: SÜNNET PASAPORTUM & İSME ÖZEL GÜZEL AHLAK BERATI
         ================================================================= */}
      {activeKidsTab === "berat" && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#0B4F3F] dark:text-emerald-400 block">
                  {t("Sünnet ve Kıssa Pasaportu", "Sunnah & Story Passport")}
                </span>
                <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {t("🛂 Benim Sünnet ve Kıssa Pasaportum", "🛂 My Sunnah & Story Stamp Passport")}
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t(
                    "Tamamladığın her siyer kıssası ve iyilik görevi için pasaportuna özel sünnet damgası basılır!",
                    "Every story you complete stamps your personal Sunnah Passport!"
                  )}
                </p>
              </div>
              <span className="text-xs font-bold bg-emerald-50 dark:bg-emerald-950 text-[#0B4F3F] dark:text-emerald-300 px-3.5 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800">
                {t("Basılan Damga:", "Stamps:")} {readStories.length + completedTasks.length} / {localizedStories.length + localizedTasks.length}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {localizedStories.map((st, i) => {
                const stamped = readStories.includes(st.id);
                return (
                  <div
                    key={st.id}
                    className={`p-3 rounded-xl border text-center space-y-1 transition-all ${
                      stamped
                        ? "bg-emerald-50/70 dark:bg-emerald-950/40 border-2 border-[#0B4F3F]"
                        : "bg-slate-50 dark:bg-slate-800/40 border-dashed border-slate-300 dark:border-slate-700 opacity-60"
                    }`}
                  >
                    <div className="text-xl">{st.emoji}</div>
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-100 line-clamp-1">
                      {i + 1}. {st.title}
                    </div>
                    <div
                      className={`text-xs font-extrabold px-2 py-0.5 rounded-full inline-block ${
                        stamped
                          ? "bg-[#0B4F3F] text-white"
                          : "bg-slate-200 dark:bg-slate-700 text-slate-500"
                      }`}
                    >
                      {stamped ? t("★ DAMGALANDI", "★ STAMPED") : t("Bekliyor", "Waiting")}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#9A6B28] dark:text-amber-400 block mb-1">
                  {t("Çocuk Portalı Başarı Belgesi", "Kids Portal Award Certificate")}
                </span>
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  {t("İsme Özel Güzel Ahlak ve Sünnet Beratı", "Personalized Good Character Certificate")}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {t(
                    "Adını aşağıya yazarak kazandığın yıldızları, İyilik Ağacı seviyeni ve madalyalarını içeren beratını hemen indirebilirsin!",
                    "Type your name below to create and download your personalized certificate with your stars and medals!"
                  )}
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                  {t("Beratta Yazacak Adın Soyadın:", "Your Name on the Certificate:")}
                </label>
                <input
                  type="text"
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  placeholder={t("Örn: Zeynep Ersoy", "e.g., Maryam / Yusuf")}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#0B4F3F]"
                />
              </div>

              <button
                onClick={downloadKidBerat}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#0B4F3F] hover:bg-[#08382C] text-white py-3.5 rounded-xl text-xs font-bold shadow-xs transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>{t("Güzel Ahlak Beratımı İndir (PNG)", "Download My Certificate (PNG)")}</span>
              </button>
            </div>

            <div className="lg:col-span-7 bg-slate-100 dark:bg-slate-800 rounded-xl p-4 flex items-center justify-center">
              <canvas
                ref={beratCanvasRef}
                className="w-full max-w-lg h-auto rounded-lg shadow-md border border-slate-200 dark:border-slate-700"
              />
            </div>
          </div>
        </div>
      )}

      {/* =================================================================
          SEKME 6: ÇOCUKLAR İÇİN 32 FARZ ÖĞRENME & SORU-CEVAP ATÖLYESİ
         ================================================================= */}
      {activeKidsTab === "32farz" && (
        <KidsThirtyTwoFards
          onBack={()=>openKidsTab('ogren')}
          onAwardStars={(delta) => setStars((s) => Math.max(0, s + delta))}
        />
      )}
    </div>
  );
}
