import * as d from '../src/data/siyerData.js';
import * as en from '../src/data/englishContent.js';
import * as kids from '../src/data/kidsEnglishContent.js';
import { presentQuranVerse, presentSocialRole, moodSpeech } from '../src/data/contentPresentation.js';
import { kidsThirtyTwoFardsCategories } from '../src/data/thirtyTwoFardsData.js';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const service = readFileSync(new URL('../src/services/storageService.js', import.meta.url), 'utf8');
const hash = new Function(service.slice(service.indexOf('function hashSpeechText'), service.indexOf('export function normalizeTurkishForSpeech')) + ';return hashSpeechText;')();
const normalize = text => text.replace(/ﷺ/g, ' peace be upon him ')
  .replace(/\(r\.a\.\)/gi, ' may Allah be pleased with them ')
  .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')
  .replace(/&/g, ' and ').replace(/[“”"]/g, '').replace(/[—–]/g, ', ')
  .replace(/\s+([.,!?;:])/g, '$1').replace(/\.\s*\.+/g, '. ').replace(/\s+/g, ' ').trim();
const localize = (item, map) => {
  if (!map[item.id]) throw Error('Missing English translation: ' + item.id);
  return { ...item, ...map[item.id] };
};
const records = [];
function add(items, map, prefix, textOf) {
  items.forEach((item, i) => {
    const text = textOf(localize(item, map));
    if (/undefined|null|\[object Object\]|Tavsiye:|öğrendiğimiz|farz vardır/.test(text)) throw Error('Invalid English speech: ' + item.id);
    records.push({ key: hash(text), file: `${prefix}-${i + 1}.mp3`, text, speech: normalize(text) });
  });
}
add(d.dailySunnahList, en.enSunnahMap, 'sunnah', x => `${x.title}. ${x.translation}. ${x.description}`);
add(d.moodsData, en.enMoodsMap, 'mood', x => moodSpeech(x, 'en'));
add(d.quranPropheticMoralsData, en.enQuranMap, 'quran', x => { const v = presentQuranVerse(x); return `${v.surah}. ${v.title}. ${v.translation}. ${v.tafsirNote}`; });
add(d.propheticPrayersData, en.enPrayersMap, 'dua', x => `${x.title}. ${x.meaning}. ${x.occasion}`);
add(d.fortyHadithSelectionData, en.enFortyHadithMap, 'hadith', x => `${x.title}. ${x.translation}. ${x.commentary}`);
add(d.thematicData.flatMap(x => x.items || [x]), en.enThematicMap, 'thematic', x => `${x.title}. ${x.text}`);
add(d.contemporaryIssuesData, en.enContemporaryMap, 'modern', x => `${x.title}. ${x.propheticApproach}`);
add(d.socialRolesSunnahData, en.enSocialRolesMap, 'role', x => { const r = presentSocialRole(x); return `${r.role}. ${r.hadith}`; });
add(d.moralRemediesData, en.enRemediesMap, 'remedy', x => `${x.affliction}. ${x.propheticDiagnosis} ${x.remedy}`);
add(d.kidsStoriesData, kids.enKidsStoriesMap, 'kids-story', x => `${x.title}. ${x.story} Our Sunnah lesson: ${x.lesson}`);
for (const cat of kidsThirtyTwoFardsCategories) {
  const category = localize(cat, kids.enFardsCategoriesMap);
  const items = cat.items.map(x => localize(x, kids.enFardsItemsMap));
  const text = `${category.title}. There are ${category.count} fards: ${items.map((it, i) => `${i + 1}: ${it.title}.`).join(' ')}`;
  records.push({ key: hash(text), file: `fard-cat-${cat.id}.mp3`, text, speech: normalize(text) });
  for (const item of items) {
    const text = `Fard number ${item.no}: ${item.title}. ${item.kidDesc}`;
    records.push({ key: hash(text), file: `fard-item-${item.no}.mp3`, text, speech: normalize(text) });
  }
}
if (records.length !== 130 || new Set(records.map(x => x.key)).size !== records.length) throw Error('Incomplete English corpus');
const output = process.argv[2] ? resolve(process.argv[2]) : fileURLToPath(new URL('../artifacts/audio-corpus-en.json', import.meta.url));
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, JSON.stringify(records, null, 2) + '\n');
console.log(JSON.stringify({ records: records.length, characters: records.reduce((s, x) => s + x.speech.length, 0), maxLength: Math.max(...records.map(x => x.speech.length)) }));
