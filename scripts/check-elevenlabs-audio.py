"""Screen representative recordings locally. ASR differences are review flags, not verdicts."""
from pathlib import Path
import json, re, subprocess, time, sys
import numpy as np
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parents[1]
LANGUAGE = 'en' if '--english' in sys.argv else 'tr'
WORK = ROOT / ('artifacts/audio-elevenlabs-fatih-en-v1' if LANGUAGE == 'en' else 'artifacts/audio-elevenlabs-fatih-v1')
SAMPLES = ['sunnah-1', 'sunnah-7', 'mood-2', 'quran-3', 'dua-3', 'hadith-6',
    'thematic-15', 'modern-11', 'role-6', 'remedy-5', 'kids-story-1', 'kids-story-12',
    'fard-item-1', 'fard-cat-namaz-ic', 'fard-item-32']
if '--pilot' in sys.argv:
    SAMPLES = ['sunnah-1', 'sunnah-2', 'sunnah-3']
model = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=3,
    download_root=str(ROOT / 'artifacts/audio-qa-models'), local_files_only=True)
report = []

def tokens(text):
    if LANGUAGE == 'en':
        return re.findall(r"[a-z0-9]+(?:'[a-z]+)?", text.lower().replace('’', "'"))
    text = text.replace('İ', 'i').replace('I', 'ı').lower().replace('â', 'a').replace('î', 'i').replace('û', 'u')
    return re.findall(r'\w+', text)

for name in SAMPLES:
    meta_path = WORK / 'ready' / (name + '.mp3.json')
    deadline = time.monotonic() + 1200
    while not meta_path.exists():
        if time.monotonic() > deadline:
            raise RuntimeError('Recording not available: ' + name)
        time.sleep(2)
    meta = json.loads(meta_path.read_text())
    decoded = subprocess.check_output(['/Users/fatihersoy/.local/bin/ffmpeg', '-v', 'error',
        '-i', str(WORK / 'ready' / (name + '.mp3')), '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'])
    segments, info = model.transcribe(np.frombuffer(decoded, dtype=np.float32), language=LANGUAGE,
        beam_size=5, vad_filter=True, condition_on_previous_text=False)
    transcript = ' '.join(segment.text.strip() for segment in segments)
    expected, actual = tokens(meta['speech']), tokens(transcript)
    previous = list(range(len(actual) + 1))
    for i, a in enumerate(expected, 1):
        row = [i]
        for j, b in enumerate(actual, 1):
            row.append(min(row[-1] + 1, previous[j] + 1, previous[j - 1] + (a != b)))
        previous = row
    result = {'file': name + '.mp3', 'sha256': meta['sha256'], 'expected': meta['speech'],
        'transcript': transcript, 'word_error_ratio': round(previous[-1] / max(1, len(expected)), 3)}
    report.append(result)
    (WORK / 'transcription-review.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
    print(json.dumps({'file': result['file'], 'word_error_ratio': result['word_error_ratio']}), flush=True)
