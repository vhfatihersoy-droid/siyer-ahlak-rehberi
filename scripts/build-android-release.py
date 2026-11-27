#!/usr/bin/env python3
"""Build a signed store candidate using the existing, ignored upload key."""
import json
import os
from pathlib import Path
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[1]
config_path = ROOT / 'artifacts/secure/android/signing.json'
if not config_path.exists():
    raise SystemExit('Private upload-key configuration is missing; no release was built.')
config = json.loads(config_path.read_text())
version = json.loads((ROOT / 'package.json').read_text())['version']
output = ROOT / 'artifacts/releases' / version
output.mkdir(parents=True, exist_ok=True)
env = dict(os.environ, SIYER_KEYSTORE_PATH=config['path'],
           SIYER_KEYSTORE_PASSWORD=config['password'], SIYER_KEY_ALIAS=config['alias'],
           SIYER_KEY_PASSWORD=config['password'])
with (output / 'android-build.log').open('w') as log:
    result = subprocess.run(['./gradlew', '--no-daemon', 'assembleRelease', 'bundleRelease'],
                            cwd=ROOT / 'android', env=env, stdout=log, stderr=log)
if result.returncode:
    raise SystemExit('Release build failed. See artifacts/releases/' + version + '/android-build.log')
for source, name in [('apk/release/app-release.apk', 'siyer-vakti-' + version + '.apk'),
                     ('bundle/release/app-release.aab', 'siyer-vakti-' + version + '.aab')]:
    shutil.copy2(ROOT / 'android/app/build/outputs' / source, output / name)
print('Signed Android release candidate built: ' + str(output))
