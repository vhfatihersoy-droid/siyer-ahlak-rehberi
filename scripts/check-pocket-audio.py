"""Independent transcription review; ASR differences are signals, not proof of TTS errors."""
from faster_whisper import WhisperModel
from pathlib import Path
import json,re,time,os,shutil,subprocess,argparse
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
WORK=ROOT/'artifacts/audio-male3-mutlu'
parser=argparse.ArgumentParser()
parser.add_argument('--all',action='store_true')
parser.add_argument('--only',nargs='+')
args=parser.parse_args()
model=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4,download_root=str(ROOT/'artifacts/audio-qa-models'))
ffmpeg=os.environ.get('FFMPEG_BIN') or shutil.which('ffmpeg') or '/Users/fatihersoy/.local/bin/ffmpeg'
SAMPLES=['fard-item-1','kids-story-1','sunnah-1','sunnah-7','mood-2','quran-3','dua-3','hadith-6','thematic-15','modern-11','role-6','remedy-5','kids-story-12','fard-cat-namaz-ic','fard-item-32']
corpus={Path(r['file']).stem:r for r in json.loads((WORK/'corpus.json').read_text())}
pending=[Path(x).stem for x in args.only] if args.only else list(corpus) if args.all else list(SAMPLES)
if any(name not in corpus for name in pending):parser.error('Unknown recording name')
report_path=WORK/('transcription-review-selected.json' if args.only else 'transcription-review-all.json' if args.all else 'transcription-review.json')
report=[]
while pending:
 available=[]
 for candidate in pending:
  source=WORK/'ready'/f'{candidate}.json'
  if source.exists():
   meta=json.loads(source.read_text())
   if meta['speech']==corpus[candidate]['speech']:available.append((candidate,meta))
 if not available:
  time.sleep(3);continue
 name,meta=available[0]
 decoded=subprocess.check_output([ffmpeg,'-v','error','-i',str(WORK/'ready'/f'{name}.m4a'),'-f','f32le','-ac','1','-ar','16000','pipe:1'])
 samples=np.frombuffer(decoded,dtype=np.float32)
 segments,info=model.transcribe(samples,language='tr',beam_size=5,vad_filter=True,condition_on_previous_text=False)
 text=' '.join(x.text.strip() for x in segments)
 def tokens(s):
  s=s.replace('İ','i').replace('I','ı').lower().replace('â','a').replace('î','i').replace('û','u')
  return re.findall(r'\w+',s)
 expected=tokens(meta['speech']);actual=tokens(text)
 # Levenshtein word error rate is deliberately recorded for manual review.
 prev=list(range(len(actual)+1))
 for i,a in enumerate(expected,1):
  row=[i]
  for j,b in enumerate(actual,1):row.append(min(row[-1]+1,prev[j]+1,prev[j-1]+(a!=b)))
  prev=row
 result={'file':name+'.m4a','sha256':meta['sha256'],'expected':meta['speech'],'transcript':text,'word_error_ratio':round(prev[-1]/max(1,len(expected)),3),'expected_words':len(expected),'recognized_words':len(actual)}
 report.append(result);report_path.write_text(json.dumps(report,ensure_ascii=False,indent=2))
 pending.remove(name)
 print(json.dumps({k:result[k] for k in ['file','word_error_ratio','expected_words','recognized_words']},ensure_ascii=False),flush=True)
