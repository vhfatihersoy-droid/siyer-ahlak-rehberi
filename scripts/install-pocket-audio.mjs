import { readFileSync, writeFileSync, mkdirSync, copyFileSync, unlinkSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { TURKISH_NEURAL_AUDIO_MANIFEST as previous } from '../src/data/audioManifest.js';
const root=new URL('../',import.meta.url);
const corpus=JSON.parse(readFileSync(new URL('artifacts/audio-male3-mutlu/corpus.json',root)));
const version='male3-mutlu-v1';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const items=[];
// Validate every output before touching the active audio files.
for(const item of corpus){
  const generated=new URL('artifacts/audio-male3-mutlu/ready/'+item.file,root);
  const meta=JSON.parse(readFileSync(new URL('artifacts/audio-male3-mutlu/ready/'+item.file.replace('.m4a','.json'),root)));
  const bytes=readFileSync(generated);
  const old=new URL('public/'+(previous[item.previous_key] || previous[item.key]).replace(/^\.\//,''),root);
  const oldHash=sha(readFileSync(old));
  if(meta.voice!=='male_3'||meta.emotion!=='mutlu'||meta.sha256!==sha(bytes)||meta.key!==item.key||meta.text!==item.text||meta.speech!==item.speech)throw Error('Invalid generation metadata: '+item.file);
  if(meta.chunks.some(x=>x.voice!=='male_3'||x.emotion!=='mutlu'||!x.event_id||!x.sha256))throw Error('Missing remote generation receipt: '+item.file);
  if(meta.duration<1||meta.duration>180||bytes.length<3000)throw Error('Invalid audio output: '+item.file);
  if(oldHash===meta.sha256)throw Error('Unchanged audio: '+item.file);
  items.push({key:item.key,file:`./audio/${version}/${item.file}`,source_text_sha256:sha(Buffer.from(item.text)),sha256:meta.sha256,previous_sha256:oldHash,duration:meta.duration,voice:meta.voice,emotion:meta.emotion});
}
if(items.length!==130||new Set(items.map(x=>x.file)).size!==130)throw Error('Incomplete catalog');
mkdirSync(new URL('public/audio/'+version+'/',root),{recursive:true});
for(const item of corpus)copyFileSync(new URL('artifacts/audio-male3-mutlu/ready/'+item.file,root),new URL('public/audio/'+version+'/'+item.file,root));
const manifest=Object.fromEntries(items.map(x=>[x.key,x.file]));
writeFileSync(new URL('src/data/audioManifest.js',root),`// Pocket TTS Turkish — Hugging Face Space, male_3 / mutlu.\n// 130 Turkish recordings, 24 kHz mono AAC, 96 kbps. See public/audio/provenance.json.\nexport const TURKISH_NEURAL_AUDIO_MANIFEST = ${JSON.stringify(manifest,null,2)};\n`);
writeFileSync(new URL('public/audio/provenance.json',root),JSON.stringify({version,voice:'male_3',emotion:'mutlu',model:'wite-tech/pocket-tts-turkish',space:'https://huggingface.co/spaces/wite-tech/pocket-tts-turkish',space_revision:'abc9a2f8372e8284ce2926df2c81f69a974bfeac',generated_at:new Date().toISOString(),format:'AAC M4A, 24000 Hz, mono, 96 kbps',processing:'Expanded Turkish abbreviations; sentence-boundary chunks <=580 characters; trimmed near-silence with margins; 150 ms joins; loudness target -18 LUFS / -1.5 dBTP.',records:items},null,2)+'\n');
writeFileSync(new URL('public/audio/CREDITS.txt',root),`Turkish speech generated with Pocket TTS Turkish by Khaled Moawad, Ammar Rashed and Ekrem Çetinkaya.\nModel: https://huggingface.co/wite-tech/pocket-tts-turkish\nDemo: https://huggingface.co/spaces/wite-tech/pocket-tts-turkish\nLicense: Creative Commons Attribution 4.0 (CC BY 4.0), https://creativecommons.org/licenses/by/4.0/\nDerived from Pocket TTS by Kyutai, also CC BY 4.0.\nGenerated voice: male_3; emotion: mutlu. Audio trimming, concatenation, loudness normalization and AAC encoding by this project.\n`);
for(const file of new Set(Object.values(previous)))if(!file.includes('/'+version+'/'))unlinkSync(new URL('public/'+file.replace(/^\.\//,''),root));
console.log(JSON.stringify({installed:items.length,voice:'male_3',emotion:'mutlu',version,totalSeconds:Math.round(items.reduce((s,x)=>s+x.duration,0))}));
