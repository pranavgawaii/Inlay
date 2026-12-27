"""One public file manifest and security policy for preview and distribution."""
import base64
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOG = json.loads((ROOT / 'catalog.json').read_text())
IDS = [item['id'] for item in CATALOG]
if not IDS or len(set(IDS)) != len(IDS) or any(not re.fullmatch('[a-z0-9]+(-[a-z0-9]+)*', x) for x in IDS):
    raise ValueError("Invalid component manifest")

FILES = set("""
demos/react/index.html index.html 404.html account/index.html components/index.html docs/index.html
auth/callback/index.html privacy/index.html community/index.html catalog.json
registry.json r/inlay-skill.json skills/inlay-components/SKILL.md CONTRIBUTING.md SECURITY.md
CODE_OF_CONDUCT.md LICENSE docs/media/banner.svg assets/mark.svg assets/favicon.svg assets/email/welcome-background.jpg assets/vendor/prism.js
assets/fonts/jost-latin.woff2 licenses/Jost-OFL.txt assets/fonts/excalifont-latin.woff2 licenses/Excalifont-OFL.txt assets/fonts/geist-pixel-square.woff2 assets/fonts/syne-400.ttf assets/fonts/syne-500.ttf assets/audio/roll.wav assets/audio/morning.mp3 assets/audio/dots.wav assets/audio/hat.wav assets/audio/snow.wav assets/audio/poppy.wav assets/audio/pool.wav assets/audio/folder.wav assets/audio/click.wav
licenses/Lucide-ISC.txt licenses/Simple-Icons-CC0.txt licenses/Syne-OFL.txt licenses/prismjs.txt
""".split())
FILES.update(("fonts/index.html", "assets/css/fonts.css", "assets/js/fonts.js"))
for face in json.loads((ROOT / "scripts/fonts.json").read_text()):
    if "file" in face:
        file = Path(face["file"])
        FILES.update((f"assets/fonts/{file}", f"assets/fonts/{file.stem}.zip", f"licenses/{face['license']}-OFL.txt"))
FILES.update(f'assets/css/{name}.css' for name in 'access account library footer'.split())
FILES.update(f'assets/js/{name}.js' for name in
             'search metrics access account callback catalog component docs home icons library owl-404 profile session theme wordmark'.split())
FILES.update(f'assets/social/{name}.webp' for name in ('inlay','components','docs','community','fonts','privacy'))
for slug in IDS:
    FILES.update((f'demos/react/{slug}/index.html', f'assets/social/{slug}.webp', f'components/{slug}/index.html', f'demos/{slug}/index.html',
                  f'source/{slug}.html', f'react/{slug}.tsx', f'r/{slug}-react.json', f'r/{slug}.json'))


def clerk_domain(key):
    raw = base64.b64decode(key[8:] + '===', altchars=b'-_').decode('ascii')
    if not re.fullmatch(r'[a-z0-9-]+(?:\.[a-z0-9-]+)+\$', raw):
        raise ValueError('Invalid Clerk frontend domain')
    return raw[:-1]


DEV_KEY = re.search(r"const publishableKey = '([^']+)'", (ROOT / 'assets/js/session.js').read_text())[1]
COMMON = {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
}
DEMO_POLICY = ("sandbox allow-scripts; default-src 'none'; base-uri 'none'; form-action 'none'; "
               "frame-ancestors 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src 'self' data:")
SOURCE_POLICY = "sandbox; default-src 'none'; frame-ancestors 'none'; base-uri 'none'"


def demo_policy(path):
    if path in ('demos/contribution-heatmap/index.html', 'demos/react/contribution-heatmap/index.html'):
        return DEMO_POLICY + '; connect-src https://github-contributions-api.jogruber.de/v4/'
    return DEMO_POLICY


def app_policy(key):
    api = 'https://' + clerk_domain(key)
    challenge = 'https://challenges.cloudflare.com https://*.protect.clerk.com'
    return ("default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; "
            f"script-src 'self' https://static.cloudflareinsights.com {api} {challenge}; form-action 'self'; connect-src 'self' https://cloudflareinsights.com https://api.github.com {api} https://*.protect.clerk.com:*; "
            f"frame-src 'self' {api} {challenge}; img-src 'self' data: blob: https://img.clerk.com https://images.clerk.dev; "
            "style-src 'self' 'unsafe-inline'; worker-src 'self' blob:;")


def content(path):
    base = ROOT / 'site' if path.endswith('.html') and not path.startswith(('demos/', 'source/')) else ROOT
    if path in {"LICENSE", "CONTRIBUTING.md", "SECURITY.md", "CODE_OF_CONDUCT.md", "docs/media/banner.svg"}:
        base = ROOT.parent
    file = base / path
    if path in FILES and path.startswith('source/') and not file.exists():
        file = ROOT / 'demos' / file.stem / 'index.html'
    if path not in FILES or file.resolve() != file:
        raise ValueError('Not a public file')
    data = file.read_bytes()
    if path.startswith('demos/'):
        bridge = (ROOT / 'scripts/preview-bridge.js').read_bytes()
        if b'</script>' in data:
            pos = data.rindex(b'</script>') + len(b'</script>')
        elif b'</body>' in data:
            pos = data.rindex(b'</body>')
        else:
            raise ValueError(f'Missing injection point in {path}')
        data = data[:pos] + b'<script>' + bridge + b'</script>' + data[pos:]
    return data
