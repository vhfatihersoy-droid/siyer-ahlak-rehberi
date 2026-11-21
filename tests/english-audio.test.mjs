import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import { TURKISH_NEURAL_AUDIO_MANIFEST } from '../src/data/audioManifest.js';
import { ENGLISH_NEURAL_AUDIO_MANIFEST } from '../src/data/englishAudioManifest.js';
import { moodSpeech } from '../src/data/contentPresentation.js';
import { dailySunnahList } from '../src/data/siyerData.js';

const root = new URL('../', import.meta.url);
const sha = data => createHash('sha256').update(data).digest('hex');
const temp = mkdtempSync(join(tmpdir(), 'siyer-english-'));
let corpus;
try {
  const output = join(temp, 'corpus.json');
  execFileSync(process.execPath, [new URL('scripts/export-english-speech-corpus.mjs', root).pathname, output]);
  corpus = JSON.parse(readFileSync(output));
} finally { rmSync(temp, { recursive: true, force: true }); }

test('all 130 English listening texts have the selected ElevenLabs recording', () => {
  const provenance = JSON.parse(readFileSync(new URL('public/audio/english-provenance.json', root)));
  assert.equal(provenance.provider, 'ElevenLabs');
  assert.equal(provenance.voice_id, '7VqWGAWwo2HMrylfKrcm');
  assert.equal(provenance.model, 'eleven_multilingual_v2');
  assert.equal(provenance.language, 'en');
  assert.equal(Object.keys(ENGLISH_NEURAL_AUDIO_MANIFEST).length, 130);
  assert.equal(provenance.records.length, corpus.length);
  for (const item of corpus) {
    const row = provenance.records.find(x => x.key === item.key);
    assert.ok(row, item.file);
    assert.equal(row.source_text_sha256, sha(item.text), item.file);
    assert.equal(row.voice_id, provenance.voice_id);
    assert.equal(row.model, provenance.model);
    assert.equal(ENGLISH_NEURAL_AUDIO_MANIFEST[item.key], row.file);
    assert.ok(row.file.startsWith('./audio/elevenlabs-fatih-en-v1/'));
    assert.equal(sha(readFileSync(new URL('public/' + row.file, root))), row.sha256);
    assert.ok(row.receipt.request_id && row.receipt.history_item_id);
  }
});

function player() {
  const instances = [], utterances = [];
  const context = vm.createContext({ TURKISH_NEURAL_AUDIO_MANIFEST, ENGLISH_NEURAL_AUDIO_MANIFEST,
    Audio: class { constructor(src) { this.src = src; instances.push(this); } play() { return Promise.resolve(); } pause() { this.paused = true; } },
    window: { speechSynthesis: { cancel() {}, getVoices: () => [], speak: x => utterances.push(x) }, dispatchEvent() {} },
    SpeechSynthesisUtterance: class { constructor(text) { this.text = text; } }, Event: class {} });
  const source = readFileSync(new URL('src/services/storageService.js', root), 'utf8');
  vm.runInContext(source.slice(source.indexOf('let activeAudioEl'), source.indexOf('export async function exportUserData')).replaceAll('export ', ''), context);
  return { context, instances, utterances };
}

test('English recordings play locally; changing language cancels stale playback callbacks', () => {
  const { context, instances, utterances } = player();
  let ended = 0;
  const english = corpus[0];
  assert.equal(context.speakTurkish(english.text, () => ended++, 'en'), true);
  assert.equal(instances[0].src, ENGLISH_NEURAL_AUDIO_MANIFEST[english.key]);
  assert.equal(utterances.length, 0);
  const staleEnd = instances[0].onended;
  const tr = dailySunnahList[0];
  const trText = `${tr.title}. ${tr.translation}. ${tr.description}`;
  context.speakTurkish(trText, () => ended++, 'tr');
  staleEnd();
  assert.equal(ended, 0);
  assert.equal(instances[0].paused, true);
  assert.equal(instances[1].src, TURKISH_NEURAL_AUDIO_MANIFEST[context.hashSpeechText(trText)]);
  context.speakTurkish(english.text, () => ended++, 'en');
  instances[2].onended();
  instances[2].onended();
  assert.equal(ended, 1);
});

test('an unavailable English file falls back to English device speech', () => {
  const { context, instances, utterances } = player();
  context.speakTurkish(corpus[0].text, () => {}, 'en');
  instances[0].onerror();
  assert.ok(utterances.length > 0);
  assert.equal(utterances[0].lang, 'en-US');
});

test('mood narration uses the selected language without changing Turkish hashes', () => {
  const mood = { title: 'A', content: 'B', advice: 'C' };
  assert.equal(moodSpeech(mood), 'A. B Tavsiye: C');
  assert.equal(moodSpeech(mood, 'en'), 'A. B Advice: C');
});
