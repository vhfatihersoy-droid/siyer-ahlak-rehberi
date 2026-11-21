import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { TURKISH_NEURAL_AUDIO_MANIFEST as audio } from '../src/data/audioManifest.js';
import { kidsStoriesData, glossaryAndSahabeData } from '../src/data/siyerData.js';
import { quranPropheticMoralsData, socialRolesSunnahData } from '../src/data/siyerData.js';
import { presentQuranVerse, presentSocialRole } from '../src/data/contentPresentation.js';

test('Turkish verse and social role speech includes the existing source headings and explanations', () => {
  for(const source of quranPropheticMoralsData){
    const verse=presentQuranVerse(source);
    assert.ok(verse.surah?.length && verse.title?.length && verse.tafsirNote?.length);
    assert.equal(verse.tafsirNote,source.tafsir);
  }
  for(const source of socialRolesSunnahData){
    const role=presentSocialRole(source);
    assert.equal(role.role,source.roleTitle);
    assert.ok(role.role?.length && role.sahabeModel?.length);
  }
  assert.equal(presentQuranVerse({surah:'English title',surahVerse:'Turkish title'}).surah,'English title');
});
test('all recorded speech assets are bundled and non-empty', () => {
  assert.equal(Object.keys(audio).length, 130);
  for (const file of Object.values(audio)) {
    assert.ok(existsSync(new URL('../public/' + file, import.meta.url)), file);
    assert.ok(readFileSync(new URL('../public/' + file, import.meta.url)).length > 1000, file);
  }
});
test('imported story and companion collections are intact', () => {
  assert.equal(kidsStoriesData.length, 12);
  assert.equal(new Set(kidsStoriesData.map(x => x.id)).size, 12);
  assert.equal(Object.values(glossaryAndSahabeData).filter(x => x.type === 'Sahabe Profili').length, 50);
});
test('native app uses packaged content without a remote website dependency', () => {
  const config = JSON.parse(readFileSync(new URL('../capacitor.config.json', import.meta.url)));
  assert.equal(config.webDir, 'dist');
  assert.equal(config.server?.url, undefined);
  assert.equal(config.android.allowMixedContent, false);
});

test('every speech file matches the selected voice and the generated artifact checksum', async () => {
  const { createHash } = await import('node:crypto');
  const provenance=JSON.parse(readFileSync(new URL('../public/audio/provenance.json',import.meta.url)));
  assert.equal(provenance.provider,'ElevenLabs');
  assert.equal(provenance.voice_id,'7VqWGAWwo2HMrylfKrcm');
  assert.equal(provenance.model,'eleven_multilingual_v2');
  assert.equal(provenance.records.length,Object.keys(audio).length);
  for(const row of provenance.records){
    assert.equal(row.voice_id,provenance.voice_id);
    assert.equal(row.voice,'Fatih Yıldırım - Deep, Clear and Rich');
    assert.equal(row.settings.speed,1);
    assert.equal(row.settings.stability,.5);
    assert.equal(row.settings.similarity_boost,.75);
    assert.equal(row.settings.style,0);
    assert.equal(row.settings.use_speaker_boost,true);
    assert.equal(audio[row.key],row.file);
    const bytes=readFileSync(new URL('../public/'+row.file,import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),row.sha256);
    assert.notEqual(row.sha256,row.previous_sha256);
    assert.ok(row.file.startsWith('./audio/elevenlabs-fatih-v1/'));
  }
});
