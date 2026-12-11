"""Move the big base64 images out of the five section files into media/<section>/.

Each section file shrinks a lot (app.html ~21 MB -> ~1.5 MB), so the first open on mobile data is fast.
Only the image bytes move: every data URI is replaced by a relative path to the same bytes, and
`--check` proves that nothing else in the file changed (code, text and the «بيتي» calculations stay byte-identical).
The service worker (sw.js) caches the images for offline use (see tools/inject_nav.py, shared/elite-pwa.js).

Usage:
  python3 tools/externalize_media.py           # rewrite the five files, write media/<section>/*
  python3 tools/externalize_media.py --check   # compare against git HEAD; exits 1 on any non-image change
  python3 tools/externalize_media.py elite-moms.html   # one file only (a file already done has nothing left to move)
Run after every rebuild of a section file, before tools/inject_nav.py.
"""
import base64, hashlib, json, pathlib, re, subprocess, sys

root = pathlib.Path(__file__).resolve().parent.parent
FILES = {'app.html': 'app', 'home.html': 'home', 'me.html': 'me', 'money.html': 'money', 'relationship.html': 'relationship',
         'elite-moms.html': 'world'}
EXT = {'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/svg+xml': 'svg'}
MIN_B64 = 8000  # small icons stay inline
DATA = re.compile(r'data:(image/(?:webp|png|jpeg|gif|svg\+xml));base64,([A-Za-z0-9+/=]+)')
MEDIA = re.compile(r'\./media/[a-z]+/[0-9a-f]{16}\.(?:webp|png|jpg|gif|svg)')


def externalize(name, section):
    path = root / name
    s = path.read_text(encoding='utf-8')
    out_dir = root / 'media' / section
    out_dir.mkdir(parents=True, exist_ok=True)
    listed = []

    def repl(m):
        b64 = m.group(2)
        if len(b64) < MIN_B64:
            return m.group(0)
        raw = base64.b64decode(b64)
        fname = hashlib.sha256(raw).hexdigest()[:16] + '.' + EXT[m.group(1)]
        (out_dir / fname).write_bytes(raw)
        rel = f'./media/{section}/{fname}'
        if rel not in listed:
            listed.append(rel)
        return rel

    s2 = DATA.sub(repl, s)
    path.write_text(s2, encoding='utf-8')
    (out_dir / 'list.json').write_text(json.dumps(listed), encoding='utf-8')
    print(f'{name}: {len(s) // 1024} KB -> {len(s2) // 1024} KB, {len(listed)} images in media/{section}/')


def normalize(text, from_media):
    if from_media:
        return MEDIA.sub('IMG', text)
    return DATA.sub(lambda m: 'IMG' if len(m.group(2)) >= MIN_B64 else m.group(0), text)


def check():
    ok = True
    for name, section in FILES.items():
        got = subprocess.run(['git', '-C', str(root), 'show', f'HEAD:{name}'], capture_output=True)
        if got.returncode:
            print(f'{name}: not in git HEAD yet, nothing to compare'); continue
        old = got.stdout.decode('utf-8')
        new = (root / name).read_text(encoding='utf-8')
        # strip the injected shared blocks, which inject_nav.py owns
        strip = lambda t: re.sub(r'<link rel="manifest"[^>]*>\n?', '', re.sub(r'<!--elite-(?:nav|head|pwa)-->.*?<!--/elite-(?:nav|head|pwa)-->\n?', '', t, flags=re.S), count=1)
        a, b = normalize(strip(old), False), normalize(strip(new), True)
        same = a == b
        # every image path must exist and hold the same bytes, in the same order
        olds = [m.group(2) for m in DATA.finditer(strip(old)) if len(m.group(2)) >= MIN_B64]
        news = MEDIA.findall(strip(new))
        bytes_ok = len(olds) == len(news) and all(
            (root / n[2:]).read_bytes() == base64.b64decode(o) for o, n in zip(olds, news))
        print(f'{name}: code and text unchanged={same}, images identical={bytes_ok}')
        ok = ok and same and bytes_ok
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    if '--check' in sys.argv:
        check()
    else:
        only = [a for a in sys.argv[1:] if a in FILES]
        for n, sec in FILES.items():
            if not only or n in only:
                externalize(n, sec)
