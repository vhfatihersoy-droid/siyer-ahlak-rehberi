import * as d from './siyerData.js';
import * as en from './englishContent.js';
import { presentQuranVerse, presentSocialRole, presentPropheticLetter, moodSpeech } from './contentPresentation.js';

export const readingCollectionIds = ['sunnet', 'duygular', 'ayetler', 'dualar', 'hadisler', 'ahlak', 'guncel', 'roller', 'receteler', 'semail', 'kronoloji', 'belgeler', 'esma', 'denge', 'sahabeler', 'gunluk'];
export const readerRoute = (collection, item = '') => ({ tab: 'okuma', mode: 'adult', view: collection, ...(item ? { item } : {}) });
export function legacyCollection(route) {
  if (route.mode !== 'adult') return null;
  if (route.tab === 'sahabeler') return 'sahabeler';
  return ({ 'gunun-sunneti/sunnet': 'sunnet', 'gunun-sunneti/dualar': 'dualar', 'gunun-sunneti/kirkhadis': 'hadisler', 'gunun-sunneti/kuran-esma': 'ayetler', 'ahlak-meseleler/tematik': 'ahlak', 'ahlak-meseleler/cagdas': 'guncel', 'ahlak-meseleler/roller': 'roller', 'ahlak-meseleler/receteler': 'receteler', 'semail-siyer/semail': 'semail', 'semail-siyer/kronoloji': 'kronoloji', 'semail-siyer/beyanname': 'belgeler' })[`${route.tab}/${route.view}`] || null;
}

export const learningTools = [
  { id: 'times', title: ['Namaz vakitleri', 'Prayer times'], route: { tab: 'gunun-sunneti', view: 'vakitler' } },
  { id: 'intro', title: ['İslam’ı tanı', 'Discover Islam'], route: { mode: 'discover' } },
  { id: 'cases', title: ['Hayattan örnek olaylar', 'Everyday scenarios'], route: { tab: 'ahlak-meseleler', view: 'vaka' } },
  { id: 'habits', title: ['Alışkanlıklarım', 'My habits'], route: { tab: 'muhasebe', view: 'cetele' } },
  { id: 'anchors', title: ['Beş vakit rehberi', 'Five daily prayer anchors'], route: { tab: 'muhasebe', view: 'vakitler' } },
  { id: 'curriculum', title: ['Haftalık çalışma planı', 'Weekly study plan'], route: { tab: 'muhasebe', view: 'mufredat' } },
  { id: 'quiz', title: ['Bilgini değerlendir', 'Check your knowledge'], route: { tab: 'muhasebe', view: 'degerlendirme' } },
];

export function buildReadingCatalog(lang = 'tr') {
  const isEn = lang === 'en', t = (tr, eng) => isEn ? eng : tr;
  const local = (x, map) => isEn ? { ...x, ...map?.[x.id] } : x;
  const block = (label, text) => ({ label, text });
  const make = (x, title, quote, body, speech = '') => ({ id: x.id, title, quote, body: body.filter(b => b.text), speech, arabic: x.arabic || '', source: x.source || x.reference || '', category: x.category || x.topic || x.group || '', pronunciation: x.pronunciation || '' });
  const list = (id, group, title, description, items) => ({ id, group, title, description, items: items.map(x => ({ ...x, collection: id })) });
  const about = t('Hayatını tanı', 'Discover his life'), life = t('Hayata taşı', 'Wisdom for life'), faith = t('Oku ve düşün', 'Read and reflect');
  return [
    list('sunnet', life, t('Günlük sünnetler', 'Everyday Sunnah'), t('Küçük davranışlar, güzel alışkanlıklar.', 'Small actions, thoughtful habits.'), d.dailySunnahList.map(raw => { const x = local(raw, en.enSunnahMap); return make(x, x.title, x.translation, [block('', x.description), block(t('Hadisin hikâyesi', 'The story behind the hadith'), x.vurudStory), block(t('Bugün hayatında', 'In your life today'), x.application)], `${x.title}. ${x.translation}. ${x.description}`); })),
    list('semail', about, t('Şemâil ve güzel ahlak', 'Character and Shama’il'), t('Konuşması, davranışları ve insanlarla ilişkileri.', 'His speech, character and relationships.'), [...d.semailAndSpecialData.map(raw => { const x = local(raw, en.enSemailMap); return make(x, x.title, '', [block('', x.content)]); }), make({id:'hilye',source:d.hilyeSerifData.source,arabic:d.hilyeSerifData.ayetArabic}, t('Hilye-i Şerîf','Hilye: a portrait in words'), d.hilyeSerifData.ayetMeaning, [block(d.hilyeSerifData.gobekTitle,d.hilyeSerifData.gobekText)])]),
    list('kronoloji', about, t('Hayatı ve dönüm noktaları', 'Life and milestones'), t('Doğumundan vefatına bir hayat yolculuğu.', 'A journey through the milestones of his life.'), d.chronologyData.map((x,i) => make({...x,id:`chronology-${i+1}`}, x.title, '', [block(x.year, x.desc), block(t('Bize bıraktığı ders', 'A lesson for today'), x.modernLesson)]))),
    list('sahabeler', about, t('Sahabeler', 'The Companions'), t('İz bırakan 50 hayat hikâyesi.', 'Fifty lives that continue to inspire.'), Object.entries(d.glossaryAndSahabeData).filter(([,x])=>x.type==='Sahabe Profili').map(([id,x])=>make({...x,id},x.title,'',[block(x.badge,x.desc),block(t('Hayatından bir hatıra','A story from their life'),x.story)]))),
    list('belgeler', about, t('Hutbeler ve mektuplar', 'Declarations and letters'), t('İnsanlığa hitap eden ilkeler.', 'Principles addressed to humanity.'), [...d.universalDeclarationsData.map(raw=>{const x=local(raw,en.enDeclarationsMap);return make(x,x.title,x.quote,[block(x.document,x.principle)]);}),...d.propheticLettersData.map(raw=>{const x=presentPropheticLetter(local(raw,en.enLettersMap));return make(x,x.title,x.excerpt,[block(x.year,x.diplomaticPrinciple)]);})]),
    list('ahlak', life, t('Ahlak ve günlük hayat', 'Ethics in everyday life'), t('Aile, arkadaşlık, çalışma ve toplum.', 'Family, friendship, work and community.'), d.thematicData.map(raw=>{const x=local(raw,en.enThematicMap);return make(x,x.title,'',[block('',x.text),block(t('Hayata geçirelim','Put it into practice'),x.details)],`${x.title}. ${x.text}`);})),
    list('guncel', life, t('Günümüzün soruları', 'Questions of our time'), t('Çağdaş meselelere ahlakın penceresinden bakın.', 'An ethical perspective on contemporary questions.'),d.contemporaryIssuesData.map(raw=>{const x=local(raw,en.enContemporaryMap);return make(x,x.title,'',[block(t('Karşılaştığımız durum','The situation'),x.dilemma),block(t('Nebevî yaklaşım','A Prophetic perspective'),x.propheticApproach),block(t('Bir adım atalım','A step to take'),x.actionStep)],`${x.title}. ${x.propheticApproach}`);})),
    list('duygular', life, t('Duygularıma rehber', 'Guidance for my feelings'), t('Öfke, kaygı, yorgunluk ve şükür.', 'Anger, worry, tiredness and gratitude.'),d.moodsData.map(raw=>{const x=local(raw,en.enMoodsMap);return make(x,x.title,'',[block('',x.content),block(t('Bir tavsiye','A little guidance'),x.advice)],moodSpeech(x,lang));})),
    list('roller', life, t('Hayattaki rollerimiz', 'Our roles in life'), t('Ebeveyn, dost ve çalışma arkadaşı olarak.', 'As parents, friends and colleagues.'),d.socialRolesSunnahData.map(raw=>{const x=presentSocialRole(local(raw,en.enSocialRolesMap));return make(x,x.role,x.hadith,[block(x.subtitle,x.principles),block(t('Bir örnek','An example'),x.sahabeModel),block(t('Dikkat edelim','Something to be mindful of'),x.avoid)],`${x.role}. ${x.hadith}`);})),
    list('receteler', life, t('Kalbe iyi gelen öğütler', 'Counsel for the heart'), t('Zorlandığımız anlarda bir yol gösterici.', 'Guidance for difficult moments.'),d.moralRemediesData.map(raw=>{const x=local(raw,en.enRemediesMap);return make(x,x.affliction,'',[block('',x.symptom),block(t('Nebevî öğüt','Prophetic counsel'),x.propheticDiagnosis),block(t('Uygulama','Practice'),x.remedy)],`${x.affliction}. ${x.propheticDiagnosis} ${x.remedy}`);})),
    list('denge', life, t('Dengeli bir hayat', 'A balanced life'),t('İtidal ve ölçülü davranış üzerine.', 'Reflections on balance and moderation.'),d.propheticBalanceData.map(raw=>{const x=local(raw,en.enBalanceMap);return make(x,x.itidal,'',[block(t('Eksik kalan','Too little'),x.tefrit),block(t('Ölçüyü aşan','Too much'),x.ifrat),block(t('Denge','Balance'),x.note)]);})),
    list('ayetler', faith, t('Kur’an’da güzel ahlak', 'Good character in the Quran'),t('Ayetler ve açıklamaları.', 'Verses and their explanations.'),d.quranPropheticMoralsData.map(raw=>{const x=presentQuranVerse(local(raw,en.enQuranMap));return make(x,x.title,x.translation,[block(x.surah,x.tafsirNote)],`${x.surah}. ${x.title}. ${x.translation}. ${x.tafsirNote}`);})),
    list('hadisler', faith, t('Hadis seçkisi', 'Selected hadith'),t('Niyet, merhamet ve güzel davranış.', 'Intention, compassion and good conduct.'),d.fortyHadithSelectionData.map(raw=>{const x=local(raw,en.enFortyHadithMap);return make(x,x.title,x.translation,[block(t('Hadisin hikâyesi','The story behind the hadith'),x.vurudStory),block(t('Açıklama','Reflection'),x.commentary)],`${x.title}. ${x.translation}. ${x.commentary}`);})),
    list('dualar', faith, t('Nebevî dualar', 'Prophetic prayers'),t('Günün farklı anlarına eşlik eden dualar.', 'Prayers for different moments of the day.'),d.propheticPrayersData.map(raw=>{const x=local(raw,en.enPrayersMap);return make(x,x.title,x.meaning,[block(t('Ne zaman okunur?','When to recite'),x.occasion)],`${x.title}. ${x.meaning}. ${x.occasion}`);})),
    list('esma', faith, t('Esmâ-i Nebî', 'Names of the Prophet'),t('İsimleri, anlamları ve tefekkür.', 'Names, meanings and reflections.'),d.esmaiNebiData.map(raw=>{const x=local(raw,en.enEsmaMap);return make(x,x.name,x.meaning,[block(t('Tefekkür','Reflection'),x.reflection)]);})),
    list('gunluk', life, t('Bir günün içinden', 'Through the day'),t('Gündelik hayatta sünnetin izleri.', 'The Sunnah in everyday routines.'),d.dailyRoutineData.map((x,i)=>make({...x,id:`routine-${i+1}`},x.title,'',[block(x.time,x.desc)]))),
  ];
}
