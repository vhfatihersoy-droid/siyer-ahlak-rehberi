import { ToolPageHeader } from './components/CollectionArtwork';
import { isNative } from './services/platform';
import { PortalShell } from './components/PortalShell';
import { PortalHome } from './components/PortalHome';
import { useDailyJourney } from './services/useDailyJourney';
import { resolvePlan } from './data/dailyJourney';
import { ExploreLibrary, ReadingCollection, PersonalLibrary } from './components/ReadingLibrary';
import { buildReadingCatalog, legacyCollection, readerRoute, learningTools } from './data/readingCatalog';
import { parsePortalRoute, portalRouteHash } from './data/portalNavigation';
import { presentQuranVerse, presentSocialRole, presentPropheticLetter, moodSpeech } from './data/contentPresentation';
import { filterPortalSearch } from './data/portalSearch';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  BookOpen, Heart, Compass, Clock, Calendar, CheckCircle2, Search,
  Sparkles, ShieldCheck, Users, Award, Moon, Sun, Download,
  Image, Volume2, VolumeX, Check, Trash2, ChevronRight, ChevronLeft,
  AlertCircle, Upload, Printer, Bookmark, MapPin, Globe, X
} from 'lucide-react';

import {
  dailySunnahList,
  moodsData,
  thematicData,
  contemporaryIssuesData,
  chronologyData,
  glossaryAndSahabeData,
  semailAndSpecialData,
  defaultHabits,
  weekDays,
  crossReferencesMap,
  quranPropheticMoralsData,
  esmaiNebiData,
  socialRolesSunnahData,
  propheticLettersData
} from './data/siyerData';

import {
  safeStorage,
  speakTurkish,
  stopSpeaking,
  exportUserData,
  printReflectionJournal,
  printTopicHandout
} from './services/storageService';

import { GlossaryText, CitationFooter, PersonalReflectionNote } from './components/SharedUI';
import { QuoteCardModal } from './components/QuoteCardModal';
const KidsModeView = React.lazy(() => import('./components/KidsModeView').then(module => ({ default: module.KidsModeView })));
const DiscoverIslamView = React.lazy(() => import('./components/DiscoverIslamView').then(module => ({ default: module.DiscoverIslamView })));
import { PortalLogo } from './components/PortalLogo';
import { PrayerTimesDashboard } from './components/PrayerTimesSection';
import { CITIES_LIST, getNextPrayerStatus } from './services/prayerTimesService';
import { LanguageProvider, useLanguage, localizeItem } from './services/i18n';
import {
  enSunnahMap,
  enMoodsMap,
  enThematicMap,
  enThematicCategoryMap,
  enContemporaryMap,
  enSemailMap,
  enHabitsMap,
  enSahabeGroupMap,
  enPrayerNamesMap
} from './data/englishContent';
import {
  HilyeSerifBoard,
  AdultVakaSection,
  PropheticPrayersSection,
  FortyHadithSection,
  UniversalDeclarationsSection,
  WeeklyCurriculumSection,
  CorporateQuizAndCertificateSection,
  FivePrayerAnchorsSection,
  QuranAndEsmaiNebiSection,
  SocialRolesSunnahSection,
  MoralBalanceAndRemediesSection
} from './components/DesignInnovations';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F6F8] flex items-center justify-center p-6">
          <div className="bg-white rounded-xl p-8 max-w-md text-center border border-slate-200 shadow-md">
            <AlertCircle className="w-10 h-10 text-[#0B4F3F] mx-auto mb-3" />
            <h2 className="text-lg font-bold text-slate-900 mb-2">Sayfa Yenileniyor</h2>
            <p className="text-sm text-slate-600 mb-4">Geçici bir görüntüleme sorunu oluştu.</p>
            <button
              onClick={() => this.setState({ hasError: false })}
              className="bg-[#0B4F3F] text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-[#08382C]"
            >
              Tekrar Dene
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function MainApp() {
  const { lang, setLang, isEn, t } = useLanguage();
  const journey = useDailyJourney();
  const [initialRoute] = useState(() => parsePortalRoute(window.location.hash));
  const [readerCollection, setReaderCollection] = useState(initialRoute.tab === 'okuma' ? initialRoute.view : 'sunnet');
  const [readerItem, setReaderItem] = useState(initialRoute.item || '');
  const readingCatalog = useMemo(() => buildReadingCatalog(lang), [lang]);
  const [isKidsMode, setIsKidsMode] = useState(initialRoute.mode === "kids");
  const [isDiscoverMode, setIsDiscoverMode] = useState(initialRoute.mode === "discover");
  const [readingTheme, setReadingTheme] = useState(() => safeStorage.get("siyer_reading_theme", "light"));
  const isDarkMode = readingTheme === "dark";
  const isSepiaMode = readingTheme === "sepia";
  const [currentTab, setCurrentTab] = useState(initialRoute.tab);
  const [searchQuery, setSearchQuery] = useState("");
  const [lastVisited, setLastVisited] = useState(() => safeStorage.get("siyer_last_visited", null));

  // Alt bölüm filtreleri
  const [sunnetSubView, setSunnetSubView] = useState(initialRoute.tab === "gunun-sunneti" ? initialRoute.view || "sunnet" : "sunnet");
  const [selectedMoodId, setSelectedMoodId] = useState(moodsData[0].id);
  const [ahlakSubView, setAhlakSubView] = useState(initialRoute.tab === "ahlak-meseleler" ? initialRoute.view || "tematik" : "tematik");
  const [thematicCategory, setThematicCategory] = useState("Tümü");
  const [sahabeGroupFilter, setSahabeGroupFilter] = useState("Tümü");
  const [sahabeSearch, setSahabeSearch] = useState("");
  const [selectedSahabeKey, setSelectedSahabeKey] = useState(null);
  const [semailSubView, setSemailSubView] = useState(initialRoute.tab === "semail-siyer" ? initialRoute.view || "semail" : "semail");
  const [chronoPeriodFilter, setChronoPeriodFilter] = useState("Tümü");
  const [muhasebeSubView, setMuhasebeSubView] = useState(initialRoute.tab === "muhasebe" ? initialRoute.view || "cetele" : "cetele");
  const [fontScale, setFontScale] = useState(() => safeStorage.get("siyer_font_scale", "normal"));
  const [cardModalData, setCardModalData] = useState(null);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isCmdKOpen, setIsCmdKOpen] = useState(false);
  const [cmdKQuery, setCmdKQuery] = useState("");
  const [showAppearanceMenu, setShowAppearanceMenu] = useState(false);
  const [selectedCity, setSelectedCity] = useState(() => safeStorage.get("siyer_prayer_city", CITIES_LIST[0]));
  const [now, setNow] = useState(() => new Date());

  const routeView = currentTab === 'okuma' ? readerCollection : currentTab === 'gunun-sunneti' ? sunnetSubView : currentTab === 'ahlak-meseleler' ? ahlakSubView : currentTab === 'semail-siyer' ? semailSubView : currentTab === 'muhasebe' ? muhasebeSubView : '';
  const currentRoute = { tab: currentTab, mode: isKidsMode ? 'kids' : isDiscoverMode ? 'discover' : 'adult', view: routeView, ...(currentTab === 'okuma' && readerItem ? {item: readerItem} : {}) };
  const activeCollection = readingCatalog.find(c => c.id === (currentTab === 'okuma' ? readerCollection : legacyCollection(currentRoute)));
  const navigatePortal = ({ tab = 'ana-sayfa', mode = 'adult', view = '', item = '' }) => {
    const target = parsePortalRoute(portalRouteHash({ tab, mode, view, item }));
    setIsKidsMode(target.mode === 'kids'); setIsDiscoverMode(target.mode === 'discover');
    setCurrentTab(target.tab);
    setReaderItem(target.item || '');
    if (target.tab === 'okuma') setReaderCollection(target.view);
    if (target.tab === 'gunun-sunneti') setSunnetSubView(target.view);
    if (target.tab === 'ahlak-meseleler') setAhlakSubView(target.view);
    if (target.tab === 'semail-siyer') setSemailSubView(target.view);
    if (target.tab === 'muhasebe') setMuhasebeSubView(target.view);
    setIsCmdKOpen(false); setSearchQuery(''); stopSpeaking();
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const resumeReading = () => {
    if (!lastVisited) return navigatePortal({ tab: 'kitapligim' });
    navigatePortal({ tab: lastVisited.tab, view: lastVisited.subView, item: lastVisited.item || '' });
    if (lastVisited.tab === 'sahabeler' && lastVisited.filterVal) setSahabeSearch(lastVisited.filterVal);
  };
  useEffect(() => {
    const onHashChange = () => navigatePortal(parsePortalRoute(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  useEffect(() => {
    const next = portalRouteHash(currentRoute);
    if (window.location.hash !== next) window.history[window.location.hash ? 'pushState' : 'replaceState'](null, '', next);
    stopSpeaking();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [currentTab, isKidsMode, isDiscoverMode, routeView, readerItem]);
  useEffect(() => { safeStorage.set('siyer_font_scale', fontScale); }, [fontScale]);
  useEffect(() => {
    if (!isCmdKOpen) return;
    const oldOverflow = document.body.style.overflow;
    const previous = document.activeElement;
    document.body.style.overflow = 'hidden';
    const trap = event => {
      if (event.key !== 'Tab') return;
      const nodes = [...document.querySelectorAll('[data-search-dialog] button, [data-search-dialog] input')].filter(x => x.getClientRects().length);
      const first = nodes[0], last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', trap);
    return () => { document.body.style.overflow = oldOverflow; document.removeEventListener('keydown', trap); previous?.focus(); };
  }, [isCmdKOpen]);

  useEffect(() => {
    safeStorage.set("siyer_prayer_city", selectedCity);
  }, [selectedCity]);

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const prayerStatus = useMemo(
    () => getNextPrayerStatus(now, selectedCity.lat, selectedCity.lng, selectedCity.tz),
    [now, selectedCity]
  );

  const openPrayerTimesView = () => {
    setIsKidsMode(false);
    setIsDiscoverMode(false);
    setCurrentTab("gunun-sunneti");
    setSunnetSubView("vakitler");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCmdKOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setIsCmdKOpen(false);
        setShowAppearanceMenu(false);
        setSelectedSahabeKey(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!isNative) return;
    let listener;
    let disposed = false;
    import('@capacitor/app').then(async ({ App }) => {
      listener = await App.addListener('backButton', () => {
        if (cardModalData) setCardModalData(null);
        else if (selectedSahabeKey) setSelectedSahabeKey(null);
        else if (isCmdKOpen) setIsCmdKOpen(false);
        else if (showAppearanceMenu) setShowAppearanceMenu(false);
        else if (!window.dispatchEvent(new Event('siyer-navigation-back', { cancelable: true }))) { /* navigation handled the back action */ }
        else if (isKidsMode) setIsKidsMode(false);
        else if (isDiscoverMode) setIsDiscoverMode(false);
        else if (currentTab === 'okuma' && readerItem) setReaderItem('');
        else if (currentTab === 'okuma') setCurrentTab('kutuphane');
        else if (currentTab !== 'ana-sayfa') {
          setCurrentTab('ana-sayfa');
        } else App.minimizeApp();
      });
      if (disposed) listener.remove();
    });
    return () => { disposed = true; listener?.remove(); };
  }, [cardModalData, selectedSahabeKey, isCmdKOpen, showAppearanceMenu, isKidsMode, isDiscoverMode, currentTab, sunnetSubView, readerItem]);

  useEffect(() => {
    window.addEventListener('siyer-background', stopSpeaking);
    return () => window.removeEventListener('siyer-background', stopSpeaking);
  }, []);

  const [sunnahIndex, setSunnahIndex] = useState(() => {
    const dayOfMonth = new Date().getDate();
    return dayOfMonth % dailySunnahList.length;
  });
  const [speakingSunnah, setSpeakingSunnah] = useState(false);

  const [favorites, setFavorites] = useState(() => safeStorage.get("siyer_favorites", []));
  const [completedItems, setCompletedItems] = useState(() => safeStorage.get("siyer_completed", []));
  const [notes, setNotes] = useState(() => safeStorage.get("siyer_notes", {}));
  const [habitLogs, setHabitLogs] = useState(() => safeStorage.get("siyer_habits", {}));
  const fileInputRef = useRef(null);

  const rawSunnah = dailySunnahList[sunnahIndex] || dailySunnahList[0];
  const currentSunnah = localizeItem(rawSunnah, enSunnahMap, lang);
  const rawMood = moodsData.find((m) => m.id === selectedMoodId) || moodsData[0];
  const activeMood = localizeItem(rawMood, enMoodsMap, lang);

  useEffect(() => {
    safeStorage.set("siyer_reading_theme", readingTheme);
  }, [readingTheme]);

  useEffect(() => {
    safeStorage.set("siyer_last_visited", lastVisited);
  }, [lastVisited]);

  const recordVisit = (title, tab, subView = "", filterVal = "") => {
    setLastVisited({ title, tab, subView, filterVal });
  };

  const handleCrossReferenceClick = (termKey) => {
    const entry = glossaryAndSahabeData[termKey];
    if (!entry || entry.type !== "Sahabe Profili") return;
    setSahabeGroupFilter("Tümü");
    setCurrentTab("sahabeler");
    setSelectedSahabeKey(termKey);
    recordVisit(entry.title, "sahabeler", "", termKey);
  };

  useEffect(() => {
    safeStorage.set("siyer_favorites", favorites);
  }, [favorites]);

  useEffect(() => {
    safeStorage.set("siyer_completed", completedItems);
  }, [completedItems]);

  useEffect(() => {
    safeStorage.set("siyer_notes", notes);
  }, [notes]);

  useEffect(() => {
    safeStorage.set("siyer_habits", habitLogs);
  }, [habitLogs]);

  const toggleFavorite = (id) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleComplete = (id) => {
    setCompletedItems((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSaveNote = (id, text) => {
    setNotes((prev) => {
      const updated = { ...prev };
      if (!text) delete updated[id];
      else updated[id] = text;
      return updated;
    });
  };

  const toggleHabitDay = (habitId, day) => {
    const key = `${habitId}-${day}`;
    setHabitLogs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        journey.importJourney(parsed);
        if (Array.isArray(parsed.favorites)) setFavorites(parsed.favorites);
        if (Array.isArray(parsed.completed)) setCompletedItems(parsed.completed);
        if (parsed.notes && typeof parsed.notes === "object") setNotes(parsed.notes);
        if (parsed.habits && typeof parsed.habits === "object") setHabitLogs(parsed.habits);
      } catch {
        alert("Yedek dosyası okunamadı. Lütfen geçerli bir JSON dosyası seçin.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleToggleSunnahSpeak = () => {
    if (speakingSunnah) {
      stopSpeaking();
      setSpeakingSunnah(false);
    } else {
      setSpeakingSunnah(true);
      speakTurkish(
        `${currentSunnah.title}. ${currentSunnah.translation}. ${currentSunnah.description} Günlük hayata tatbik: ${currentSunnah.application}`,
        () => setSpeakingSunnah(false)
      );
    }
  };

  const totalTrackable =
    dailySunnahList.length + thematicData.length + contemporaryIssuesData.length;
  const progressPercent = Math.min(100, Math.round((completedItems.length / totalTrackable) * 100));

  const habitTotalSlots = defaultHabits.length * weekDays.length;
  const habitCheckedCount = Object.values(habitLogs).filter(Boolean).length;
  const habitScore = Math.round((habitCheckedCount / habitTotalSlots) * 100);

  const allItemsMap = useMemo(() => {
    const map = {};
    dailySunnahList.forEach((s) => (map[s.id] = s.title));
    moodsData.forEach((m) => (map[m.id] = m.title));
    thematicData.forEach((t) => (map[t.id] = t.title));
    contemporaryIssuesData.forEach((c) => (map[c.id] = c.title));
    semailAndSpecialData.forEach((s) => (map[s.id] = s.title));
    Object.entries(glossaryAndSahabeData).forEach(([key, item]) => (map[key] = item.title));
    return map;
  }, []);

  const allSahabesList = useMemo(
    () => Object.entries(glossaryAndSahabeData).filter(([, item]) => item.type === "Sahabe Profili"),
    []
  );

  const sahabeGroups = useMemo(() => {
    const groupKeys = [
      "Hulefâ-yi Râşidîn",
      "Ehl-i Beyt & Annelerimiz",
      "Aşere-i Mübeşşere",
      "İlim & Suffe Ashâbı",
      "Ensar & Fedakârlık Öncüleri"
    ];
    return [
      { key: "Tümü", label: isEn ? "All Companions" : "Tüm Sahabeler", count: allSahabesList.length },
      ...groupKeys.map((g) => ({
        key: g,
        label: isEn ? enSahabeGroupMap[g] || g : g,
        count: allSahabesList.filter(([, item]) => item.group === g).length
      }))
    ];
  }, [allSahabesList, isEn]);

  const globalSearchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results = [];

    dailySunnahList.forEach((s, idx) => {
      if (s.title.toLowerCase().includes(q) || s.description.toLowerCase().includes(q) || s.translation.toLowerCase().includes(q)) {
        results.push({
          id: s.id,
          badge: "Günün Sünneti",
          title: s.title,
          snippet: s.translation,
          source: s.source,
          onSelect: () => {
            setSunnahIndex(idx);
            setCurrentTab("gunun-sunneti");
            setSearchQuery("");
          }
        });
      }
    });

    moodsData.forEach((m) => {
      if (m.name.toLowerCase().includes(q) || m.title.toLowerCase().includes(q) || m.content.toLowerCase().includes(q)) {
        results.push({
          id: m.id,
          badge: `Rehberlik • ${m.name}`,
          title: m.title,
          snippet: m.content,
          source: m.source,
          onSelect: () => {
            setSelectedMoodId(m.id);
            setCurrentTab("gunun-sunneti");
            setSearchQuery("");
          }
        });
      }
    });

    thematicData.forEach((t) => {
      if (t.title.toLowerCase().includes(q) || t.text.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)) {
        results.push({
          id: t.id,
          badge: `Ahlak İlkeleri • ${t.category}`,
          title: t.title,
          snippet: t.text,
          source: t.source,
          onSelect: () => {
            setAhlakSubView("tematik");
            setThematicCategory("Tümü");
            setCurrentTab("ahlak-meseleler");
            setSearchQuery("");
          }
        });
      }
    });

    contemporaryIssuesData.forEach((c) => {
      if (c.title.toLowerCase().includes(q) || c.propheticApproach.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q)) {
        results.push({
          id: c.id,
          badge: `Çağdaş Meseleler • ${c.tag}`,
          title: c.title,
          snippet: c.propheticApproach,
          source: c.source,
          onSelect: () => {
            setAhlakSubView("cagdas");
            setCurrentTab("ahlak-meseleler");
            setSearchQuery("");
          }
        });
      }
    });

    Object.entries(glossaryAndSahabeData).forEach(([key, item]) => {
      if (item.type !== "Sahabe Profili") return;
      if (item.title.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q) || item.badge.toLowerCase().includes(q)) {
        results.push({
          id: key,
          badge: `${item.type}`,
          title: item.title,
          snippet: item.desc,
          source: item.source,
          onSelect: () => {
            setSahabeGroupFilter("Tümü");
            setSahabeSearch(key);
            setCurrentTab("sahabeler");
            setSearchQuery("");
          }
        });
      }
    });

    semailAndSpecialData.forEach((s) => {
      if (s.title.toLowerCase().includes(q) || s.content.toLowerCase().includes(q)) {
        results.push({
          id: s.id,
          badge: `${s.category}`,
          title: s.title,
          snippet: s.content,
          source: s.source,
          onSelect: () => {
            setSemailSubView("semail");
            setCurrentTab("semail-siyer");
            setSearchQuery("");
          }
        });
      }
    });

    quranPropheticMoralsData.map(presentQuranVerse).forEach((ay) => {
      if (ay.title.toLowerCase().includes(q) || ay.translation.toLowerCase().includes(q) || ay.surah.toLowerCase().includes(q)) {
        results.push({
          id: ay.id,
          badge: `Kur'an'da Ahlak • ${ay.surah}`,
          title: ay.title,
          snippet: ay.translation,
          source: ay.source,
          onSelect: () => {
            setSunnetSubView("kuran-esma");
            setCurrentTab("gunun-sunneti");
            setSearchQuery("");
          }
        });
      }
    });

    esmaiNebiData.forEach((es) => {
      if (es.name.toLowerCase().includes(q) || es.meaning.toLowerCase().includes(q) || es.reflection.toLowerCase().includes(q)) {
        results.push({
          id: es.id,
          badge: "Esmâ-i Nebî",
          title: `${es.name} (${es.meaning})`,
          snippet: es.reflection,
          source: es.reference,
          onSelect: () => {
            setSunnetSubView("kuran-esma");
            setCurrentTab("gunun-sunneti");
            setSearchQuery("");
          }
        });
      }
    });

    socialRolesSunnahData.map(presentSocialRole).forEach((rl) => {
      if (rl.role.toLowerCase().includes(q) || rl.hadith.toLowerCase().includes(q) || rl.sahabeModel.toLowerCase().includes(q)) {
        results.push({
          id: rl.id,
          badge: `Sosyal Rol • ${rl.badge}`,
          title: rl.role,
          snippet: rl.hadith,
          source: rl.source,
          onSelect: () => {
            setAhlakSubView("roller");
            setCurrentTab("ahlak-meseleler");
            setSearchQuery("");
          }
        });
      }
    });

    propheticLettersData.map(presentPropheticLetter).forEach((lt) => {
      if (lt.title.toLowerCase().includes(q) || lt.excerpt.toLowerCase().includes(q) || lt.recipient.toLowerCase().includes(q)) {
        results.push({
          id: lt.id,
          badge: `Nebevî Vesika • ${lt.year}`,
          title: lt.title,
          snippet: lt.excerpt,
          source: lt.source,
          onSelect: () => {
            setSemailSubView("beyanname");
            setCurrentTab("semail-siyer");
            setSearchQuery("");
          }
        });
      }
    });

    return results;
  }, [searchQuery]);

  const cmdKQuickActions = useMemo(() => {
    const entries = readingCatalog.flatMap(c => c.items.map(item => ({ id: `${c.id}/${item.id}`, title:item.title, group:c.title, sub:item.quote || String(item.body[0]?.text || ''), run:()=>navigatePortal(readerRoute(c.id,item.id)) })));
    const tools = learningTools.map(tool=>({id:tool.id,title:tool.title[isEn?1:0],group:t('Günlük hayat ve çalışmalar','Everyday life and study'),sub:'',run:()=>navigatePortal(tool.route)}));
    const matches = filterPortalSearch([...entries,...tools],cmdKQuery);
    return cmdKQuery.trim() ? matches : matches.slice(0,8);
  }, [cmdKQuery,readingCatalog,isEn]);

  return (
    <div className={isDarkMode ? "dark" : ""}>
      <div
        className={`portal-app theme-${readingTheme} min-h-screen font-sans transition-colors ${
          isDarkMode
            ? "bg-slate-950 text-slate-100"
            : isSepiaMode
            ? "bg-[#F2ECE1] text-[#2C241B]"
            : "bg-[#F5F6F8] text-slate-800"
        }`}
      >
        <PortalShell route={currentRoute} onNavigate={navigatePortal} onSearch={() => setIsCmdKOpen(true)} readingTheme={readingTheme} onTheme={setReadingTheme} fontScale={fontScale} onFontScale={setFontScale} focusMode={isFocusMode} onFocusMode={setIsFocusMode} progress={progressPercent} favorites={favorites.length} city={selectedCity} lastVisited={lastVisited} onResume={resumeReading} now={now}>
        <React.Suspense fallback={<div className="portal-loading" role="status"><BookOpen size={25}/><p>{t("Bölüm yükleniyor…", "Loading your section…")}</p></div>}>
        {isDiscoverMode ? (
          <DiscoverIslamView onOpenCard={(card) => setCardModalData(card)} />
        ) : isKidsMode ? (
          <KidsModeView />
        ) : currentTab === 'ana-sayfa' ? (
          <PortalHome journey={journey} onSearch={() => setIsCmdKOpen(true)} catalog={readingCatalog} onNavigate={navigatePortal} sunnah={currentSunnah} favorites={favorites} completed={completedItems} notesCount={Object.keys(notes).length} onFavorite={toggleFavorite} onComplete={toggleComplete} onOpenCard={setCardModalData} prayerStatus={prayerStatus} city={selectedCity} lastVisited={lastVisited} onResume={resumeReading} now={now}/>
        ) : currentTab === 'kutuphane' ? (
          <ExploreLibrary catalog={readingCatalog} onNavigate={navigatePortal}/>
        ) : currentTab === 'kitapligim' ? (
          <PersonalLibrary journey={journey} catalog={readingCatalog} favorites={favorites} notes={notes} completed={completedItems} lastVisited={lastVisited} onResume={resumeReading} onNavigate={navigatePortal}/>
        ) : activeCollection ? (
          <ReadingCollection plan={resolvePlan(readingCatalog, journey.activePlanId, completedItems)} collection={activeCollection} itemId={readerItem} onNavigate={navigatePortal} onVisit={(item,collection)=>setLastVisited({title:item.title,tab:'okuma',subView:collection.id,item:item.id})} favorites={favorites} completed={completedItems} notes={notes} onFavorite={toggleFavorite} onComplete={toggleComplete} onSaveNote={handleSaveNote} onOpenCard={setCardModalData}/>
        ) : (
          <div
            className={`portal-tool-page reading-content ${
              isFocusMode ? "max-w-4xl" : "max-w-7xl"
            } mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 transition-all ${
              fontScale === "large" ? "text-base" : fontScale === "xlarge" ? "text-lg" : ""
            }`}
          >
            <ToolPageHeader tool={learningTools.find(tool=>tool.route.tab===currentTab&&tool.route.view===routeView)} onBack={()=>navigatePortal({tab:currentTab==='muhasebe'?'kitapligim':'kutuphane'})} backLabel={currentTab==='muhasebe'?t('Kitaplığıma dön','Back to my library'):t('Keşfet’e dön','Back to Explore')}/>

            {isFocusMode && (
              <div className="bg-amber-50/90 dark:bg-slate-900 border border-[#B4833E]/40 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#0B4F3F] dark:text-emerald-400">
                  📖 Odaklanmış Kitap Okuma Modu aktif • Göz yormayan daraltılmış sütun genişliğiyle okuyorsunuz.
                </span>
                <button
                  onClick={() => setIsFocusMode(false)}
                  className="font-bold text-[#9A6B28] dark:text-amber-300 hover:underline"
                >
                  Normal Görünüme Dön
                </button>
              </div>
            )}
            {/* GLOBAL ARAMA SONUÇ PANELİ */}
            {searchQuery.trim() !== "" && (
              <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-300 dark:border-slate-700 shadow-md space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      "{searchQuery}" Arama Sonuçları ({globalSearchResults.length})
                    </h2>
                    <p className="text-xs text-slate-500">
                      İlgili maddeye gitmek için sonuca tıklayın.
                    </p>
                  </div>
                  <button
                    onClick={() => setSearchQuery("")}
                    className="text-xs font-semibold text-[#0B4F3F] dark:text-emerald-400 hover:underline"
                  >
                    Aramayı Kapat
                  </button>
                </div>

                {globalSearchResults.length === 0 ? (
                  <p className="text-sm text-slate-500 py-2">Eşleşen kayıt bulunamadı.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {globalSearchResults.map((res, i) => (
                      <button
                        key={`${res.id}-${i}`}
                        onClick={res.onSelect}
                        className="text-left p-4 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 hover:border-[#0B4F3F] transition-all space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#0B4F3F] dark:text-emerald-400">{res.badge}</span>
                          <span className="text-slate-400 truncate">{res.source}</span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{res.title}</h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{res.snippet}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* =================================================================
                MODÜL 1: SÜNNET, REHBERLİK, DUALAR & 40 HADİS SEÇKİSİ
               ================================================================= */}
            {currentTab === "gunun-sunneti" && (
              <div className="space-y-6">
                {/* Ferah Alt Sekme Şeridi */}


                {sunnetSubView === "vakitler" && (
                  <PrayerTimesDashboard
                    city={selectedCity}
                    onSelectCity={setSelectedCity}
                    now={now}
                    status={prayerStatus}
                  />
                )}

                {sunnetSubView === "kuran-esma" && (
                  <QuranAndEsmaiNebiSection onOpenCard={(card) => setCardModalData(card)} />
                )}

                {sunnetSubView === "dualar" && (
                  <PropheticPrayersSection onOpenCard={(card) => setCardModalData(card)} />
                )}

                {sunnetSubView === "kirkhadis" && (
                  <FortyHadithSection
                    completedItems={completedItems}
                    onToggleComplete={toggleComplete}
                    onOpenCard={(card) => setCardModalData(card)}
                  />
                )}

                {sunnetSubView === "sunnet" && (
              <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Sol Sütun (7 Birim): Günün Sünneti */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 border-t-4 border-t-[#B4833E] shadow-xs overflow-hidden">
                    <div className="bg-slate-50 dark:bg-slate-800/70 px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#0B4F3F] dark:text-emerald-400">
                          {t("Günün Sünneti", "Daily Sunnah")} • {currentSunnah.dayLabel}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() =>
                            setSunnahIndex((prev) => (prev - 1 + dailySunnahList.length) % dailySunnahList.length)
                          }
                          className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                          title="Önceki Sünnet"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        {dailySunnahList.map((item, idx) => (
                          <button
                            key={item.id}
                            onClick={() => {
                              stopSpeaking();
                              setSpeakingSunnah(false);
                              setSunnahIndex(idx);
                            }}
                            className={`w-7 h-7 rounded-md text-xs font-bold transition-all ${
                              sunnahIndex === idx
                                ? "bg-[#0B4F3F] text-white"
                                : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100"
                            }`}
                          >
                            {idx + 1}
                          </button>
                        ))}
                        <button
                          onClick={() => setSunnahIndex((prev) => (prev + 1) % dailySunnahList.length)}
                          className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                          title="Sonraki Sünnet"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="p-6 sm:p-8 space-y-5">
                      <div className="flex items-start justify-between gap-4">
                        <h2 className="font-editorial text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                          {currentSunnah.title}
                        </h2>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => toggleFavorite(currentSunnah.id)}
                            className={`p-2 rounded-lg border ${
                              favorites.includes(currentSunnah.id)
                                ? "bg-amber-50 dark:bg-amber-950/60 border-[#B4833E] text-[#B4833E]"
                                : "border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-600"
                            }`}
                            title="Kaydet / Favorilere Ekle"
                          >
                            <Bookmark className="w-4 h-4 fill-current" />
                          </button>
                          <button
                            onClick={() => toggleComplete(currentSunnah.id)}
                            className={`p-2 rounded-lg border ${
                              completedItems.includes(currentSunnah.id)
                                ? "bg-emerald-50 dark:bg-emerald-950/60 border-[#0B4F3F] text-[#0B4F3F] dark:text-emerald-400"
                                : "border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-600"
                            }`}
                            title="Okundu İşaretle"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Hadis Metni & Meal Kutusu */}
                      <div className="bg-[#FAF9F6] dark:bg-slate-800/60 islamic-pattern-light border border-[#B4833E]/30 dark:border-slate-700 rounded-xl p-5 space-y-3">
                        <p className="font-arabic text-right text-2xl sm:text-3xl text-[#0B4F3F] dark:text-emerald-400 leading-loose">
                          {currentSunnah.arabic}
                        </p>
                        <p className="font-editorial text-sm sm:text-base font-medium text-slate-800 dark:text-slate-200 italic border-t border-slate-200/80 dark:border-slate-700 pt-3">
                          "{currentSunnah.translation}"
                        </p>
                      </div>

                      <div className="space-y-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        <p>
                          <GlossaryText text={currentSunnah.description} />
                        </p>

                        {currentSunnah.vurudStory && (
                          <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 rounded-lg p-3.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            <span className="font-bold text-[#9A6B28] dark:text-amber-400 uppercase tracking-wider block mb-1">
                              Esbâb-ı Vürûd (Hadisin Arka Planı & Meclis Hatırası)
                            </span>
                            <GlossaryText text={currentSunnah.vurudStory} />
                          </div>
                        )}

                        <div className="bg-slate-50 dark:bg-slate-800/40 border-l-4 border-[#0B4F3F] dark:border-emerald-500 p-4 rounded-r-lg">
                          <span className="text-xs font-bold uppercase tracking-wider text-[#0B4F3F] dark:text-emerald-400 block mb-1">
                            {t("Günlük Hayata Tatbik", "Practice Today")}
                          </span>
                          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                            {currentSunnah.application}
                          </p>
                        </div>
                      </div>

                      <PersonalReflectionNote itemId={currentSunnah.id} notes={notes} onSaveNote={handleSaveNote} />

                      <CitationFooter
                        source={currentSunnah.source}
                        speakText={`${currentSunnah.title}. ${currentSunnah.translation}. ${currentSunnah.description}`}
                        rightAction={
                          <button
                            onClick={() =>
                              printTopicHandout({
                                title: currentSunnah.title,
                                badge: currentSunnah.dayLabel,
                                arabic: currentSunnah.arabic,
                                quote: currentSunnah.translation,
                                body: currentSunnah.description,
                                vurud: currentSunnah.vurudStory,
                                practice: currentSunnah.application,
                                source: currentSunnah.source
                              })
                            }
                            className="inline-flex items-center gap-1 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-md font-medium border border-slate-200 dark:border-slate-700 transition-colors"
                            title="Ders Föyü Olarak Yazdır (PDF)"
                          >
                            <Printer className="w-3.5 h-3.5 text-[#0B4F3F] dark:text-emerald-400" />
                            <span>Ders Föyü</span>
                          </button>
                        }
                        onOpenCard={() =>
                          setCardModalData({
                            title: currentSunnah.title,
                            arabic: currentSunnah.arabic,
                            quote: currentSunnah.translation,
                            source: currentSunnah.source
                          })
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* Sağ Sütun (5 Birim): Duygu ve Durum Rehberi */}
                <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
                  <div className="bg-slate-50 dark:bg-slate-800/70 px-6 py-3.5 border-b border-slate-200 dark:border-slate-800">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0B4F3F] dark:text-emerald-400 block">
                      {t("Nebevî Rehberlik", "Prophetic Guidance")}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {t("Ruh Haline Göre Sünnet Tavsiyeleri", "Sunnah Reflections by Emotional State")}
                    </h3>
                  </div>

                  <div className="p-6 space-y-5">
                    <div className="grid grid-cols-3 gap-2">
                      {moodsData.map((rawM) => {
                        const m = localizeItem(rawM, enMoodsMap, lang);
                        const active = m.id === activeMood.id;
                        return (
                          <button
                            key={m.id}
                            onClick={() => setSelectedMoodId(m.id)}
                            className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-all ${
                              active
                                ? "bg-[#0B4F3F] text-white border-[#0B4F3F]"
                                : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400"
                            }`}
                          >
                            {m.name}
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">{activeMood.title}</h4>
                      {activeMood.arabic && (
                        <p className="text-right font-serif text-base text-[#0B4F3F] dark:text-emerald-400 bg-[#FAF9F6] dark:bg-slate-800/60 p-3 rounded-lg border border-slate-200/80 dark:border-slate-700">
                          {activeMood.arabic}
                        </p>
                      )}
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        <GlossaryText text={activeMood.content} />
                      </p>

                      <div className="bg-slate-50 dark:bg-slate-800/60 border-l-4 border-[#B4833E] p-3.5 rounded-r-lg text-xs text-slate-700 dark:text-slate-300">
                        <span className="font-bold text-slate-900 dark:text-slate-100 block mb-0.5">
                          Uygulama Tavsiyesi:
                        </span>
                        {activeMood.advice}
                      </div>

                      <PersonalReflectionNote itemId={activeMood.id} notes={notes} onSaveNote={handleSaveNote} />

                      <CitationFooter
                        source={activeMood.source}
                        speakText={moodSpeech(activeMood, lang)}
                        onOpenCard={() =>
                          setCardModalData({
                            title: activeMood.title,
                            arabic: activeMood.arabic,
                            quote: activeMood.advice,
                            source: activeMood.source
                          })
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>
              </div>
                )}
              </div>
            )}

            {/* =================================================================
                MODÜL 2: AHLAK & ÇAĞDAŞ MESELELER
               ================================================================= */}
            {currentTab === "ahlak-meseleler" && (
              <div className="space-y-6">
                {/* Ferah Alt Sekme Şeridi */}


                {ahlakSubView === "receteler" && (
                  <MoralBalanceAndRemediesSection onOpenCard={(card) => setCardModalData(card)} />
                )}

                {ahlakSubView === "roller" && (
                  <SocialRolesSunnahSection onOpenCard={(card) => setCardModalData(card)} />
                )}

                {ahlakSubView === "tematik" && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-1.5">
                      {["Tümü", ...Array.from(new Set(thematicData.map((t) => t.category)))].map((cat) => {
                        const count =
                          cat === "Tümü"
                            ? thematicData.length
                            : thematicData.filter((t) => t.category === cat).length;
                        return (
                          <button
                            key={cat}
                            onClick={() => setThematicCategory(cat)}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                              thematicCategory === cat
                                ? "bg-[#0B4F3F] text-white border-[#0B4F3F]"
                                : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50"
                            }`}
                          >
                            {isEn ? enThematicCategoryMap[cat] || cat : cat} ({count})
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {thematicData
                        .filter((item) => thematicCategory === "Tümü" || item.category === thematicCategory)
                        .map((rawItem) => {
                          const item = localizeItem(rawItem, enThematicMap, lang);
                          const isFav = favorites.includes(item.id);
                          const isDone = completedItems.includes(item.id);
                          return (
                            <div
                              key={item.id}
                              className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between"
                            >
                              <div>
                                <div className="flex items-center justify-between mb-3">
                                  <span className="text-xs font-bold uppercase tracking-wider text-[#0B4F3F] dark:text-emerald-400">
                                    {item.category}
                                  </span>
                                  <div className="flex items-center gap-1">
                                    <button
                                      onClick={() => toggleFavorite(item.id)}
                                      className={`p-1.5 rounded-md border ${
                                        isFav
                                          ? "border-[#B4833E] text-[#B4833E] bg-amber-50 dark:bg-amber-950/50"
                                          : "border-slate-200 dark:border-slate-700 text-slate-400"
                                      }`}
                                      title="Kaydet"
                                    >
                                      <Bookmark className="w-3.5 h-3.5 fill-current" />
                                    </button>
                                    <button
                                      onClick={() => toggleComplete(item.id)}
                                      className={`p-1.5 rounded-md border ${
                                        isDone
                                          ? "border-[#0B4F3F] text-[#0B4F3F] dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50"
                                          : "border-slate-200 dark:border-slate-700 text-slate-400"
                                      }`}
                                      title="Okundu İşaretle"
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>

                                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">
                                  {item.title}
                                </h3>
                                {item.arabic && (
                                  <p className="text-right font-serif text-base text-[#0B4F3F] dark:text-emerald-400 mb-3 bg-[#FAF9F6] dark:bg-slate-800/60 p-2.5 rounded-lg border border-slate-200/70 dark:border-slate-700">
                                    {item.arabic}
                                  </p>
                                )}
                                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                                  <GlossaryText text={item.text} />
                                </p>
                                <div className="bg-slate-50 dark:bg-slate-800/60 border-l-4 border-[#0B4F3F] p-3.5 rounded-r-lg text-xs text-slate-700 dark:text-slate-300">
                                  {item.details}
                                </div>
                              </div>

                              <div>
                                <PersonalReflectionNote itemId={item.id} notes={notes} onSaveNote={handleSaveNote} />
                                <CitationFooter
                                  source={item.source}
                                  speakText={`${item.title}. ${item.text}`}
                                  onOpenCard={() =>
                                    setCardModalData({
                                      title: item.title,
                                      arabic: item.arabic,
                                      quote: item.text,
                                      source: item.source
                                    })
                                  }
                                />
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}

                {ahlakSubView === "cagdas" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {contemporaryIssuesData.map((rawItem) => {
                      const item = localizeItem(rawItem, enContemporaryMap, lang);
                      const isDone = completedItems.includes(item.id);
                      return (
                        <div
                          key={item.id}
                          className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-bold uppercase tracking-wider text-[#9A6B28] dark:text-amber-400">
                                {item.tag}
                              </span>
                              <button
                                onClick={() => toggleComplete(item.id)}
                                className={`p-1.5 rounded-md border ${
                                  isDone
                                    ? "border-[#0B4F3F] text-[#0B4F3F] dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50"
                                    : "border-slate-200 dark:border-slate-700 text-slate-400"
                                }`}
                                title={t("Okundu İşaretle", "Mark Studied")}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-3">{item.title}</h3>

                            <div className="space-y-3 text-xs sm:text-sm">
                              <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-3 text-slate-600 dark:text-slate-300">
                                <span className="font-semibold text-slate-900 dark:text-slate-100 block mb-0.5">
                                  {t("Günümüzdeki Sorun:", "Modern Challenge:")}
                                </span>
                                {item.dilemma}
                              </div>

                              <div className="text-slate-700 dark:text-slate-300 leading-relaxed">
                                <span className="font-semibold text-[#0B4F3F] dark:text-emerald-400 block mb-0.5">
                                  {t("Nebevî Ölçü ve Yaklaşım:", "Prophetic Approach:")}
                                </span>
                                <GlossaryText text={item.propheticApproach} />
                              </div>

                              <div className="bg-slate-50 dark:bg-slate-800/60 border-l-4 border-[#0B4F3F] p-3 rounded-r-lg text-slate-700 dark:text-slate-200">
                                <span className="font-semibold text-[#0B4F3F] dark:text-emerald-400 block mb-0.5">
                                  {t("Uygulama Adımı:", "Action Step:")}
                                </span>
                                {item.actionStep}
                              </div>
                            </div>
                          </div>

                          <div>
                            <PersonalReflectionNote itemId={item.id} notes={notes} onSaveNote={handleSaveNote} />
                            <CitationFooter
                              source={item.source}
                              speakText={`${item.title}. ${item.propheticApproach}`}
                              onOpenCard={() =>
                                setCardModalData({
                                  title: item.title,
                                  quote: item.actionStep,
                                  source: item.source
                                })
                              }
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {ahlakSubView === "vaka" && <AdultVakaSection />}
              </div>
            )}

            {/* =================================================================
                MODÜL 3: ASHÂB-I KİRÂM (KURUMSAL FİHRİST YERLEŞİMİ - SESLİ OKUMA YOK)
               ================================================================= */}
            {currentTab === "sahabeler" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Sol Sütun (3 Birim): Kurumsal Fihrist & Tasnif Menüsü */}
                <div className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 space-y-4 lg:sticky lg:top-32">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0B4F3F] dark:text-emerald-400 block">
                      {t("Ansiklopedik Fihrist", "Encyclopedia Index")}
                    </span>
                    <h2 className="font-editorial text-base font-bold text-slate-900 dark:text-slate-100">
                      {t("Ashâb-ı Kirâm Tasnifi", "Companions Categories")}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700">
                    <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <input
                      type="text"
                      value={sahabeSearch}
                      onChange={(e) => setSahabeSearch(e.target.value)}
                      placeholder={t("Sahabe ismi ara...", "Search companion...")}
                      className="bg-transparent text-xs w-full focus:outline-none text-slate-700 dark:text-slate-200"
                    />
                  </div>

                  <div className="space-y-1">
                    {sahabeGroups.map((grp) => {
                      const active = sahabeGroupFilter === grp.key;
                      return (
                        <button
                          key={grp.key}
                          onClick={() => setSahabeGroupFilter(grp.key)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                            active
                              ? "bg-[#0B4F3F] text-white"
                              : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                          }`}
                        >
                          <span>{grp.label}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs ${
                              active ? "bg-white/20 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                            }`}
                          >
                            {grp.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sağ Sütun (9 Birim): Kompakt Ansiklopedik Fihrist Kartları (Tıklayınca Detay Modalı Açılır) */}
                <div className="lg:col-span-9 space-y-4">
                  <div className="bg-[#FAF9F6] dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-600 dark:text-slate-300">
                      {t(
                        "Kompakt ansiklopedik fihrist görünümü — detaylı biyografi, örnek menkıbe ve çapraz başvurular için herhangi bir sahabe kartına tıklayın.",
                        "Compact encyclopedia index — click any companion card to open the full biography, anecdote, and cross-references."
                      )}
                    </span>
                    <span className="font-bold text-[#0B4F3F] dark:text-emerald-400 shrink-0">
                      {
                        Object.entries(glossaryAndSahabeData)
                          .filter(([, item]) => item.type === "Sahabe Profili")
                          .filter(([, item]) => sahabeGroupFilter === "Tümü" || item.group === sahabeGroupFilter)
                          .filter(
                            ([, item]) =>
                              !sahabeSearch.trim() ||
                              item.title.toLowerCase().includes(sahabeSearch.toLowerCase()) ||
                              item.badge.toLowerCase().includes(sahabeSearch.toLowerCase()) ||
                              item.desc.toLowerCase().includes(sahabeSearch.toLowerCase())
                          ).length
                      }{" "}
                      {t("Madde", "Entries")}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {Object.entries(glossaryAndSahabeData)
                    .filter(([, item]) => item.type === "Sahabe Profili")
                    .filter(([, item]) => sahabeGroupFilter === "Tümü" || item.group === sahabeGroupFilter)
                    .filter(
                      ([, item]) =>
                        !sahabeSearch.trim() ||
                        item.title.toLowerCase().includes(sahabeSearch.toLowerCase()) ||
                        item.badge.toLowerCase().includes(sahabeSearch.toLowerCase()) ||
                        item.desc.toLowerCase().includes(sahabeSearch.toLowerCase())
                    )
                    .map(([key, item]) => {
                      const isFav = favorites.includes(key);
                      const hasNote = Boolean(notes[key]);
                      return (
                        <div
                          key={key}
                          onClick={() => {
                            setSelectedSahabeKey(key);
                            recordVisit(item.title, "sahabeler", "", key);
                          }}
                          className="group cursor-pointer bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 hover:border-[#0B4F3F] dark:hover:border-emerald-500 hover:shadow-md transition-all flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B4F3F] dark:text-emerald-400 block truncate">
                                  {isEn ? enSahabeGroupMap[item.group] || item.group || "Companions" : item.group || "Ashâb-ı Kirâm"}
                                </span>
                                <h3 className="font-editorial text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5 group-hover:text-[#0B4F3F] dark:group-hover:text-emerald-400 transition-colors">
                                  {item.title}
                                </h3>
                                <span className="text-xs font-semibold text-[#9A6B28] dark:text-amber-400 block truncate">
                                  {item.badge}
                                </span>
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleFavorite(key);
                                }}
                                className={`p-1.5 rounded-md border shrink-0 transition-colors ${
                                  isFav
                                    ? "border-[#B4833E] text-[#B4833E] bg-amber-50 dark:bg-amber-950/50"
                                    : "border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-600"
                                }`}
                                title={t("Kaydet", "Save")}
                              >
                                <Bookmark className="w-3.5 h-3.5 fill-current" />
                              </button>
                            </div>

                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                              {item.desc}
                            </p>
                          </div>

                          <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                            <span className="text-slate-400 truncate max-w-[55%]">{item.source}</span>
                            <span className="inline-flex items-center gap-1 font-bold text-[#0B4F3F] dark:text-emerald-400 group-hover:translate-x-0.5 transition-transform shrink-0">
                              {hasNote && <span className="w-1.5 h-1.5 rounded-full bg-[#B4833E]" title={t("Notunuz var", "Has note")} />}
                              <span>{t("Maddeyi Oku →", "Read Entry →")}</span>
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* =================================================================
                MODÜL 4: ŞEMÂİL-İ ŞERÎF & SİYER (KURUMSAL ANSİKLOPEDİK YERLEŞİM - SESLİ OKUMA YOK)
               ================================================================= */}
            {currentTab === "semail-siyer" && (
              <div className="space-y-6">
                {/* Ferah Alt Sekme Şeridi */}


                {semailSubView === "beyanname" && (
                  <UniversalDeclarationsSection onOpenCard={(card) => setCardModalData(card)} />
                )}

                {/* Alt Bölüm 4A: Hilye-i Şerîf & Şemâil */}
                {semailSubView === "semail" && (
                  <div className="space-y-6">
                    <HilyeSerifBoard />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {semailAndSpecialData.map((rawS) => {
                        const s = localizeItem(rawS, enSemailMap, lang);
                        return (
                        <div
                          key={s.id}
                          className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between"
                        >
                          <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-[#9A6B28] dark:text-amber-400 block mb-1">
                              {s.category}
                            </span>
                            <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">{s.title}</h4>
                            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                              <GlossaryText text={s.content} />
                            </p>
                          </div>
                          <div>
                            <PersonalReflectionNote itemId={s.id} notes={notes} onSaveNote={handleSaveNote} />
                            <CitationFooter
                              source={s.source}
                              onOpenCard={() =>
                                setCardModalData({
                                  title: s.title,
                                  quote: s.content,
                                  source: s.source
                                })
                              }
                            />
                          </div>
                        </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Alt Bölüm 4B: Siyer Kronolojisi */}
                {semailSubView === "kronoloji" && (
                  <div className="max-w-4xl mx-auto space-y-5">
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        "Tümü",
                        "Doğum ve Gençlik",
                        "Mekke Dönemi (Sabır & Tebliğ)",
                        "Medine Dönemi (İnşa & Barış)"
                      ].map((p) => (
                        <button
                          key={p}
                          onClick={() => setChronoPeriodFilter(p)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                            chronoPeriodFilter === p
                              ? "bg-[#0B4F3F] text-white border-[#0B4F3F]"
                              : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800"
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>

                    <div className="relative pl-6 border-l-2 border-[#0B4F3F]/40 space-y-4">
                      {chronologyData
                        .filter((ch) => chronoPeriodFilter === "Tümü" || ch.period === chronoPeriodFilter)
                        .map((ch, idx) => (
                          <div
                            key={idx}
                            className="relative bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2.5"
                          >
                            <span className="absolute -left-[31px] top-6 w-3.5 h-3.5 rounded-full bg-[#0B4F3F] border-2 border-white dark:border-slate-950" />

                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="bg-[#0B4F3F] text-white text-xs font-bold px-2.5 py-0.5 rounded-md">
                                  {ch.year}
                                </span>
                                {ch.period && (
                                  <span className="text-xs font-semibold text-[#9A6B28] dark:text-amber-400">
                                    {ch.period}
                                  </span>
                                )}
                              </div>
                              <span className="text-xs text-slate-400">{ch.source}</span>
                            </div>

                            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{ch.title}</h3>
                            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                              <GlossaryText text={ch.desc} />
                            </p>

                            {ch.modernLesson && (
                              <div className="bg-slate-50 dark:bg-slate-800/60 border-l-4 border-[#B4833E] p-3 rounded-r-lg text-xs text-slate-700 dark:text-slate-300">
                                <span className="font-semibold text-slate-900 dark:text-slate-100">
                                  Günümüze Mesajı:{" "}
                                </span>
                                {ch.modernLesson}
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* =================================================================
                MODÜL 5: EĞİTİM, ÇALIŞMA & MUHASEBE
               ================================================================= */}
            {currentTab === "muhasebe" && (
              <div className="space-y-6">
                {/* Ferah Alt Sekme Şeridi */}


                {muhasebeSubView === "vakitler" && (
                  <div className="space-y-5">
                    {prayerStatus && (
                      <div className="bg-white dark:bg-slate-900 rounded-xl px-5 py-3.5 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-[#0B4F3F] dark:text-emerald-400" />
                          <span className="font-bold text-slate-900 dark:text-slate-100">{selectedCity.name}</span>
                          <span className="text-slate-400">•</span>
                          <span className="text-slate-600 dark:text-slate-300">
                            Sıradaki Vakit: <strong>{prayerStatus.nextPrayer.label} ({prayerStatus.nextPrayer.time})</strong>
                          </span>
                          <span className="font-mono font-bold text-[#9A6B28] dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded">
                            {prayerStatus.countdown}
                          </span>
                        </div>
                        <button
                          onClick={openPrayerTimesView}
                          className="font-semibold text-[#0B4F3F] dark:text-emerald-400 hover:underline"
                        >
                          7 Günlük İmsakiye & Şehir Değiştir →
                        </button>
                      </div>
                    )}
                    <FivePrayerAnchorsSection />
                  </div>
                )}

                {muhasebeSubView === "mufredat" && <WeeklyCurriculumSection />}

                {muhasebeSubView === "degerlendirme" && <CorporateQuizAndCertificateSection />}

                {muhasebeSubView === "cetele" && (
                  <div className="space-y-6">
                {/* Üst Kurumsal Özet & Rapor Çubuğu */}
                <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="grid grid-cols-3 gap-6">
                    <div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 block">{t("Okuma İlerlemesi", "Reading Progress")}</span>
                      <span className="text-2xl font-bold text-[#0B4F3F] dark:text-emerald-400">
                        %{progressPercent}
                      </span>
                    </div>
                    <div className="border-l border-slate-200 dark:border-slate-800 pl-6">
                      <span className="text-xs text-slate-500 dark:text-slate-400 block">{t("Haftalık İstikrar", "Weekly Consistency")}</span>
                      <span className="text-2xl font-bold text-[#9A6B28] dark:text-amber-400">%{habitScore}</span>
                    </div>
                    <div className="border-l border-slate-200 dark:border-slate-800 pl-6">
                      <span className="text-xs text-slate-500 dark:text-slate-400 block">{t("Kayıtlı Not & Favori", "Notes & Saved")}</span>
                      <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                        {Object.keys(notes).length + favorites.length}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() =>
                        printReflectionJournal({
                          favoritesCount: favorites.length,
                          completedCount: completedItems.length,
                          habitScore,
                          notes,
                          allItemsMap
                        })
                      }
                      className="inline-flex items-center gap-1.5 bg-[#0B4F3F] hover:bg-[#08382C] text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>{t("Çalışma Günlüğü Yazdır (PDF)", "Print Reflection Journal (PDF)")}</span>
                    </button>
                    <button
                      onClick={() => exportUserData({ dailyJournal: journey.journal, activePlan: journey.activePlanId })}
                      className="inline-flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{t("Yedek İndir (JSON)", "Export Backup (JSON)")}</span>
                    </button>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{t("Yedek Yükle", "Import Backup")}</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/json"
                      onChange={handleImportJson}
                      className="hidden"
                    />
                  </div>
                </div>

                {/* Haftalık Alışkanlık Çetelesi */}
                <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {t("Haftalık Ahlaki Muhasebe Çetelesi", "Weekly Character & Habit Tracker")}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t(
                        "Nebevî ilkeleri günlük hayata tatbik etme durumunuzu haftalık olarak işaretleyin.",
                        "Track your daily practice of Prophetic character principles across the week."
                      )}
                    </p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                          <th className="py-3 pr-4 font-semibold">{t("İlke / Davranış", "Principle / Habit")}</th>
                          {weekDays.map((d, idx) => {
                            const enDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
                            return (
                              <th key={d} className="py-3 px-2 text-center font-semibold">
                                {isEn ? enDays[idx] || d : d}
                              </th>
                            );
                          })}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs sm:text-sm">
                        {defaultHabits.map((rawH) => {
                          const h = localizeItem(rawH, enHabitsMap, lang);
                          return (
                          <tr key={h.id}>
                            <td className="py-3 pr-4">
                              <span className="font-semibold text-slate-800 dark:text-slate-100 block">{h.title}</span>
                              <span className="text-xs text-[#0B4F3F] dark:text-emerald-400 font-medium">
                                {h.category}
                              </span>
                            </td>
                            {weekDays.map((d) => {
                              const checked = !!habitLogs[`${h.id}-${d}`];
                              return (
                                <td key={d} className="py-3 px-2 text-center">
                                  <button
                                    onClick={() => toggleHabitDay(h.id, d)}
                                    className={`w-7 h-7 rounded-md inline-flex items-center justify-center border transition-all ${
                                      checked
                                        ? "bg-[#0B4F3F] border-[#0B4F3F] text-white"
                                        : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-transparent hover:border-[#0B4F3F]"
                                    }`}
                                  >
                                    <Check className="w-4 h-4" />
                                  </button>
                                </td>
                              );
                            })}
                          </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Favoriler ve Çalışma Notları */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {t("Kaydedilen Maddeler", "Saved Bookmarks")} ({favorites.length})
                    </h3>
                    {favorites.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        {t("Henüz kaydedilen bir madde bulunmuyor.", "No saved bookmarks yet.")}
                      </p>
                    ) : (
                      <ul className="space-y-2 text-xs sm:text-sm">
                        {favorites.map((favId) => {
                          const title = allItemsMap[favId];
                          if (!title) return null;
                          return (
                            <li
                              key={favId}
                              className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2"
                            >
                              <span className="font-semibold text-slate-800 dark:text-slate-100">{title}</span>
                              <button
                                onClick={() => toggleFavorite(favId)}
                                className="text-slate-400 hover:text-rose-600"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {t("Kişisel Çalışma Notlarım", "My Reflection Notes")} ({Object.keys(notes).length})
                    </h3>
                    {Object.keys(notes).length === 0 ? (
                      <p className="text-xs text-slate-500">
                        {t(
                          'Maddelerin altındaki "Çalışma Notu Ekle" bağlantısıyla kendi notlarınızı kaydedebilirsiniz.',
                          'Use the "Add Reflection Note" link beneath any card to save your personal thoughts.'
                        )}
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {Object.entries(notes).map(([id, text]) => (
                          <div
                            key={id}
                            className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 flex items-start justify-between gap-2"
                          >
                            <div>
                              <span className="font-bold text-[#0B4F3F] dark:text-emerald-400 block mb-0.5">
                                {allItemsMap[id] || "Not"}
                              </span>
                              <p className="leading-relaxed">{text}</p>
                            </div>
                            <button
                              onClick={() => handleSaveNote(id, "")}
                              className="text-slate-400 hover:text-rose-600 shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        </React.Suspense>
        </PortalShell>

        <QuoteCardModal data={cardModalData} onClose={() => setCardModalData(null)} />

        {/* SAHABE ANSİKLOPEDİ OKUMA MODALI (SESLİ OKUMA YOK) */}
        {selectedSahabeKey && glossaryAndSahabeData[selectedSahabeKey] && (() => {
          const sKey = selectedSahabeKey;
          const sItem = glossaryAndSahabeData[sKey];
          const isFav = favorites.includes(sKey);
          const relatedSahabes = (crossReferencesMap[sKey] || []).filter(
            (relKey) => glossaryAndSahabeData[relKey]?.type === "Sahabe Profili"
          );
          return (
            <div
              className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
              onClick={() => setSelectedSahabeKey(null)}
            >
              <div
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl w-full max-w-2xl max-h-[88vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="bg-[#0B4F3F] islamic-pattern-bg text-white px-6 py-5 border-b-2 border-[#B4833E] flex items-start justify-between gap-4 sticky top-0 z-10">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-amber-300 block">
                      {isEn ? enSahabeGroupMap[sItem.group] || sItem.group || "Companions" : sItem.group || "Ashâb-ı Kirâm"}
                    </span>
                    <h3 className="font-editorial text-xl sm:text-2xl font-bold text-white mt-0.5">
                      {sItem.title}
                    </h3>
                    <span className="text-xs font-semibold text-emerald-100/90 block mt-0.5">
                      {sItem.badge}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => toggleFavorite(sKey)}
                      className={`p-2 rounded-lg border transition-colors ${
                        isFav
                          ? "bg-[#B4833E] border-[#B4833E] text-white"
                          : "bg-white/10 border-white/20 text-white hover:bg-white/20"
                      }`}
                      title={t("Favorilere Kaydet", "Save to Favorites")}
                    >
                      <Bookmark className="w-4 h-4 fill-current" />
                    </button>
                    <button
                      onClick={() => setSelectedSahabeKey(null)}
                      className="p-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-colors"
                      title={t("Kapat (ESC)", "Close (ESC)")}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-6 sm:p-8 space-y-5">
                  <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                    {sItem.desc}
                  </p>

                  <div className="bg-[#FAF9F6] dark:bg-slate-800/70 border border-[#B4833E]/30 border-l-4 border-l-[#0B4F3F] p-5 rounded-r-xl space-y-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0B4F3F] dark:text-emerald-400 block">
                      {t("Örnek Kıssa & Menkıbe", "Exemplary Anecdote & Legacy")}
                    </span>
                    <p className="font-editorial text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed">
                      {sItem.story}
                    </p>
                  </div>

                  {relatedSahabes.length > 0 && (
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-slate-500">
                        {t("Bakınız (İlgili Sahabeler):", "See Also (Related Companions):")}
                      </span>
                      {relatedSahabes.map((relKey) => (
                        <button
                          key={relKey}
                          onClick={() => handleCrossReferenceClick(relKey)}
                          className="text-xs font-semibold text-[#0B4F3F] dark:text-emerald-400 bg-emerald-50/70 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-slate-700 px-2.5 py-1 rounded-md border border-[#0B4F3F]/20 transition-colors"
                        >
                          {relKey} →
                        </button>
                      ))}
                    </div>
                  )}

                  <PersonalReflectionNote itemId={sKey} notes={notes} onSaveNote={handleSaveNote} />

                  <CitationFooter
                    source={sItem.source}
                    onOpenCard={() =>
                      setCardModalData({
                        title: sItem.title,
                        quote: sItem.story,
                        source: sItem.source
                      })
                    }
                  />
                </div>
              </div>
            </div>
          );
        })()}

        {/* HIZLI FİHRİST KOMUT PALETİ (⌘K / Ctrl+K) */}
        {isCmdKOpen && (
          <div
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-2xs flex items-start justify-center p-4 pt-16 sm:pt-24"
            onClick={() => setIsCmdKOpen(false)}
          >
            <div
              data-search-dialog role="dialog" aria-modal="true" aria-label={t("Sitede ara", "Search the site")} className="search-dialog bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl w-full max-w-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-[#0B4F3F] text-white px-5 py-3.5 flex items-center justify-between border-b border-[#B4833E]">
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4 text-amber-300" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    {t("Ne öğrenmek istersiniz?", "What would you like to discover?")}
                  </span>
                </div>
                <button
                  onClick={() => setIsCmdKOpen(false)}
                  className="text-xs bg-white/15 hover:bg-white/25 px-2.5 py-1 rounded-md font-semibold"
                >
                  {t("ESC • Kapat", "ESC • Close")}
                </button>
              </div>

              <div className="p-4 border-b border-slate-200 dark:border-slate-800">
                <input
                  type="text"
                  autoFocus
                  value={cmdKQuery}
                  onChange={(e) => setCmdKQuery(e.target.value)}
                  placeholder={t(
                    "Ayet, hadis, sahabe, sosyal rol veya mektup ara...",
                    "Search verses, hadith, companions, roles, or prayer times..."
                  )}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#0B4F3F]"
                />
              </div>

              <div className="max-h-96 overflow-y-auto p-3 space-y-1.5">
                {cmdKQuickActions.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-6">
                    {t("Eşleşen fihrist başlığı bulunamadı.", "No matching entries found.")}
                  </p>
                ) : (
                  cmdKQuickActions.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setIsKidsMode(false); setIsDiscoverMode(false);
                        item.run();
                        setIsCmdKOpen(false);
                        setCmdKQuery("");
                      }}
                      className="w-full text-left p-3 rounded-xl hover:bg-emerald-50/80 dark:hover:bg-slate-800 border border-transparent hover:border-[#0B4F3F]/30 transition-all flex items-start justify-between gap-3"
                    >
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#9A6B28] dark:text-amber-400 block">
                          {item.group}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {item.title}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                          {item.sub}
                        </p>
                      </div>
                      <span className="text-xs font-bold text-[#0B4F3F] dark:text-emerald-400 shrink-0 pt-1">
                        {t("Aç", "Open")}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <MainApp />
      </LanguageProvider>
    </ErrorBoundary>
  );
}
