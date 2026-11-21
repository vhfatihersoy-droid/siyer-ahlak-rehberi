import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildReadingCatalog, readerRoute, legacyCollection, learningTools, readingCollectionIds } from '../src/data/readingCatalog.js';
import { parsePortalRoute, portalRouteHash } from '../src/data/portalNavigation.js';
import { TURKISH_NEURAL_AUDIO_MANIFEST } from '../src/data/audioManifest.js';
import { ENGLISH_NEURAL_AUDIO_MANIFEST } from '../src/data/englishAudioManifest.js';

const service = readFileSync(new URL('../src/services/storageService.js',import.meta.url),'utf8');
const hash = new Function(service.slice(service.indexOf('function hashSpeechText'),service.indexOf('export function normalizeTurkishForSpeech'))+';return hashSpeechText;')();

test('the reading library preserves every adult recording and persistent item identity in both languages',()=>{
  const tr=buildReadingCatalog('tr'),en=buildReadingCatalog('en');
  assert.equal(tr.length,16);
  assert.deepEqual(tr.map(c=>c.id).sort(),[...readingCollectionIds].sort());
  assert.deepEqual(tr.flatMap(c=>c.items.map(x=>x.id)),en.flatMap(c=>c.items.map(x=>x.id)));
  assert.equal(tr.find(c=>c.id==='sahabeler').items.length,50);
  for(const [catalog,manifest] of [[tr,TURKISH_NEURAL_AUDIO_MANIFEST],[en,ENGLISH_NEURAL_AUDIO_MANIFEST]]){
    const items=catalog.flatMap(c=>c.items),voiced=items.filter(x=>x.speech);
    assert.equal(items.length,176);
    assert.equal(new Set(items.map(x=>x.id)).size,items.length);
    assert.equal(voiced.length,79);
    for(const item of items){
      assert.ok(item.title && item.body.length,item.id);
      assert.doesNotMatch(JSON.stringify(item),/undefined|\[object Object\]/);
      if(item.speech)assert.ok(manifest[hash(item.speech)],item.id);
    }
  }
});

test('every reading has a stable, reloadable deep link including Turkish companion names',()=>{
  for(const collection of buildReadingCatalog())for(const item of collection.items){
    const route=readerRoute(collection.id,item.id);
    assert.deepEqual(parsePortalRoute(portalRouteHash(route)),route);
  }
  assert.equal(parsePortalRoute('#oku/missing/item').tab,'kutuphane');
  assert.deepEqual(parsePortalRoute('#oku/sunnet/%broken'),readerRoute('sunnet'));
});

test('old reading URLs and remaining study tools still resolve',()=>{
  for(const [url,id] of [['#rehber/sunnet','sunnet'],['#rehber/dualar','dualar'],['#ahlak/tematik','ahlak'],['#siyer/kronoloji','kronoloji'],['#sahabeler','sahabeler']])assert.equal(legacyCollection(parsePortalRoute(url)),id);
  for(const tool of learningTools){
    const route=parsePortalRoute(portalRouteHash(tool.route));
    assert.ok(route.mode!=='adult'||route.tab!=='ana-sayfa',tool.id);
  }
});
