import { readFileSync, writeFileSync, mkdirSync, copyFileSync, unlinkSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { TURKISH_NEURAL_AUDIO_MANIFEST as previous } from '../src/data/audioManifest.js';

const root = new URL('../', import.meta.url);
const work = new URL('artifacts/audio-elevenlabs-fatih-v1/', root);
const version = 'elevenlabs-fatih-v1';
const voiceId = '7VqWGAWwo2HMrylfKrcm';
const corpus = JSON.parse(readFileSync(new URL('corpus.json', work)));
const oldProvenance = JSON.parse(readFileSync(new URL('public/audio/provenance.json', root)));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const rows = corpus.map(item => {
  const meta = JSON.parse(readFileSync(new URL('ready/' + item.file + '.json', work)));
  const bytes = readFileSync(new URL('ready/' + item.file, work));
  const oldFile = previous[item.key];
  if (!oldFile || meta.key !== item.key || meta.text !== item.text || meta.speech !== item.speech) throw Error('Text mapping mismatch: ' + item.file);
  if (meta.voice_id !== voiceId || meta.model !== 'eleven_multilingual_v2' || meta.sha256 !== sha(bytes)) throw Error('Voice/output mismatch: ' + item.file);
  if (meta.settings.speed !== 1 || meta.settings.stability !== .5 || meta.settings.similarity_boost !== .75 || meta.settings.style !== 0 || !meta.settings.use_speaker_boost) throw Error('Settings mismatch: ' + item.file);
  if (meta.receipt.source === 'elevenlabs-api' && (!meta.receipt.request_id || !meta.receipt.history_item_id)) throw Error('Missing provider receipt: ' + item.file);
  if (!['elevenlabs-api', 'user-approved-preview'].includes(meta.receipt.source)) throw Error('Unknown provenance');
  if (meta.duration <= 1 || meta.duration >= 180 || bytes.length < 1000) throw Error('Invalid recording: ' + item.file);
  const previousHash = oldProvenance.version === version
    ? oldProvenance.records.find(row => row.key === item.key).previous_sha256
    : sha(readFileSync(new URL('public/' + oldFile.replace(/^\.\//, ''), root)));
  return { key: item.key, file: `./audio/${version}/${item.file}`, source_text_sha256: sha(Buffer.from(item.text)),
    speech_sha256: sha(Buffer.from(item.speech)), sha256: meta.sha256, previous_sha256: previousHash,
    duration: meta.duration, voice: meta.voice, voice_id: voiceId, model: meta.model,
    settings: meta.settings, receipt: meta.receipt };
});
if (rows.length !== 130 || new Set(rows.map(row => row.key)).size !== 130 || rows.some(row => row.sha256 === row.previous_sha256)) throw Error('Incomplete or unchanged catalog');
if (oldProvenance.version !== version) {
  const backup = new URL('previous-public-audio/', work);
  mkdirSync(backup, { recursive: true });
  writeFileSync(new URL('provenance.json', backup), JSON.stringify(oldProvenance, null, 2));
  writeFileSync(new URL('manifest.json', backup), JSON.stringify(previous, null, 2));
  for (const file of Object.values(previous)) copyFileSync(new URL('public/' + file.replace(/^\.\//, ''), root), new URL(file.split('/').pop(), backup));
}
mkdirSync(new URL('public/audio/' + version + '/', root), { recursive: true });
for (const item of corpus) copyFileSync(new URL('ready/' + item.file, work), new URL('public/audio/' + version + '/' + item.file, root));
writeFileSync(new URL('src/data/audioManifest.js', root), `// ElevenLabs — Fatih Yıldırım, Eleven Multilingual v2.\n// 130 Turkish recordings, 44.1 kHz mono MP3. See public/audio/provenance.json.\nexport const TURKISH_NEURAL_AUDIO_MANIFEST = ${JSON.stringify(Object.fromEntries(rows.map(row => [row.key, row.file])), null, 2)};\n`);
writeFileSync(new URL('public/audio/provenance.json', root), JSON.stringify({ version, provider: 'ElevenLabs', voice: rows[0].voice, voice_id: voiceId,
  model: 'eleven_multilingual_v2', generated_at: new Date().toISOString(), format: 'Original ElevenLabs MP3, 44100 Hz, mono, 128 kbps',
  settings: rows[0].settings, license_context: 'Generated during an active paid Starter subscription; three user-approved previews reused.',
  processing: 'Turkish abbreviations expanded; headings separated by line breaks; all spoken words preserved. Original provider audio bytes retained.', records: rows }, null, 2) + '\n');
writeFileSync(new URL('public/audio/CREDITS.txt', root), 'Turkish narration: Fatih Yıldırım — Deep, Clear and Rich.\nProvider: ElevenLabs, https://elevenlabs.io/\nVoice ID: 7VqWGAWwo2HMrylfKrcm\nModel: Eleven Multilingual v2.\nGenerated during an active paid Starter subscription on 21 November 2026 (Europe/Istanbul).\nAudio is pre-generated and packaged identically for web, Android and iOS. No provider credentials are distributed.\n');
for (const file of new Set(Object.values(previous))) if (!file.includes('/' + version + '/')) unlinkSync(new URL('public/' + file.replace(/^\.\//, ''), root));
console.log(JSON.stringify({ installed: rows.length, voice: rows[0].voice, total_seconds: Math.round(rows.reduce((sum, row) => sum + row.duration, 0)) }));
