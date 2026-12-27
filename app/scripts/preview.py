"""Loopback-only preview of Inlay's release manifest."""
import re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from mimetypes import guess_type
from urllib.parse import urlsplit
from public_site import COMMON, demo_policy, DEV_KEY, FILES, ROOT, SOURCE_POLICY, app_policy, content


class Preview(BaseHTTPRequestHandler):
    def do_GET(self):
        self.do_HEAD()

    def do_HEAD(self):
        url = urlsplit(self.path)
        path = url.path.removeprefix('/')
        if path + '/index.html' in FILES:
            self.send_response(308)
            self.send_header('Location', '/' + path + '/' + ('?' + url.query if url.query else ''))
            self.end_headers()
            return
        if not path or path.endswith('/'):
            path += 'index.html'
        found = path in FILES
        if not found:
            path = '404.html'
        data = content(path)
        # Until a public origin is configured, keep preview actions local.
        if path.endswith('index.html') and not path.startswith('demos/'):
            # Keep the no-JavaScript fallback usable on loopback too.
            base = f'http://127.0.0.1:{self.server.server_port}'.encode()
            data = data.replace(b'npx shadcn@latest add https://inlay.lol/r/', b'npx shadcn@latest add ' + base + b'/r/')
            repo = b'https://github.com/pranavgawaii/inlay'
            data = data.replace(repo + b'/blob/main/CONTRIBUTING.md', b'/CONTRIBUTING.md')
            data = data.replace(repo + b'/blob/main/app/react/', b'/react/')
            data = re.sub(re.escape(repo) + rb'/edit/main/app/react/[^"]+', b'/community/', data)
            data = re.sub(re.escape(repo) + rb'/issues/[^"]+', b'/community/#feedback', data)
            data = data.replace(b'href="/community/#feedback">Open an issue', b'href="mailto:pranavgawai1518@gmail.com?subject=Inlay%20feedback">Send feedback')
        status = 200 if found else 404
        if path.endswith('.mp3'):
            size = len(data)
            match = re.fullmatch(r'bytes=([0-9]{1,16})-([0-9]{0,16})', self.headers.get('Range', ''))
            if match:
                start = int(match[1])
                end = min(int(match[2] or size - 1), size - 1)
                if start > end:
                    self.send_response(416)
                    self.send_header('Content-Range', f'bytes */{size}')
                    self.end_headers()
                    return
                status = 206
                data = data[start:end + 1]
            self.send_response(status)
            self.send_header('Accept-Ranges', 'bytes')
            if match:
                self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        else:
            self.send_response(status)
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Content-Type', guess_type(path)[0] or 'text/plain')
        self.send_header('Cache-Control', 'no-store')
        for name, value in COMMON.items():
            self.send_header(name, value)
        policy = app_policy(DEV_KEY)
        if path.startswith('demos/'):
            policy = demo_policy(path)
        elif path.startswith(('source/', 'react/')):
            policy = SOURCE_POLICY
            self.send_header('Content-Disposition', 'attachment')
        self.send_header('Content-Security-Policy', policy)
        self.end_headers()
        if self.command == 'GET':
            self.wfile.write(data)

    def log_request(self, code='-', size='-'):
        self.log_message('%s %s %s', self.command, urlsplit(self.path).path, code)


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 5204), Preview) as server:
        server.serve_forever()
