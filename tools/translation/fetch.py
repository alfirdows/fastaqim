"""English meanings of the Qur'an, from QuranEnc.com, which lets anyone download and re-publish them on these conditions:
no change to the text, name the publisher and QuranEnc.com, show the version number, and keep to the latest version.
(https://quranenc.com/en/browse/english_saheeh)

Writes tools/translation/english_saheeh.json: {"info": {...}, "s": {"1": ["...", ...], ...}} exactly as QuranEnc gives it.
Run by .github/workflows/translation-data.yml, then tools/translation/apply.py puts it into q/."""
import json, time, urllib.request
KEY = 'english_saheeh'
API = 'https://quranenc.com/api/v1/'


def get(path):
    for t in range(6):
        try:
            rq = urllib.request.Request(API + path, headers={'User-Agent': 'Mozilla/5.0 (translation data build)'})
            return json.load(urllib.request.urlopen(rq, timeout=60))
        except Exception as e:
            print('retry', path, e)
            time.sleep(3 + 3 * t)
    raise SystemExit('failed ' + path)


info = next(t for t in get('translations/list/en?localization=en')['translations'] if t['key'] == KEY)
out = {'info': info, 's': {}}
for n in range(1, 115):
    rows = sorted(get(f'translation/sura/{KEY}/{n}')['result'], key=lambda r: int(r['aya']))
    assert [int(r['aya']) for r in rows] == list(range(1, len(rows) + 1)), n
    out['s'][str(n)] = [r['translation'] for r in rows]
    time.sleep(.2)
assert sum(map(len, out['s'].values())) == 6236
json.dump(out, open('tools/translation/english_saheeh.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print(info)
