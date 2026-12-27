"""Check the public surface on an isolated loopback port."""
from http.client import HTTPConnection
import wave
from html.parser import HTMLParser
from threading import Thread
from urllib.parse import urlsplit
from public_site import content
from preview import Preview, ROOT, FILES, ThreadingHTTPServer


class Links(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for attr, value in attrs:
            if attr in ("href", "src") and value and value.startswith("/"):
                paths.add(urlsplit(value).path)


class QuietPreview(Preview):
    def log_message(self, *args):
        pass


# A valid WAV header alone does not guarantee an audible cue.
for path in FILES:
    if path.endswith('.wav'):
        with wave.open(str(ROOT / path)) as clip:
            assert clip.getsampwidth() == 2, path
            samples = memoryview(clip.readframes(clip.getnframes())).cast('h')
            assert max(map(abs, samples), default=0) > 500, f'Silent effect: {path}'

paths = {'/' + path.removesuffix('index.html') for path in FILES}
for path in list(paths):
    if path.endswith("/"):
        Links().feed(content(path[1:] + "index.html").decode())

with ThreadingHTTPServer(("127.0.0.1", 0), QuietPreview) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        for path in sorted(paths | {"/package.json", "/scripts/", "/node_modules/", "/assets/", "/r/velin-skill.json", "/components/dial/", "/assets/js/studies.js"}):
            conn = HTTPConnection(*server.server_address, timeout=5)
            conn.request("HEAD", path)
            response = conn.getresponse()
            assert response.status == (200 if path in paths else 404), (path, response.status)
            assert response.getheader("X-Content-Type-Options") == "nosniff"
            policy = response.getheader("Content-Security-Policy")
            if path.startswith('/demos/'):
                assert "sandbox allow-scripts" in policy and 'allow-same-origin' not in policy
            elif path.startswith(('/source/', '/react/')):
                assert response.getheader('Content-Disposition') == 'attachment'
            else:
                assert "frame-ancestors 'none'" in policy and "script-src 'self'" in policy
            conn.close()
    finally:
        server.shutdown()
print(f"Verified {len(paths)} public paths, restricted paths and preview headers.")
