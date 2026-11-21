"""Validate provider identity, exact bytes, decoding and signal across the staged catalog."""
from pathlib import Path
import array, hashlib, json, math, re, subprocess, sys

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / ('artifacts/audio-elevenlabs-fatih-en-v1' if '--english' in sys.argv else 'artifacts/audio-elevenlabs-fatih-v1')
rows = json.loads((WORK / 'corpus.json').read_text())
metrics, outliers = [], []
for row in rows:
    audio = WORK / 'ready' / row['file']
    meta = json.loads((WORK / 'ready' / (row['file'] + '.json')).read_text())
    assert meta['voice_id'] == '7VqWGAWwo2HMrylfKrcm' and meta['model'] == 'eleven_multilingual_v2'
    assert meta['speech'] == row['speech'] and meta['key'] == row['key'] and meta['text'] == row['text']
    assert hashlib.sha256(audio.read_bytes()).hexdigest() == meta['sha256']
    pcm = array.array('h', subprocess.check_output(['/Users/fatihersoy/.local/bin/ffmpeg', '-v', 'error',
        '-nostdin', '-i', str(audio), '-f', 's16le', '-ac', '1', '-ar', '16000', '-']))
    duration = len(pcm) / 16000
    rms = math.sqrt(sum(x*x for x in pcm) / len(pcm)) / 32768
    peak = max(map(abs, pcm)) / 32768
    clipped = sum(abs(x) >= 32760 for x in pcm) / len(pcm)
    run = longest = 0
    for i in range(0, len(pcm), 160):
        block = pcm[i:i+160]
        if math.sqrt(sum(x*x for x in block) / max(1, len(block))) < 60:
            run += .01
            longest = max(longest, run)
        else:
            run = 0
    rate = len(re.findall(r'\w+', meta['speech'])) / duration
    metric = {'file': row['file'], 'seconds': round(duration, 3), 'words_per_second': round(rate, 3),
        'rms_db': round(20 * math.log10(max(rms, 1e-10)), 2), 'peak': round(peak, 4),
        'clipped_ratio': round(clipped, 6), 'longest_near_silence_seconds': round(longest, 2)}
    metrics.append(metric)
    if clipped > .001 or rms < .005 or longest > 4 or not .7 < rate < 6:
        outliers.append(metric)
assert len(metrics) == 130
report = {'checked': len(metrics), 'voice_id': '7VqWGAWwo2HMrylfKrcm', 'review_outliers': outliers, 'metrics': metrics}
(WORK / 'signal-validation.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
print(json.dumps({'checked': len(metrics), 'review_outliers': outliers, 'total_seconds': round(sum(r['seconds'] for r in metrics), 2)}))
if outliers:
    raise SystemExit(1)
