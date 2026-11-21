"""Validate the complete staged catalog before installation; report timing/silence outliers."""
from pathlib import Path
import array,hashlib,json,math,wave,sys
ROOT=Path(__file__).resolve().parents[1]
WORK=ROOT/'artifacts/audio-male3-mutlu'
corpus=json.loads((WORK/'corpus.json').read_text())
metrics=[];issues=[]
for record in corpus:
 name=Path(record['file']).stem
 if '--partial' in sys.argv and not (WORK/'ready'/f'{name}.json').exists():continue
 meta=json.loads((WORK/'ready'/f'{name}.json').read_text())
 assert meta['voice']=='male_3' and meta['emotion']=='mutlu'
 assert ' '.join(c['text'] for c in meta['chunks'])==record['speech']
 data=(WORK/'ready'/f'{name}.m4a').read_bytes()
 assert hashlib.sha256(data).hexdigest()==meta['sha256']
 with wave.open(str(WORK/'ready'/f'{name}.wav'),'rb') as w:
  assert w.getframerate()==24000 and w.getnchannels()==1 and w.getsampwidth()==2
  pcm=array.array('h',w.readframes(w.getnframes()))
 rms=math.sqrt(sum(x*x for x in pcm)/len(pcm))/32768
 peak=max(map(abs,pcm))/32768
 clipping=sum(abs(x)>=32760 for x in pcm)/len(pcm)
 longest=run=0
 for i in range(0,len(pcm),240):
  block=pcm[i:i+240]
  if math.sqrt(sum(x*x for x in block)/max(1,len(block)))<60:run+=.01;longest=max(longest,run)
  else:run=0
 cps=len(record['speech'])/meta['duration']
 row={'file':record['file'],'seconds':round(meta['duration'],3),'characters_per_second':round(cps,2),'rms_db':round(20*math.log10(max(rms,1e-10)),2),'peak':round(peak,4),'clipped_sample_ratio':round(clipping,6),'longest_near_silence_seconds':round(longest,2)}
 metrics.append(row)
 if cps>32 or cps<6 or clipping>.005 or longest>3 or rms<.005:issues.append(row)
if '--partial' not in sys.argv:assert len(metrics)==130
out={'checked':len(metrics),'voice':'male_3','emotion':'mutlu','review_outliers':issues,'metrics':metrics}
(WORK/('signal-validation-partial.json' if '--partial' in sys.argv else 'signal-validation.json')).write_text(json.dumps(out,ensure_ascii=False,indent=2))
print(json.dumps({'checked':len(metrics),'review_outliers':issues},ensure_ascii=False))
