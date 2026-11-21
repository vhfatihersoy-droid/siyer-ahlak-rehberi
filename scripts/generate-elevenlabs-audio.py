"""Generate the approved Turkish narrator into a resumable, unpublished staging area."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed
import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import urllib.error
import urllib.request
from datetime import datetime, timezone

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / 'artifacts/audio-elevenlabs-fatih-v1'
VOICE = '7VqWGAWwo2HMrylfKrcm'
VOICE_NAME = 'Fatih Yıldırım - Deep, Clear and Rich'
MODEL = 'eleven_multilingual_v2'
SETTINGS = {'speed': 1, 'stability': .5, 'similarity_boost': .75, 'style': 0, 'use_speaker_boost': True}

def sha(data):
    return hashlib.sha256(data).hexdigest()

def words(text):
    return re.findall(r'\w+', text, re.UNICODE)

def prepare():
    source = json.loads((ROOT / 'artifacts/audio-corpus.json').read_text())
    samples = json.loads((ROOT / 'artifacts/elevenlabs-fatih-yildirim/samples.json').read_text())
    approved = {Path(r['original_audio']).stem: r for r in samples['samples']}
    rows = []
    for item in source:
        row = dict(item)
        row['file'] = Path(item['file']).stem + '.mp3'
        # A heading line break preserves every word and ordinal. It also avoids
        # treating the heading as part of the following narration sentence.
        speech = re.sub(r'\s+([,.;:!?])', r'\1', item['speech']).strip()
        speech = re.sub(r'([.!?])\s*[.!?]+', r'\1', speech)
        speech = re.sub(r'(?<=[^\d])\. ', '\n', speech, count=1)
        assert words(speech) == words(item['speech']), item['file']
        row['speech'] = speech
        if Path(item['file']).stem in approved:
            sample = approved[Path(item['file']).stem]
            assert words(sample['text']) == words(item['speech']), item['file']
            row['speech'] = sample['text']
            row['approved_sample'] = sample
        rows.append(row)
    assert len(rows) == 130 and len({r['key'] for r in rows}) == 130
    WORK.mkdir(parents=True, exist_ok=True)
    (WORK / 'raw').mkdir(exist_ok=True)
    (WORK / 'ready').mkdir(exist_ok=True)
    (WORK / 'corpus.json').write_text(json.dumps(rows, ensure_ascii=False, indent=2))
    return rows

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None

def credential():
    path = ROOT / 'artifacts/secure/elevenlabs.env'
    if path.stat().st_mode & 0o077:
        raise RuntimeError('Credential file must be readable only by its owner.')
    key = path.read_text().strip().split('=', 1)[1]
    if not key or '\n' in key:
        raise RuntimeError('Invalid credential file.')
    return key

def request(path, key, payload=None):
    req = urllib.request.Request('https://api.elevenlabs.io' + path,
        data=json.dumps(payload, ensure_ascii=False).encode() if payload is not None else None,
        headers={'xi-api-key': key, 'Content-Type': 'application/json'})
    try:
        with urllib.request.build_opener(NoRedirect()).open(req, timeout=150) as response:
            return response.read(), dict(response.headers)
    except urllib.error.HTTPError as error:
        raise RuntimeError('ElevenLabs HTTP ' + str(error.code) + '; inspect provider history before retrying.') from None
    except (urllib.error.URLError, TimeoutError):
        raise RuntimeError('Provider response interrupted; inspect history before retrying.') from None

def existing(row):
    audio, meta = WORK / 'ready' / row['file'], WORK / 'ready' / (row['file'] + '.json')
    if not audio.exists() and not meta.exists():
        return None
    if not (audio.exists() and meta.exists()):
        raise RuntimeError('Incomplete prepared recording: ' + row['file'])
    saved = json.loads(meta.read_text())
    assert saved['key'] == row['key'] and saved['speech'] == row['speech']
    assert saved['voice_id'] == VOICE and saved['model'] == MODEL
    assert saved['sha256'] == sha(audio.read_bytes())
    return saved

def validate(audio, text):
    ffmpeg = shutil.which('ffmpeg') or '/Users/fatihersoy/.local/bin/ffmpeg'
    decoded = subprocess.run([ffmpeg, '-v', 'error', '-nostdin', '-i', str(audio),
        '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout
    duration = len(decoded) / 32000
    count = len(words(text))
    if not decoded or not any(decoded) or not 1 < duration < 180 or not .7 < count / duration < 6:
        raise RuntimeError('Unexpected audio duration/signal: ' + audio.name)
    return round(duration, 3)

def generate(row, key):
    saved = existing(row)
    if saved:
        return saved
    raw = WORK / 'raw' / row['file']
    receipt_path = raw.with_suffix('.receipt.json')
    marker = raw.with_suffix('.request-pending')
    if not raw.exists():
        if marker.exists():
            raise RuntimeError('Uncertain earlier request: ' + row['file'])
        if row.get('approved_sample'):
            sample = row['approved_sample']
            data = (ROOT / 'artifacts/elevenlabs-fatih-yildirim' / sample['audio_file']).read_bytes()
            assert sha(data) == sample['sha256']
            receipt = {'source': 'user-approved-preview', 'sample_file': sample['audio_file'], 'request_characters': 0}
        else:
            marker.write_text(datetime.now(timezone.utc).isoformat())
            payload = {'text': row['speech'], 'model_id': MODEL, 'voice_settings': SETTINGS}
            data, headers = request('/v1/text-to-speech/' + VOICE + '?output_format=mp3_44100_128', key, payload)
            if len(data) < 1000:
                raise RuntimeError('Unexpectedly short provider response: ' + row['file'])
            headers = {k.lower(): v for k, v in headers.items()}
            receipt = {'source': 'elevenlabs-api', 'request_id': headers.get('request-id') or headers.get('x-request-id'),
                'history_item_id': headers.get('history-item-id'), 'request_characters': len(row['speech']),
                'character_cost': headers.get('character-cost')}
        # Retain the provider's original bytes; never charge again for a mastering failure.
        raw.write_bytes(data)
        receipt_path.write_text(json.dumps(receipt, indent=2))
        if marker.exists():
            marker.unlink()
    if not receipt_path.exists():
        raise RuntimeError('Missing generation receipt: ' + row['file'])
    duration = validate(raw, row['speech'])
    dest = WORK / 'ready' / row['file']
    shutil.copy2(raw, dest)
    meta = {k: row[k] for k in ['key', 'file', 'text', 'speech']}
    meta.update({'provider': 'ElevenLabs', 'voice_id': VOICE, 'voice': VOICE_NAME, 'model': MODEL,
        'settings': SETTINGS, 'sha256': sha(dest.read_bytes()), 'duration': duration,
        'generated_at': datetime.now(timezone.utc).isoformat(), 'receipt': json.loads(receipt_path.read_text())})
    (WORK / 'ready' / (row['file'] + '.json')).write_text(json.dumps(meta, ensure_ascii=False, indent=2))
    return meta

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--execute', action='store_true')
    args = parser.parse_args()
    rows = prepare()
    pending = [r for r in rows if not existing(r)]
    billable = [r for r in pending if not r.get('approved_sample') and not (WORK / 'raw' / r['file']).exists()]
    total = sum(len(r['speech']) for r in billable)
    print(json.dumps({'records': len(rows), 'pending': len(pending), 'requests': len(billable),
        'request_characters': total, 'approved_previews': 3, 'voice': VOICE_NAME}), flush=True)
    if not args.execute:
        return
    key = credential()
    subscription = json.loads(request('/v1/user/subscription', key)[0])
    remaining = subscription['character_limit'] - subscription['character_count']
    if total > 35000 or total > remaining:
        raise RuntimeError('Insufficient allowed credits: need %d; remaining %d' % (total, remaining))
    lock = WORK / '.render-lock'
    handle = os.open(lock, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
    os.close(handle)
    try:
        with ThreadPoolExecutor(max_workers=2) as pool:
            jobs = {pool.submit(generate, row, key): row for row in pending}
            try:
                for i, job in enumerate(as_completed(jobs), 1):
                    meta = job.result()
                    print(json.dumps({'completed': i, 'pending_total': len(pending), 'file': meta['file'],
                        'seconds': meta['duration'], 'voice_id': meta['voice_id']}), flush=True)
            except BaseException:
                for job in jobs:
                    job.cancel()
                raise
        completed = [existing(row) for row in rows]
        assert all(completed)
        (WORK / 'generation-summary.json').write_text(json.dumps({'records': len(completed),
            'total_seconds': round(sum(r['duration'] for r in completed), 2), 'voice_id': VOICE,
            'model': MODEL, 'mobile_published': False}, indent=2))
    finally:
        lock.unlink()

if __name__ == '__main__':
    main()
