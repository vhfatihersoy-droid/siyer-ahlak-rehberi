import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const root = new URL('../', import.meta.url);
const work = new URL('artifacts/audio-elevenlabs-fatih-en-v1/', root);
const version = 'elevenlabs-fatih-en-v1';
const voiceId = '7VqWGAWwo2HMrylfKrcm';
const corpus = JSON.parse(readFileSync(new URL('corpus.json', work)));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const rows = corpus.map(item => {
  const meta = JSON.parse(readFileSync(new URL('ready/' + item.file + '.json', work)));
  const bytes = readFileSync(new URL('ready/' + item.file, work));
  if (meta.key !== item.key || meta.text !== item.text || meta.speech !== item.speech) throw Error('Text mapping mismatch: ' + item.file);
  if (meta.voice_id !== voiceId || meta.model !== 'eleven_multilingual_v2' || meta.sha256 !== sha(bytes)) throw Error('Voice/output mismatch: ' + item.file);
  if (meta.settings.speed !== 1 || meta.settings.stability !== .5 || meta.settings.similarity_boost !== .75 || meta.settings.style !== 0 || !meta.settings.use_speaker_boost) throw Error('Settings mismatch: ' + item.file);
  if (meta.receipt.source !== 'elevenlabs-api' || !meta.receipt.request_id || !meta.receipt.history_item_id) throw Error('Missing provider receipt: ' + item.file);
  if (meta.duration <= 1 || meta.duration >= 180 || bytes.length < 1000) throw Error('Invalid recording: ' + item.file);
  return { key: item.key, file: `./audio/${version}/${item.file}`, source_text_sha256: sha(Buffer.from(item.text)),
    speech_sha256: sha(Buffer.from(item.speech)), sha256: meta.sha256, duration: meta.duration,
    voice: meta.voice, voice_id: voiceId, model: meta.model, settings: meta.settings, receipt: meta.receipt };
});
if (rows.length !== 130 || new Set(rows.map(row => row.key)).size !== 130) throw Error('Incomplete English catalog');
mkdirSync(new URL('public/audio/' + version + '/', root), { recursive: true });
for (const item of corpus) copyFileSync(new URL('ready/' + item.file, work), new URL('public/audio/' + version + '/' + item.file, root));
writeFileSync(new URL('src/data/englishAudioManifest.js', root), `// ElevenLabs — Fatih Yıldırım, Eleven Multilingual v2.\n// 130 English recordings. See public/audio/english-provenance.json.\nexport const ENGLISH_NEURAL_AUDIO_MANIFEST = ${JSON.stringify(Object.fromEntries(rows.map(row => [row.key, row.file])), null, 2)};\n`);
writeFileSync(new URL('public/audio/english-provenance.json', root), JSON.stringify({ version, language: 'en', provider: 'ElevenLabs',
  voice: rows[0].voice, voice_id: voiceId, model: 'eleven_multilingual_v2', generated_at: new Date().toISOString(),
  format: 'Original ElevenLabs MP3, 44100 Hz, mono, 128 kbps', settings: rows[0].settings,
  license_context: 'Generated during an active paid Starter subscription.',
  processing: 'English display text, expanded honorifics and ampersands, heading line breaks. Original provider bytes retained.', records: rows }, null, 2) + '\n');
const creditFile = new URL('public/audio/CREDITS.txt', root);
const credits = readFileSync(creditFile, 'utf8');
if (!credits.includes('English narration:')) writeFileSync(creditFile, credits + '\nEnglish narration: Fatih Yıldırım — Deep, Clear and Rich, Eleven Multilingual v2.\n130 English recordings; identical files packaged for web, Android and iOS.\n');
console.log(JSON.stringify({ installed: rows.length, language: 'en', voice: rows[0].voice, total_seconds: Math.round(rows.reduce((sum, row) => sum + row.duration, 0)) }));
