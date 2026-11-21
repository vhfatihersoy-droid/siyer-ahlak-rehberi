"""English catalog, using the same narrator and protected credentials as Turkish.

Each request reserves its full character count before using the API, then settles
against the provider's actual credit receipt. Never raises the key's 35,000 cap.
"""
import argparse, importlib.util, json, math, os, re, threading
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('narrator', ROOT / 'scripts/generate-elevenlabs-audio.py')
g = importlib.util.module_from_spec(spec)
spec.loader.exec_module(g)
g.WORK = ROOT / 'artifacts/audio-elevenlabs-fatih-en-v1'

def prepare():
    rows = json.loads((ROOT / 'artifacts/audio-corpus-en.json').read_text())
    assert len(rows) == 130 and len({r['key'] for r in rows}) == 130
    for row in rows:
        before = row['speech']
        row['speech'] = re.sub(r'(?<=[^\d])\. ', '\n', before, count=1)
        assert g.words(row['speech']) == g.words(before)
    for sub in ['raw', 'ready']:
        (g.WORK / sub).mkdir(parents=True, exist_ok=True)
    (g.WORK / 'corpus.json').write_text(json.dumps(rows, ensure_ascii=False, indent=2))
    return rows

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--execute', action='store_true')
    parser.add_argument('--pilot', action='store_true')
    args = parser.parse_args()
    rows = prepare()
    selected = rows[:3] if args.pilot else rows
    pending = [r for r in selected if not g.existing(r)]
    print(json.dumps({'records': len(rows), 'selected': len(selected), 'pending': len(pending),
        'request_characters': sum(len(r['speech']) for r in pending), 'language': 'en'}), flush=True)
    if not args.execute:
        return
    key = g.credential()
    subscription = json.loads(g.request('/v1/user/subscription', key)[0])
    assert subscription['tier'] == 'starter' and not subscription['can_extend_character_limit']
    used = 0
    for folder in ['audio-elevenlabs-fatih-v1', 'audio-elevenlabs-fatih-en-v1']:
        for path in (ROOT / 'artifacts' / folder / 'raw').glob('*.receipt.json'):
            receipt = json.loads(path.read_text())
            if receipt['source'] == 'elevenlabs-api':
                used += math.ceil(float(receipt.get('character_cost') or receipt['request_characters']))
    budget = min(subscription['character_limit'] - subscription['character_count'], 35000 - used)
    print(json.dumps({'remaining_credits': budget, 'known_key_credits_used': used}), flush=True)
    mutex = threading.Lock()
    original_request = g.request
    def limited_request(path, credential, payload=None):
        nonlocal budget
        reserve = len(payload['text']) if payload else 0
        with mutex:
            if reserve > budget:
                raise RuntimeError('Insufficient remaining approved credit budget.')
            budget -= reserve
        result = original_request(path, credential, payload)
        headers = {k.lower(): v for k, v in result[1].items()}
        actual = math.ceil(float(headers.get('character-cost', reserve)))
        with mutex:
            budget += reserve - actual
        return result
    g.request = limited_request
    lock = g.WORK / '.render-lock'
    handle = os.open(lock, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
    os.close(handle)
    try:
        with ThreadPoolExecutor(max_workers=2) as pool:
            jobs = [pool.submit(g.generate, row, key) for row in pending]
            try:
                for i, job in enumerate(as_completed(jobs), 1):
                    meta = job.result()
                    print(json.dumps({'completed': i, 'pending_total': len(pending), 'file': meta['file'],
                        'seconds': meta['duration'], 'credits': meta['receipt']['character_cost']}), flush=True)
            except BaseException:
                for job in jobs:
                    job.cancel()
                raise
        completed = [g.existing(row) for row in rows]
        if all(completed):
            (g.WORK / 'generation-summary.json').write_text(json.dumps({'records': len(completed),
                'total_seconds': round(sum(r['duration'] for r in completed), 2), 'language': 'en',
                'voice_id': g.VOICE, 'model': g.MODEL, 'mobile_published': False}, indent=2))
    finally:
        lock.unlink()

if __name__ == '__main__':
    main()
