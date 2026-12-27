"""Exercise the locked shadcn CLI against a disposable local consumer."""
from public_site import IDS
import json
import os
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from preview import Preview, ROOT, ThreadingHTTPServer


class QuietPreview(Preview):
    def log_message(self, *args):
        pass


def install(directory, port):
    cli = ROOT / 'node_modules/.bin/shadcn'
    if os.name == 'nt':
        cli = cli.with_suffix('.cmd')
    (directory / 'package.json').write_text(json.dumps({
        'name': 'inlay-local-consumer', 'private': True,
        'dependencies': {'react': '19.0.0', 'tailwindcss': '4.0.0'},
    }))
    (directory / 'tsconfig.json').write_text(json.dumps({
        'compilerOptions': {'baseUrl': '.', 'paths': {'@/*': ['./*']}}
    }))
    (directory / 'components.json').write_text(json.dumps({
        'style': 'new-york', 'rsc': False, 'tsx': True,
        'tailwind': {'config': '', 'css': 'app.css', 'baseColor': 'neutral', 'cssVariables': True},
        'aliases': {'components': '@/components', 'utils': '@/lib/utils', 'ui': '@/components/ui',
                    'lib': '@/lib', 'hooks': '@/hooks'},
    }))
    (directory / 'app.css').touch()
    for slug, target, source in (
        ('halftone', 'components/inlay/halftone.html', 'demos/halftone/index.html'),
        ('lake-castle', 'components/inlay/lake-castle.html', 'demos/lake-castle/index.html'),
        ('owl-404', 'components/inlay/owl-404.html', 'demos/owl-404/index.html'),
        *((i + '-react', f'components/inlay/{i}.tsx', f'react/{i}.tsx') for i in IDS),
        ('inlay-skill', '.agents/skills/inlay-components/SKILL.md', 'skills/inlay-components/SKILL.md'),
    ):
        subprocess.run([str(cli), 'add', '--yes', '--silent', f'http://127.0.0.1:{port}/r/{slug}.json'],
                       cwd=directory, check=True, timeout=40,
                       env=dict(os.environ, SHADCN_TELEMETRY_DISABLED='1'))
        if (directory / target).read_bytes() != (ROOT / source).read_bytes():
            raise ValueError(f'Unexpected installed content for {slug}')


with TemporaryDirectory() as temp, ThreadingHTTPServer(('127.0.0.1', 0), QuietPreview) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        install(Path(temp), server.server_port)
    finally:
        server.shutdown()
print('Installed all React components, halftone, lake-castle, owl-404 and inlay-skill. All matched the sources.')
