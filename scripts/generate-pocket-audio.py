"""Generate the Turkish catalog through the user-selected public Hugging Face Space.
One request at a time; sentence-boundary chunks respect the demo's 600-char limit.
Staged results never replace production assets until the whole catalog passes validation.
"""
import argparse, array, hashlib, json, os, re, shutil, subprocess, time, urllib.request, urllib.error, wave
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / 'artifacts/audio-male3-mutlu'
HOST = 'https://wite-tech-pocket-tts-turkish.hf.space'
FFMPEG = os.environ.get('FFMPEG_BIN') or shutil.which('ffmpeg') or '/Users/fatihersoy/.local/bin/ffmpeg'
VOICE, EMOTION = 'male_3', 'mutlu'

def request(url, payload=None, timeout=180):
    req=urllib.request.Request(url, data=None if payload is None else json.dumps(payload).encode(), headers={'Content-Type':'application/json','User-Agent':'SiyerAudioUpdate/0.1'})
    return urllib.request.urlopen(req, timeout=timeout)

def chunks(text, limit=580):
    sentences=re.split(r'(?<=[.!?])\s+', text)
    parts=[]; buf=''
    for sentence in sentences:
        if len(sentence)>limit:
            smaller=re.split(r'(?<=[,;:])\s+',sentence)
            if max(map(len,smaller))>limit: raise ValueError('Sentence exceeds demo limit without a natural split.')
        else: smaller=[sentence]
        for part in smaller:
            if buf and len(buf)+1+len(part)>limit:parts.append(buf);buf=''
            buf=(buf+' '+part).strip()
    if buf:parts.append(buf)
    return parts

def synthesize(text, dest):
    receipt=dest.with_suffix('.json')
    fingerprint=hashlib.sha256((VOICE+'|'+EMOTION+'|'+text).encode()).hexdigest()
    if dest.exists() and receipt.exists():
        cached=json.loads(receipt.read_text())
        if cached.get('input_sha256')==fingerprint and cached.get('sha256')==hashlib.sha256(dest.read_bytes()).hexdigest():return cached
    # Resume an already submitted job instead of submitting it again after a connection loss.
    event_id=None
    if receipt.exists():
        cached=json.loads(receipt.read_text())
        if cached.get('input_sha256')==fingerprint:event_id=cached.get('event_id')
    if not event_id:
        with request(HOST+'/gradio_api/call/v2/synthesize',{'text':text,'voice':VOICE,'emotion':EMOTION}) as r: event_id=json.load(r)['event_id']
        receipt.write_text(json.dumps({'input_sha256':fingerprint,'event_id':event_id,'voice':VOICE,'emotion':EMOTION,'text':text},ensure_ascii=False,indent=2))
    with request(HOST+'/gradio_api/call/synthesize/'+event_id,timeout=240) as stream:
        event=None;data=None
        for raw in stream:
            line=raw.decode().strip()
            if line.startswith('event:'):event=line[6:].strip()
            elif line.startswith('data:'):
                payload=json.loads(line[5:].strip())
                if event=='error':raise RuntimeError('Space error: '+str(payload))
                if event=='complete':data=payload;break
    if not data:raise RuntimeError('No completion received for '+event_id)
    output=data[0] if isinstance(data,list) else data
    if isinstance(output,dict) and 'data' in output:output=output['data'][0]
    url=output['url']
    with request(url,timeout=120) as r: dest.write_bytes(r.read())
    with wave.open(str(dest),'rb') as wav:
        if wav.getframerate()!=24000 or wav.getnchannels()!=1 or wav.getsampwidth()!=2:raise ValueError('Unexpected audio format')
        seconds=wav.getnframes()/wav.getframerate()
        if seconds<0.5 or seconds>180:raise ValueError('Invalid duration: '+str(seconds))
    result={'input_sha256':fingerprint,'event_id':event_id,'voice':VOICE,'emotion':EMOTION,'text':text,'url':url,'duration':seconds,'sha256':hashlib.sha256(dest.read_bytes()).hexdigest()}
    receipt.write_text(json.dumps(result,ensure_ascii=False,indent=2))
    return result

def pcm_trim(path):
    with wave.open(str(path),'rb') as w: samples=array.array('h',w.readframes(w.getnframes()))
    # Only trim digital near-silence at clip boundaries, retaining breathing room.
    active=[i for i in range(0,len(samples),240) if max(map(abs,samples[i:i+240]),default=0)>180]
    if not active:raise ValueError('Silent output')
    start=max(0,active[0]-2400);end=min(len(samples),active[-1]+240+3600)
    return samples[start:end]

def main():
    parser=argparse.ArgumentParser();parser.add_argument('--only',nargs='*');parser.add_argument('--max-chars',type=int,default=580);args=parser.parse_args()
    if not 100<=args.max_chars<=580:parser.error('--max-chars must be between 100 and 580')
    corpus=json.loads((WORK/'corpus.json').read_text())
    if args.only:corpus=[r for r in corpus if r['file'] in args.only]
    (WORK/'chunks').mkdir(parents=True,exist_ok=True);(WORK/'ready').mkdir(exist_ok=True)
    for idx,record in enumerate(corpus,1):
        name=Path(record['file']).stem
        pieces=chunks(record['speech'],args.max_chars);receipts=[];audio=array.array('h')
        for n,text in enumerate(pieces):
            dest=WORK/'chunks'/f'{name}-{n+1:02d}.wav'
            for attempt in range(3):
                try:receipt=synthesize(text,dest);break
                except Exception as error:
                    print(f'RETRY {name} chunk {n+1}: {type(error).__name__}: {error}',flush=True)
                    if attempt==2:raise
                    time.sleep(4*(attempt+1))
            receipts.append(receipt)
            if audio:audio.extend([0]*3600)
            audio.extend(pcm_trim(dest))
        wavpath=WORK/'ready'/f'{name}.wav'
        with wave.open(str(wavpath),'wb') as w:
            w.setnchannels(1);w.setsampwidth(2);w.setframerate(24000);w.writeframes(audio.tobytes())
        output=WORK/'ready'/f'{name}.m4a'
        subprocess.run([FFMPEG,'-v','error','-y','-i',str(wavpath),'-af','loudnorm=I=-18:TP=-1.5:LRA=9','-ar','24000','-ac','1','-c:a','aac','-b:a','96k','-movflags','+faststart',str(output)],check=True)
        metadata={**record,'voice':VOICE,'emotion':EMOTION,'source':HOST,'chunks':receipts,'duration':len(audio)/24000,'bytes':output.stat().st_size,'sha256':hashlib.sha256(output.read_bytes()).hexdigest()}
        (WORK/'ready'/f'{name}.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2))
        print(json.dumps({'completed':idx,'total':len(corpus),'file':output.name,'chunks':len(pieces),'seconds':round(len(audio)/24000,2)},ensure_ascii=False),flush=True)
if __name__=='__main__':main()
