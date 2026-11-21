import * as d from '../src/data/siyerData.js';
import { presentQuranVerse, presentSocialRole } from '../src/data/contentPresentation.js';
import { kidsThirtyTwoFardsCategories } from '../src/data/thirtyTwoFardsData.js';
import { TURKISH_NEURAL_AUDIO_MANIFEST as manifest } from '../src/data/audioManifest.js';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const service = readFileSync(new URL('../src/services/storageService.js', import.meta.url), 'utf8');
const hash = new Function(service.slice(service.indexOf('function hashSpeechText'),service.indexOf('export function normalizeTurkishForSpeech')) + ';return hashSpeechText;')();
const normalize = new Function(service.slice(service.indexOf('export function normalizeTurkishForSpeech'),service.indexOf('function selectBestVoice')).replace('export function','function') + ';return normalizeTurkishForSpeech;')();
const records=[];
function add(items,textOf,legacyTextOf=textOf) {
 for(const x of items){
  const text=textOf(x),key=hash(text),previous_key=hash(legacyTextOf(x));
  const file=manifest[key] || manifest[previous_key];
  if(!file)throw new Error('Unmapped: '+text.slice(0,100));
  if(/undefined|null|\[object Object\]/.test(text))throw new Error('Invalid speech content: '+file);
  records.push({key,previous_key,file:basename(file),text,speech:normalize(text)});
 }
}
add(d.dailySunnahList,x=>`${x.title}. ${x.translation}. ${x.description}`);
add(d.moodsData,x=>`${x.title}. ${x.content} Tavsiye: ${x.advice}`);
const quranText=x=>`${x.surah}. ${x.title}. ${x.translation}. ${x.tafsirNote}`;
add(d.quranPropheticMoralsData,x=>quranText(presentQuranVerse(x)),quranText);
add(d.propheticPrayersData,x=>`${x.title}. ${x.meaning}. ${x.occasion}`);
add(d.fortyHadithSelectionData,x=>`${x.title}. ${x.translation}. ${x.commentary}`);
add(d.thematicData.flatMap(x=>x.items || [x]),x=>`${x.title}. ${x.text}`);
add(d.contemporaryIssuesData,x=>`${x.title}. ${x.propheticApproach}`);
const roleText=x=>`${x.role}. ${x.hadith}`;
add(d.socialRolesSunnahData,x=>roleText(presentSocialRole(x)),roleText);
add(d.moralRemediesData,x=>`${x.affliction}. ${x.propheticDiagnosis} ${x.remedy}`);
add(d.kidsStoriesData,x=>`${x.title}. ${x.story} Bu kıssadan öğrendiğimiz ders: ${x.lesson}`);
for(const cat of kidsThirtyTwoFardsCategories){
 add([cat],x=>`${x.title}. ${x.count} farz vardır. ${x.items.map((it,i)=>`${i+1}: ${it.title}.`).join(' ')}`);
 add(cat.items,x=>`${x.no}. Farz: ${x.title}. ${x.kidDesc}`);
}
if(records.length!==Object.keys(manifest).length || new Set(records.map(x=>x.key)).size!==records.length)throw new Error('Incomplete corpus');
const output=process.argv[2] ? resolve(process.argv[2]) : fileURLToPath(new URL('../artifacts/audio-corpus.json',import.meta.url));
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output,JSON.stringify(records,null,2)+'\n');
console.log(JSON.stringify({records:records.length,characters:records.reduce((s,x)=>s+x.speech.length,0),maxLength:Math.max(...records.map(x=>x.speech.length))}));
